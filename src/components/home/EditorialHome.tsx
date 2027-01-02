import { orderedGroups, type HomeSelection } from "@/lib/home-selection"
import SelectionGrid from "./SelectionGrid"
import Image from "next/image"
import Link from "next/link"
import HeroSection from "@/components/HeroSection"
import BestSellerTabs from "@/components/home/BestSellerTabs"
import HomeProductCard from "@/components/home/HomeProductCard"
import { PriceDisclosure } from "@/components/PriceText"
import { normalizeCategory, normalizeMedium, pickEnglish } from "@/lib/artwork-display"
import { getArtworkTone, groupArtworks } from "@/lib/artwork-curation"
import { resolveArtworkOrientation } from "@/lib/artwork-orientation"
import { getArtworkImageUrl, hasArtworkImage } from "@/lib/artwork-images"
import { getApprovedProductMedia } from "@/lib/artwork-media"
import { getMarketingCollection } from "@/lib/collections"
import { matchesMarketingCollection } from "@/lib/storefront/catalog-rules"
import {
  buildEditorialHomeEdit,
  getArtworkVideo,
  pickArtworkSceneStill,
  pickHomepageHeroArtworks,
  pickHomepageStudioVideo,
} from "@/lib/storefront/visual-content"
import styles from "./editorial-home.module.css"

type EditorialHomeProps = {
  artworks: any[]
  selection: HomeSelection | null
}

const popularPaths = [
  { title: "Abstract", href: "/artworks?category=Abstract", match: ["abstract"] },
  { title: "Textured", href: "/collections/textured-wall-art", match: ["texture", "textured", "plaster"] },
  { title: "Neutral", href: "/artworks?color=Neutral", match: ["neutral", "minimal"] },
  { title: "Black and white", href: "/artworks?color=Black&color=White", match: ["black", "white", "monochrome"] },
  { title: "Minimalist", href: "/artworks?category=Minimalist", match: ["minimal"] },
  { title: "Large wall art", href: "/collections/large-canvas-art", collectionSlug: "large-canvas-art" },
]

const roomShows = [
  { title: "Living Room", sceneRole: "living_room", collectionSlug: "abstract-art-for-living-room", href: "/collections/abstract-art-for-living-room" },
  { title: "Bedroom", sceneRole: "bedroom", collectionSlug: "bedroom-wall-art", href: "/collections/bedroom-wall-art" },
  { title: "Dining room", sceneRole: "dining_room", href: "/artworks?room=Dining%20Room" },
  { title: "Office", href: "/artworks?room=Office" },
]

const orientations = [
  { title: "Horizontal", orientation: "Landscape", href: "/artworks?orientation=Landscape" },
  { title: "Vertical", orientation: "Portrait", href: "/artworks?orientation=Portrait" },
  { title: "Square", orientation: "Square", href: "/artworks?orientation=Square" },
]

const trustIcons = [
  ["Hand-painted", "Studio artists complete each canvas by hand."],
  ["Custom sizing", "Ask about scale, finish, or palette direction."],
  ["Worldwide support", "Delivery is confirmed for the destination."],
  ["Damage support", "Keep packaging and send clear photos."],
] as const

export default function EditorialHome({ artworks, selection }: EditorialHomeProps) {
  const withImages = artworks.filter(hasArtworkImage)
  const groups = orderedGroups(selection, withImages)
  const chosen = groups.flatMap(group => group.works)
  const chosenIds = new Set(chosen.map(work => work._id))
  const remaining = withImages.filter(work => !chosenIds.has(work._id))
  const { featured, artistCollection } = buildEditorialHomeEdit(remaining)
  const featuredArtworks = chosen.length ? chosen : uniqueArtworks([...featured, ...withImages]).slice(0, 16)
  const newArrivalGroups = groupArtworks(remaining.filter(work => work.collectionType === "new_collection"), (artwork) => getArtworkTone(artwork.colorFamilies, artwork.slug?.current))
  const newArrivalGroup = newArrivalGroups.find(({ name, items }) => name !== "Unclassified" && items.length >= 4)
    || newArrivalGroups.find(({ name }) => name !== "Unclassified")
    || newArrivalGroups[0]
  const newArrivals = newArrivalGroup?.items.slice(0, 8) || []
  const artistGroups = groupArtworks(artistCollection, (artwork) => normalizeCategory(artwork.category) || "Unclassified")
  const artistGroup = artistGroups.find(({ items }) => items.length >= 3) || artistGroups[0]
  const heroArtwork = chosen[0] || pickHomepageHeroArtworks(uniqueArtworks([...newArrivals, ...featuredArtworks, ...withImages]), 1)[0]
  const heroImage = heroArtwork
    ? heroArtwork.secondScene || heroArtwork.sceneUrl || pickArtworkSceneStill(heroArtwork)?.url || getArtworkImageUrl(heroArtwork, { width: 1800 })
    : undefined
  const hero = heroArtwork && heroImage ? {
    imageUrl: heroImage,
    title: pickEnglish(heroArtwork.title, "Featured painting"),
    href: `/artwork/${heroArtwork.slug?.current || heroArtwork._id}`,
  } : undefined
  const studioVideoArtwork = pickHomepageStudioVideo(uniqueArtworks([...featuredArtworks, ...newArrivals, ...withImages]))
  const studioVideo = studioVideoArtwork ? getArtworkVideo(studioVideoArtwork) : null
  const [customArtwork] = withImages
  const customImage = customArtwork
    ? pickArtworkSceneStill(customArtwork)?.url || getArtworkImageUrl(customArtwork, { width: 1200, height: 800 })
    : undefined

  return (
    <main className={styles.home}>
      <HeroSection artwork={hero} selection={chosen.length ? selection : null} />

      <section id="featured-works" className={`${styles.section} ${styles.featured}`}>
        <div className={styles.shell}>
          {featuredArtworks.length > 0 ? (
            <>
              {groups.length ? (
                <SelectionGrid groups={groups} title={selection?.title} />
              ) : <BestSellerTabs artworks={featuredArtworks} />}
              <p className={styles.priceDisclosure}><PriceDisclosure /></p>
            </>
          ) : (
            <EmptyArtworkState />
          )}
        </div>
      </section>

      <aside className={styles.customShortcut} aria-label="Custom painting">
        <div className={`${styles.shell} ${styles.customShortcutContent}`}>
          <p>Need a painting sized for your wall?</p>
          <Link href="/custom-painting" className={styles.projectSecondary}>
            Explore custom painting <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </aside>

      <section className={`${styles.section} ${styles.rooms}`} aria-labelledby="home-room-heading">
        <div className={styles.shell}>
          <div className={styles.sectionHeading}>
            <h2 id="home-room-heading">Shop by room</h2>
          </div>
          <div className={styles.roomShows}>
            {roomShows.map((room) => {
              const collection = room.collectionSlug && getMarketingCollection(room.collectionSlug)
              const matched = withImages.filter((artwork) => collection
                ? matchesMarketingCollection(artwork, collection)
                : Array.isArray(artwork.roomTypes) &&
                artwork.roomTypes.some((tag: unknown) =>
                  typeof tag === "string" && tag.trim().toLowerCase() === room.title.toLowerCase()
                )
              )
              const scene = room.sceneRole
                ? matched.flatMap(getApprovedProductMedia).find((media) => media.type === "image" && media.role === room.sceneRole)
                : undefined
              const roomImage = room.sceneRole ? [...chosen, ...matched]
                .flatMap(work => work.scenes || []).find(image => image?.role === room.sceneRole && image.url) : undefined
              const image = roomImage?.url || scene?.url
                || (matched[0] && getArtworkImageUrl(matched[0], { width: 800, height: 600 }))
              return (
                <Link key={room.title} href={room.href} className={styles.roomShow}>
                  <div className={styles.roomShowMedia}>
                    {image && <HomeSurfaceMedia image={image} alt="" sizes="(min-width: 960px) 25vw, 50vw" />}
                  </div>
                  <span className={styles.roomShowCopy}>{room.title}<span aria-hidden="true">↗</span></span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.popular}`} aria-labelledby="home-style-heading">
        <div className={styles.shell}>
          <div className={styles.sectionHeading}>
            <h2 id="home-style-heading">Shop by style</h2>
          </div>
          <div className={styles.mosaic}>
            {popularPaths.map((style, index) => {
              const collection = style.collectionSlug && getMarketingCollection(style.collectionSlug)
              const matchedArtwork = withImages.find((artwork) => collection
                ? matchesMarketingCollection(artwork, collection)
                : style.match?.some((term) => artworkSearchText(artwork).includes(term))
              )
              const image = matchedArtwork ? getArtworkImageUrl(matchedArtwork, { width: 1200, height: 900 }) : undefined
              return (
                <Link key={style.title} href={style.href} className={`${styles.mosaicTile} ${index === 0 ? styles.mosaicFeature : ""}`}>
                  {image ? <HomeSurfaceMedia image={image} alt="" sizes={index === 0 ? "(min-width: 1101px) 66vw, (min-width: 721px) 100vw, 50vw" : "(min-width: 1101px) 33vw, 50vw"} /> : null}
                  <span className={styles.mosaicLabel}>
                    <strong>{style.title}</strong>
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {newArrivals.length > 0 ? (
        <section className={`${styles.section} ${styles.newArrivals}`}>
          <div className={styles.shell}>
            <div className={styles.sectionHeading}>
              <h2>New In{newArrivalGroup ? ` · ${newArrivalGroup.name}` : ""}</h2>
              <Link href={newArrivalGroup ? `/artworks?sort=newest&tone=${encodeURIComponent(newArrivalGroup.name)}` : "/artworks?sort=newest"} className={styles.textLink}>View all</Link>
            </div>
            <div className={styles.artworkRail}>
              {newArrivals.map((artwork) => (
                <div key={`new-${artwork._id}`} className={styles.railItem}>
                  <HomeProductCard artwork={artwork} badge="new" compact />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className={`${styles.section} ${styles.orientations}`}>
        <div className={styles.shell}>
          <div className={styles.sectionHeading}>
            <h2>Shop By Orientation</h2>
          </div>
          <div className={styles.orientGrid}>
            {orientations.map((item) => {
              const artwork = withImages.find((candidate) => resolveArtworkOrientation(candidate) === item.orientation)
              const image = artwork && getArtworkImageUrl(artwork, { width: 800 })
              return (
                <Link key={item.title} href={item.href} className={styles.orientCard}>
                  <div className={styles.orientMedia}>
                    {image && <Image src={image} alt="" fill sizes="33vw" />}
                  </div>
                  <span>{item.title}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {artistGroup ? (
        <section className={`${styles.section} ${styles.artistCollection}`}>
          <div className={styles.shell}>
            <div className={styles.sectionHeading}>
              <h2>Featured Artists · {artistGroup.name}</h2>
              <Link href="/artists" className={styles.textLink}>View all</Link>
            </div>
            <div className={styles.artworkRail}>
              {artistGroup.items.map((artwork) => (
                <div key={artwork._id} className={styles.railItem}>
                  <HomeProductCard artwork={artwork} compact />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className={styles.custom}>
        <div className={`${styles.shell} ${styles.customLayout}`}>
          <div className={styles.customMedia}>
            {customImage ? (
              <Image src={customImage} alt="Custom painting shown in a considered interior" fill sizes="(min-width: 960px) 55vw, 100vw" />
            ) : (
              <span>Custom painting service</span>
            )}
          </div>
          <div className={styles.customCopy}>
            <p className={styles.darkEyebrow}>Custom painting</p>
            <h2>Made for your space.</h2>
            <p>Share a room photo, wall size, and palette. The studio will confirm the practical details before painting begins.</p>
            <Link href="/custom-painting" className={styles.lightButton}>Start a custom order</Link>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.brand}`}>
        <div className={styles.shell}>
          <div className={styles.brandGrid}>
            <div>
              <h2>Brand Story</h2>
              <p>
                YiiArt makes hand-painted canvas art for real rooms. Choose a composition, confirm the scale,
                and the studio paints it to order — with natural variation in the brushwork.
              </p>
              <Link href="/about" className={styles.textLink}>Our story</Link>
            </div>
            <div className={styles.trustIcons}>
              {trustIcons.map(([title, copy]) => (
                <div key={title}>
                  <strong>{title}</strong>
                  <p>{copy}</p>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.advisory}>
            <div>
              <h3>Not sure about size?</h3>
              <p>Send a room photo and wall measurement for a practical recommendation. Dining room and office walls welcome.</p>
            </div>
            <Link href="/size-guide" className={styles.textLink}>Open the size guide</Link>
          </div>
        </div>
      </section>

      {studioVideo?.url ? (
        <section className={styles.studioFilm} aria-label="Artwork on the wall">
          <div className={styles.shell}>
            <div className={styles.sectionHeading}>
              <h2>On the wall</h2>
              {studioVideoArtwork?.slug?.current ? (
                <Link href={`/artwork/${studioVideoArtwork.slug.current}`} className={styles.textLink}>Shop this look</Link>
              ) : null}
            </div>
            <div className={styles.studioFilmStage}>
              <video
                className={styles.studioFilmVideo}
                controls
                playsInline
                preload="none"
                poster={studioVideo.posterUrl || pickArtworkSceneStill(studioVideoArtwork)?.url || undefined}
                src={studioVideo.url}
                aria-label={`${pickEnglish(studioVideoArtwork?.title, "YiiArt painting")} hanging in a room`}
              />
            </div>
          </div>
        </section>
      ) : null}
    </main>
  )
}

function EmptyArtworkState() {
  return <div className={styles.emptyState}>Explore the current collection or contact the studio for a custom canvas.</div>
}

function uniqueArtworks(artworks: any[]) {
  return Array.from(new Map(artworks.filter(Boolean).map((artwork) => [artwork._id, artwork])).values())
}

function HomeSurfaceMedia({
  image,
  alt,
  sizes,
}: {
  image: string
  alt: string
  sizes: string
}) {
  return <Image src={image} alt={alt} fill sizes={sizes} className="object-cover object-center" />
}

function artworkSearchText(artwork: any) {
  return [pickEnglish(artwork.title), normalizeCategory(artwork.category), normalizeMedium(artwork.medium), ...(Array.isArray(artwork.tags) ? artwork.tags : [])].join(" ").toLowerCase()
}
