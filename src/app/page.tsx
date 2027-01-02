import Header from "@/components/Header"
import Footer from "@/components/Footer"
import EditorialHome from "@/components/home/EditorialHome"
import { client } from "@/lib/sanity"
import { pickEnglish } from "@/lib/artwork-display"
import { getArtworkImageUrl } from "@/lib/artwork-images"
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo"
import { PUBLIC_ARTWORK_GROQ_FILTER } from "@/lib/artwork-publication"

export const revalidate = 600

const homepageSeoTitle = "Hand-Painted Wall Art & Original Canvas Art | YiiArt"
const homepageSeoDescription =
  "Shop hand-painted wall art for living rooms, bedrooms, and design projects. Browse abstract, textured, and large canvas paintings or request custom artwork."

async function getData() {
  try {
    const [selection, artworks] = await Promise.all([
      client.fetch(`*[_id=="homeSelection" && _type=="homeSelection"][0]{
        eyebrow, heading, intro, title, groups[]{_key, title, "ids":works[]._ref}
      }`).catch(() => null),
      client.fetch(`*[_type == "artwork" && ${PUBLIC_ARTWORK_GROQ_FILTER}] | order(_createdAt desc){
      _id,
      _createdAt,
      slug,
      title,
      artist->{name},
      category,
      medium,
      tags,
      "price": select(productionModel == "hand_painted_to_order" => standardSizes[priceCny > 0][0].priceCny, price),
      dimensions,
      widthCm,
      heightCm,
      orientation,
      roomTypes,
      colorFamilies,
      "sceneUrl": roomScenes[0].asset->url,
      "scenes": roomScenes[]{role, "url":asset->url},
      "secondScene": roomScenes[1].asset->url,
      seriesSlug,
      collectionType,
      featured,
      images,
      cloudflareImages[]{url},
      productMedia[approvedForStorefront == true]{
        _key, approvedForStorefront, url, posterUrl, mediaType, contentType, role, alt, width, height, sortOrder
      }
    }`),
    ])

    return {
      selection,
      artworks: Array.isArray(artworks) ? artworks : [],
    }
  } catch {
    return { artworks: [], selection: null }
  }
}

export async function generateMetadata() {
  try {
    const artwork = await client.fetch(`*[_type == "artwork" && ${PUBLIC_ARTWORK_GROQ_FILTER} && (defined(productMedia[approvedForStorefront == true && mediaType == "image"][0].url) || defined(cloudflareImages[0].url) || defined(images[0]))] | order(featured desc, _createdAt desc)[0]{
      title,
      cloudflareImages,
      productMedia,
      images
    }`)
    const image = getArtworkImageUrl(artwork, { width: 1200, height: 630 })

    return buildSeoMetadata({
      title: homepageSeoTitle,
      description: homepageSeoDescription,
      path: "/",
      image,
      imageAlt: artwork ? `${pickEnglish(artwork.title, "Original YiiArt painting")} by YiiArt` : undefined,
    })
  } catch {
    return buildSeoMetadata({
      title: homepageSeoTitle,
      description: homepageSeoDescription,
      path: "/",
    })
  }
}

export default async function Home() {
  const { artworks, selection } = await getData()

  return (
    <div className="flex min-h-screen flex-col bg-[#fbfaf6] text-stone-950">
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: "Home", path: "/" }])) }}
      />
      <EditorialHome artworks={artworks} selection={selection} />

      <Footer />
    </div>
  )
}
