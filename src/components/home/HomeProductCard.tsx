"use client"

import Image from "next/image"
import Link from "next/link"
import { PriceText } from "@/components/PriceText"
import { useWishlist } from "@/context/WishlistContext"
import { formatArtworkDimensions, normalizeCategory, normalizeMedium, pickEnglish } from "@/lib/artwork-display"
import { getArtworkImageUrl, getArtworkImageUrls } from "@/lib/artwork-images"

type Props = {
  artwork: any
  badge?: "new" | null
  compact?: boolean
  presentation?: "scene" | "art"
  imageSizes?: string
}

export default function HomeProductCard({ artwork, presentation, badge = null, compact = false, imageSizes = "(min-width: 768px) 25vw, 72vw" }: Props) {
  const { isInWishlist, toggleWishlist } = useWishlist()
  const id = artwork._id
  const slug = artwork.slug?.current || artwork._id
  const href = `/artwork/${slug}`
  const title = pickEnglish(artwork.title, "Untitled artwork")
  const artist = pickEnglish(artwork.artist?.name, "YiiArt")
  const images = getArtworkImageUrls(artwork, { width: 1400 })
  const primary = images[0] || getArtworkImageUrl(artwork, { width: 1400 })
  const scene = presentation === "scene" && artwork.sceneUrl
  const secondary = presentation ? null : images[1]
  const meta = [normalizeCategory(artwork.category), normalizeMedium(artwork.medium)].filter(Boolean).join(" / ")
  const saved = isInWishlist(id)
  const fromPrice = typeof artwork.price === "number"

  const onWishlist = () => {
    if (!primary) return
    toggleWishlist({
      id,
      slug,
      title,
      artist,
      price: artwork.price || 0,
      image: primary,
    })
  }

  return (
    <article className="relative min-w-0">
      <Link href={href} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-700">
        <div className={presentation ? "relative aspect-square overflow-hidden bg-white" : "relative aspect-[4/5] overflow-hidden bg-[#f3f1eb]"}>
          {primary ? (
            <>
              <Image
                src={scene || primary}
                alt={scene ? `${title}, room visualization` : `${title}, hand-painted canvas art`}
                fill
                quality={90}
                sizes={imageSizes}
                className={scene ? "object-contain" : `object-contain p-3 transition-opacity duration-300 ${secondary ? "group-hover:opacity-0" : ""}`}
              />
              {secondary && (
                <Image
                  src={secondary}
                  alt={`${title}, room view`}
                  fill
                  quality={90}
                  sizes={imageSizes}
                  className="object-contain p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center text-sm text-[#a4a4a4]">
              Image on request
            </div>
          )}

          {badge && (
            <span
              className="yii-badge yii-badge-sale absolute left-3 top-3"
            >
              New
            </span>
          )}
        </div>

        <div className="grid gap-1.5 pt-3">
          {!presentation && <p className="text-[12px] text-[#a4a4a4]">{meta}</p>}
          <div className={presentation ? "grid gap-1" : "flex items-start justify-between gap-3"}>
            <h3 className="text-[16px] font-medium leading-snug text-[#1d1d1d]">{presentation ? title.split(" \u2013 ")[0] : title}</h3>
            <p className="shrink-0 text-right text-[16px] font-medium text-[#1d1d1d]">
              {fromPrice ? (
                <>
                  <span className="text-[12px] font-normal text-[#a4a4a4]">From </span>
                  <PriceText amountCny={artwork.price} />
                </>
              ) : (
                "Price on request"
              )}
            </p>
          </div>
          {!presentation && <>
          <p className="text-[13px] text-[#a4a4a4]">
            {compact ? artist : formatArtworkDimensions(artwork) || artist}
          </p>
          <span className="pt-1 text-[13px] font-medium text-[#1d1d1d] underline-offset-4 group-hover:underline">
            Choose options
          </span>
          </>}
        </div>
      </Link>
      {primary && (
        <button
          type="button"
          onClick={onWishlist}
          aria-label={`Wishlist: ${title}`}
          aria-pressed={saved}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#1d1d1d] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-700"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill={saved ? "currentColor" : "none"} aria-hidden="true">
            <path
              d="M10 16.2S3.8 12.2 3.8 7.9C3.8 5.9 5.3 4.5 7.2 4.5C8.4 4.5 9.4 5.1 10 6C10.6 5.1 11.6 4.5 12.8 4.5C14.7 4.5 16.2 5.9 16.2 7.9C16.2 12.2 10 16.2 10 16.2Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </article>
  )
}
