"use client"

import Link from "next/link"
import { LockKey, Package, PaintBrush, ShieldCheck } from "@phosphor-icons/react"
import { useCallback, useMemo, useRef, useState } from "react"
import { PriceDisclosure, PriceText } from "@/components/PriceText"
import { useCart } from "@/context/CartContext"
import { useCurrency } from "@/context/CurrencyContext"
import { useWishlist } from "@/context/WishlistContext"
import { formatSizeSelectLabel } from "@/lib/artwork-display"
import { trackMarketingEvent } from "@/lib/marketing-events"
import { convertCnyToStoreAmount } from "@/lib/pricing"
import type { StorefrontProduct } from "@/lib/storefront/product"
import { bindPurchaseAction, purchaseTrustLabel } from "@/lib/storefront/purchase-action"
import { buildProductVariantUrl, getProductSelection } from "@/lib/storefront/selection"
import { buildInvoiceEnquiryUrl } from "@/lib/storefront/invoice-enquiry"
import { siteUrl } from "@/lib/seo"
import ProductDescription from "./ProductDescription"
import { ProductFinishSelector } from "./ProductFinishSelector"
import { ProductVariantUrlSync } from "./ProductVariantUrlSync"
import { ProductStickyPurchaseBar } from "./ProductStickyPurchaseBar"
import styles from "./storefront.module.css"

type Props = {
  referenceWidth?: number
  referenceHeight?: number
  product: StorefrontProduct
  initialSize?: string
  initialFinish?: string
  directCheckoutAvailable: boolean
  invoiceUrl: string
  whatsappUrl: string
}

export default function ProductPurchasePanel({
  product, referenceWidth, referenceHeight,
  initialSize,
  initialFinish,
  directCheckoutAvailable,
  invoiceUrl,
  whatsappUrl,
}: Props) {
  const defaultSize = initialSize || product.sizes[0]?.id || ""
  const defaultFinish = initialFinish || product.finishes[0]?.id || ""
  const [sizeId, setSizeId] = useState(defaultSize)
  const [finishId, setFinishId] = useState(defaultFinish)
  const [quantity, setQuantity] = useState(1)
  const [confirmation, setConfirmation] = useState("")
  const [mainActionPassed, setMainActionPassed] = useState(false)
  const [beforeAction, setBeforeAction] = useState(false)
  const [configured, setConfigured] = useState(false)
  const mainActionCleanupRef = useRef<() => void>(() => undefined)
  const selection = useMemo(
    () => getProductSelection(product, sizeId, finishId),
    [finishId, product, sizeId],
  )
  const panel = product.sizes.find(size => /per panel/i.test(size.label) && size.widthCm && size.heightCm)
  const cols = Math.round((referenceWidth || 0) / (panel?.widthCm || 1))
  const rows = Math.round((referenceHeight || 0) / (panel?.heightCm || 1))
  const multi = panel && cols * rows > 1
  const { addItem } = useCart()
  const { currency } = useCurrency()
  const { isInWishlist, toggleWishlist } = useWishlist()
  const image = product.images[0]
  const saved = isInWishlist(product.id)
  const madeToOrder = product.productionModel === "hand_painted_to_order"
  const selectedFinishDirectCheckoutAvailable = directCheckoutAvailable
    && (!madeToOrder || selection?.finish.id === "rolled")
  const selectedInvoiceUrl = selection ? buildInvoiceEnquiryUrl(invoiceUrl, {
    title: product.title,
    size: selection.size.label,
    finish: selection.finish.label,
    quantity,
    artworkUrl: buildProductVariantUrl(`${siteUrl}/artwork/${encodeURIComponent(product.slug)}`, {
      sizeId: selection.size.id,
      finishId: selection.finish.id,
    }),
  }) : invoiceUrl

  const mainActionRef = useCallback((action: HTMLDivElement | null) => {
    mainActionCleanupRef.current()

    if (!action) {
      mainActionCleanupRef.current = () => undefined
      return
    }

    const updateMainActionPosition = () => {
      const rect = action.getBoundingClientRect()
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight
      setBeforeAction(rect.bottom > viewportHeight && window.innerWidth < 768)
      const isIntersecting = rect.bottom > 0 && rect.top < viewportHeight
      setMainActionPassed((wasPassed) => {
        if (rect.bottom <= 0) return true
        if (isIntersecting) return false
        return wasPassed
      })
    }

    updateMainActionPosition()
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(updateMainActionPosition)
    if (action.parentElement) resize?.observe(action.parentElement)
    window.addEventListener("scroll", updateMainActionPosition, { passive: true })
    window.addEventListener("resize", updateMainActionPosition)
    mainActionCleanupRef.current = () => {
      resize?.disconnect()
      window.removeEventListener("scroll", updateMainActionPosition)
      window.removeEventListener("resize", updateMainActionPosition)
    }
  }, [])

  const addSelection = () => {
    if (!selection || !image || !selectedFinishDirectCheckoutAvailable) return

    addItem({
      id: product.id,
      slug: product.slug,
      title: product.title,
      artist: product.artistName,
      price: selection.priceCny,
      image: image.src,
      quantity,
      productionModel: product.productionModel,
      sizeId: selection.size.id,
      sizeLabel: selection.size.label,
      finishId: selection.finish.id,
      finishLabel: selection.finish.label,
    })
    trackMarketingEvent("AddToCart", {
      content_ids: product.id,
      content_name: product.title,
      content_type: "product",
      currency,
      value: convertCnyToStoreAmount(selection.priceCny * quantity, currency),
      quantity,
      size: selection.size.id,
      finish: selection.finish.id,
    })
    setConfirmation(`${quantity} x ${product.title} was added to your cart.`)
  }
  const purchaseAction = bindPurchaseAction(addSelection)

  const toggleSaved = () => {
    if (!selection || !image) return
    toggleWishlist({
      id: product.id,
      slug: product.slug,
      title: product.title,
      artist: product.artistName,
      price: selection.priceCny,
      image: image.src,
    })
  }

  return (
    <section className={`${styles.purchasePanel} optimized-purchase-panel meson-purchase-stack`} aria-labelledby="product-title">
      <ProductVariantUrlSync sizeId={sizeId} finishId={finishId} />
      <div className={styles.kickerRow}>
        <p className={styles.eyebrow}>
          {madeToOrder
            ? "Hand-Painted to Order"
            : "Artist Collection"}
        </p>
        <button type="button" onClick={toggleSaved} className={styles.saveButton} aria-pressed={saved}>
          {saved ? "Saved" : "Save artwork"}
        </button>
      </div>

      <h1 id="product-title">{product.title}</h1>
      <p className={styles.artist}>
        By {product.artistHref
          ? <Link href={product.artistHref}>{product.artistName}</Link>
          : product.artistName}
      </p>


      <div className={styles.priceBlock}>
        <p className={styles.price}><PriceText amountCny={selection?.priceCny} /></p>
        <p className={styles.disclosure}><PriceDisclosure /></p>
      </div>

      <ProductDescription description={product.shortDescription} />
      {product.sizes.length > 0 && (
        <fieldset className={styles.options}>
          <legend>Size · Width × Height{multi ? " per panel" : ""}</legend>
          <label className={styles.sizeSelectLabel} htmlFor="product-size">
            <span className={styles.srOnly}>Select a size</span>
            <select
              id="product-size"
              className={styles.sizeSelect}
              value={selection?.size.id || sizeId}
              onChange={(event) => {setSizeId(event.target.value);setConfigured(true)}}
            >
              {product.sizes.map((size) => (
                <option key={size.id} value={size.id}>
                  {size.widthCm && size.heightCm
                    ? `${size.widthCm} × ${size.heightCm} cm  /  ${(size.widthCm / 2.54).toFixed(1)} × ${(size.heightCm / 2.54).toFixed(1)} in`
                    : formatSizeSelectLabel(size.widthCm, size.heightCm, size.label)}
                </option>
              ))}
            </select>
          </label>
          {multi && selection?.size.widthCm && selection.size.heightCm ? (
            <p role="status" className="text-sm text-stone-700">{cols * rows} panels · {cols > 1 ? "Side by side" : "Stacked vertically"} · {cols * selection.size.widthCm} × {rows * selection.size.heightCm} cm overall, excluding gaps</p>
          ) : null}
          <Link href="/size-guide" className="text-sm underline underline-offset-4">Size guide</Link>
        </fieldset>
      )}

      {product.finishes.length > 0 && (
        <ProductFinishSelector
          finishes={product.finishes}
          rolledPriceCny={selection?.size.priceCny ?? product.sizes[0]?.priceCny ?? 0}
          selectedId={selection?.finish.id ?? finishId}
          requiresConfirmation={madeToOrder}
          onChange={(id) => {setFinishId(id);setConfigured(true)}}
        />
      )}

      <details className={styles.creation}>
        <summary className="cursor-pointer">{madeToOrder ? "Production & delivery" : "Availability"}</summary>
        <span>{product.creationWindow}</span>
      </details>

      {!madeToOrder && (
        <p className={styles.originalQuantity}>Original artwork quantity is fixed at one.</p>
      )}

      <div className={styles.purchaseActionRow} ref={mainActionRef}>
        {madeToOrder && (
          <div className={styles.quantityPicker}>
            <strong>Quantity</strong>
            <div className={styles.quantityControl} aria-label="Artwork quantity">
              <button type="button" aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))}>-</button>
              <output aria-live="polite">{quantity}</output>
              <button type="button" aria-label="Increase quantity" disabled={quantity === 10} onClick={() => setQuantity((current) => Math.min(10, current + 1))}>+</button>
            </div>
          </div>
        )}

        {selectedFinishDirectCheckoutAvailable && selection ? (
          <button className={styles.primaryAction} type="button" onClick={purchaseAction.main}>
            Add to Cart — <PriceText amountCny={selection.priceCny * quantity} />
          </button>
        ) : (
          <a
            className={styles.primaryAction}
            href={selectedInvoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackMarketingEvent("WhatsAppClick", { location: "pdp_invoice", content_name: product.slug })}
          >
            Request invoice
          </a>
        )}
      </div>

      <div className={styles.secondaryActions}>
        <Link
          href={`/custom-painting?intent=custom&artwork=${encodeURIComponent(product.slug)}`}
          onClick={() => trackMarketingEvent("Contact", { location: "pdp_custom_request", content_name: product.slug })}
        >
          Request custom size or color
        </Link>
        <Link
          href={`/custom-painting?intent=project&artwork=${encodeURIComponent(product.slug)}`}
          onClick={() => trackMarketingEvent("Contact", { location: "pdp_project_enquiry", content_name: product.slug })}
        >
          Ask about this work for a project
        </Link>
      </div>

      <div className={styles.purchaseTrust} aria-label="Purchase support">
        <span><LockKey aria-hidden="true" size={18} />Secure payment</span>
        <span><PaintBrush aria-hidden="true" size={18} />{purchaseTrustLabel(madeToOrder)}</span>
        <span><Package aria-hidden="true" size={18} />Careful packing</span>
        <span><ShieldCheck aria-hidden="true" size={18} />Damage support</span>
      </div>

      <div className={styles.artAdvisory}>
        <strong>Need help choosing the right size?</strong>
        <p>Send a room photo and your wall width for a size recommendation.</p>
        <Link
          href={`/custom-painting?intent=size-advice&artwork=${encodeURIComponent(product.slug)}`}
          onClick={() => trackMarketingEvent("Contact", { location: "pdp_size_advice_box", content_name: product.slug })}
        >
          Request size advice
        </Link>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackMarketingEvent("WhatsAppClick", { location: "pdp_advisory", content_name: product.slug })}
        >
          Ask on WhatsApp
        </a>
      </div>

      <div className={styles.purchaseDetails}>
        <details>
          <summary>Hand-painted finish <span>+</span></summary>
          <p>{madeToOrder ? "The composition and palette follow the listing, with natural variation in brushwork and small details." : "This listing is for the physical artwork shown, subject to the stated availability."}</p>
        </details>
        <details>
          <summary>Size and delivery planning <span>+</span></summary>
          <p>Delivery format and timing depend on the selected size, finish, destination, and carrier route.</p>
        </details>
      </div>

      <p className={styles.confirmation} role="status" aria-live="polite">{confirmation}</p>

      {selection && (
        <ProductStickyPurchaseBar
          beforeAction={beforeAction}
          configure={beforeAction && !configured}
          onConfigure={() => setConfigured(true)}
          invoiceUrl={selectedFinishDirectCheckoutAvailable ? undefined : selectedInvoiceUrl}
          product={product}
          selection={selection}
          quantity={quantity}
          mainActionPassed={mainActionPassed}
          onAdd={purchaseAction.sticky}
        />
      )}
    </section>
  )
}
