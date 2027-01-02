"use client"

import { useLanguage } from "@/context/LanguageContext"
import { getArtworkCategorySeo } from "@/lib/artwork-category-seo"

type ArtworksPageCopyProps = {
  activeCategory?: string
}

export function ArtworksPageHeroCopy({ activeCategory }: ArtworksPageCopyProps) {
  const { t, locale } = useLanguage()
  const categorySeo = getArtworkCategorySeo(activeCategory)
  const title = activeCategory
    ? locale === "en" && categorySeo
      ? categorySeo.title
      : `${translateDiscoveryOption(t, activeCategory)} ${t("common.artworks")}`
    : t("artworksPage.allTitle")
  const description = locale === "en" && categorySeo
    ? categorySeo.description
    : t("artworksPage.description")

  return (
    <div className="mb-1 md:mb-5 grid gap-3 md:border-b border-stone-200 md:pb-5 md:grid-cols-[minmax(0,0.75fr)_minmax(340px,1.25fr)] md:items-end">
      <div>
        <p className="hidden md:block mb-2 text-xs font-semibold uppercase text-[#75432f]">Curated handmade art</p>
        <h1 className="max-w-[14ch] text-4xl font-light leading-none md:text-5xl">{title}</h1>
      </div>
      <p className="hidden md:block max-w-2xl text-sm leading-7 text-stone-600 md:justify-self-end">
        {description}
      </p>
    </div>
  )
}

export function CuratedPathsCopy() {
  const { t } = useLanguage()

  return (
    <div>
      <p className="text-[0.65rem] font-medium uppercase text-[#75432f]">{t("artworksPage.curatedPaths")}</p>
      <h2 className="mt-1 text-lg font-medium">{t("artworksPage.shopBy")}</h2>
    </div>
  )
}

export function LivingRoomsLinkCopy() {
  const { t } = useLanguage()
  return <>{t("artworksPage.livingRooms")}</>
}

function translateDiscoveryOption(t: (key: string) => string, option: string) {
  const key = `discovery.option.${option}`
  const translated = t(key)
  return translated === key ? option : translated
}
