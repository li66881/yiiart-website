"use client"

import Image from "next/image"
import Link from "next/link"
import { Dispatch, SetStateAction, useMemo, useState } from "react"
import { PriceDisclosure, PriceText } from "@/components/PriceText"
import { useLanguage } from "@/context/LanguageContext"
import {
  ArtworkDiscoveryItem,
  ArtworkFilterKey,
  ArtworkFilterState,
  ArtworkSortMode,
  artworkFilterGroups,
  artworkMatchesCollection,
  artworkMatchesFilters,
  countActiveArtworkFilters,
  emptyArtworkFilters,
  normalizeArtworkFilters,
  sortArtworkDiscoveryItems,
  type ArtworkCollectionTab,
} from "@/lib/artwork-discovery"
import { artworkTones, getArtworkTone, groupArtworks } from "@/lib/artwork-curation"
import { visibleFilterOptions } from "@/lib/storefront/editorial-presentation"

type ArtworkDiscoveryGridProps = {
  items: ArtworkDiscoveryItem[]
  initialFilters?: Partial<ArtworkFilterState>
  initialSort?: ArtworkSortMode
  initialTone?: string
  emptyText?: string
}

export default function ArtworkDiscoveryGrid({
  items,
  initialFilters,
  initialSort = "featured",
  initialTone,
  emptyText,
}: ArtworkDiscoveryGridProps) {
  const { t } = useLanguage()
  const [filters, setFilters] = useState<ArtworkFilterState>(() => normalizeArtworkFilters(initialFilters))
  const [sortMode, setSortMode] = useState<ArtworkSortMode>(initialSort)
  const [collection, setCollection] = useState<ArtworkCollectionTab>("all")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filtersVisible, setFiltersVisible] = useState(true)
  const [browseBy, setBrowseBy] = useState<"tone" | "style">("tone")
  const [selectedGroup, setSelectedGroup] = useState(initialTone || (initialFilters?.colors?.length ? getArtworkTone(initialFilters.colors) : undefined))
  const activeCount = countActiveArtworkFilters(filters)

  const collectionItems = useMemo(
    () => items.filter((item) => artworkMatchesCollection(item, collection)),
    [collection, items],
  )

  const filteredItems = useMemo(() => {
    return sortArtworkDiscoveryItems(
      collectionItems.filter((item) => artworkMatchesFilters(item, filters)),
      sortMode,
    )
  }, [collectionItems, filters, sortMode])

  const groups = useMemo(() => groupArtworks(
    filteredItems,
    (item) => browseBy === "tone" ? item.tone || "Unclassified" : item.category || "Unclassified",
    browseBy === "tone" ? artworkTones : artworkFilterGroups[0].options,
  ), [browseBy, filteredItems])
  const group = groups.find(({ name }) => name === selectedGroup) || groups[0]
  const visibleItems = group?.items || []

  const optionCounts = useMemo(() => buildOptionCounts(collectionItems), [collectionItems])
  const translateOption = (option: string) => {
    const translated = t(`discovery.option.${option}`)
    return translated === `discovery.option.${option}` ? option : translated
  }

  return (
    <div className="optimized-product-grid">
      <div className="mb-9 flex gap-1 overflow-hidden border-b border-black/20 md:overflow-x-auto" role="tablist" aria-label="Artwork collections">
        {([
          ["all", "All Art", "All"],
          ["new_collection", "New Collections", "New Works"],
          ["artist_collection", "Artist Collection", "Artists"],
        ] as const).map(([value, label, compactLabel]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={collection === value}
            onClick={() => setCollection(value)}
            className={`min-h-12 min-w-0 flex-1 whitespace-nowrap border-b-2 px-2 text-sm transition-colors duration-200 md:flex-none md:px-5 ${
              collection === value
                ? "border-[#171717] text-[#171717]"
                : "border-transparent text-stone-500 hover:text-[#171717]"
            }`}
          >
            <span className="md:hidden">{compactLabel}</span>
            <span className="hidden md:inline">{label}</span>
          </button>
        ))}
      </div>

      <div className={`grid gap-8 ${filtersVisible ? "lg:grid-cols-[220px_minmax(0,1fr)]" : ""} xl:gap-10`}>
      {filtersVisible ? <aside className="border-y border-black/15 bg-[#f4f0e8] px-3 lg:sticky lg:top-[calc(var(--yiiart-header-offset)+24px)] lg:self-start lg:border-0 lg:bg-transparent lg:px-0">
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-controls="artwork-filter-options"
          className="flex min-h-14 w-full items-center justify-between py-3 text-sm lg:hidden"
        >
          <span>{t("discovery.filters")}{activeCount > 0 ? ` (${activeCount})` : ""}</span>
          <span aria-hidden="true">{filtersOpen ? "−" : "+"}</span>
        </button>

        <div id="artwork-filter-options" className={`${filtersOpen ? "block" : "hidden"} pb-5 lg:block lg:pb-0`}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase text-stone-500">{t("discovery.filters")}</p>
            <p className="mt-1 text-sm text-stone-600">
              {formatResultCount(t("discovery.resultCount"), filteredItems.length, collectionItems.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFilters(emptyArtworkFilters)}
            disabled={activeCount === 0}
            className="text-sm underline underline-offset-4 disabled:text-stone-300"
          >
            {t("discovery.clear")}
          </button>
        </div>

        <div className="space-y-6">
          {artworkFilterGroups.map((group) => (
            <fieldset key={group.key}>
              <legend className="mb-3 text-sm font-medium">{t(`discovery.group.${group.key}`)}</legend>
              <div className="divide-y divide-stone-200 border-y border-stone-200">
              {visibleFilterOptions(group.options, optionCounts[group.key], filters[group.key]).map((option) => {
                  const checked = filters[group.key].includes(option)
                  const count = optionCounts[group.key].get(option) || 0

                  return (
                    <label
                      key={option}
                      className={`flex min-h-10 items-center justify-between gap-3 px-1 py-2 text-sm transition ${
                        checked ? "bg-[#eceae4] text-[#171717]" : "text-stone-700 hover:bg-[#f5f4f0]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFilter(group.key, option, setFilters)}
                          className="h-4 w-4"
                        />
                        <span>{translateOption(option)}</span>
                      </span>
                      <span className="text-stone-400">{count}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>
        </div>
      </aside> : null}

      <section>
        <div className="mb-5 grid gap-3 border-y border-stone-300 py-4 min-[360px]:grid-cols-2">
          <label className="grid gap-1 text-xs font-medium text-stone-700">
            Browse by
            <select aria-label="Browse by" className="min-h-11 w-full rounded-none border border-stone-300 bg-white px-3 text-sm text-stone-950" value={browseBy} onChange={(event) => {
              setBrowseBy(event.target.value === "style" ? "style" : "tone")
              setSelectedGroup(undefined)
            }}>
              <option value="tone">Colour tone</option>
              <option value="style">Style</option>
            </select>
          </label>
          <label className="grid gap-1 text-xs font-medium text-stone-700">
            {browseBy === "tone" ? "Colour tone" : "Style"}
            <select aria-label={browseBy === "tone" ? "Choose colour tone" : "Choose artwork style"} className="min-h-11 w-full rounded-none border border-stone-300 bg-white px-3 text-sm text-stone-950" value={group?.name || ""} disabled={!group} onChange={(event) => setSelectedGroup(event.target.value)}>
              {!group && <option value="">No matching groups</option>}
              {groups.map(({ name, items }) => <option key={name} value={name}>{browseBy === "style" ? translateOption(name) : name} ({items.length})</option>)}
            </select>
          </label>
        </div>
        <div className="meson-discovery-toolbar mb-5 flex flex-col justify-between gap-3 border-b border-stone-200 pb-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="hidden min-h-10 items-center rounded-full border border-stone-800 bg-white px-4 text-sm lg:inline-flex"
              onClick={() => setFiltersVisible((visible) => !visible)}
            >
              {filtersVisible ? "Hide filters" : "Show filters"}
            </button>
            <span className="text-sm text-stone-600" role="status">
              <strong className="font-medium text-stone-900">{visibleItems.length}</strong> artworks{group ? ` in ${browseBy === "style" ? translateOption(group.name) : group.name}` : ""}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {activeCount > 0 ? (
              activeFilterLabels(filters, t, translateOption).map((label) => (
                <span key={label} className="rounded-full border border-black/15 bg-[#fffdf8] px-3 py-1 text-xs text-stone-600">
                  {label}
                </span>
              ))
            ) : null}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <span className="text-stone-500">{t("discovery.sort")}</span>
            <select
              aria-label="Sort artworks"
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as ArtworkSortMode)}
              className="min-h-10 rounded-full border border-stone-800 bg-white px-4 py-2 focus:outline-none focus:ring-1 focus:ring-[#171717]"
            >
              <option value="featured">{t("discovery.sortFeatured")}</option>
              <option value="newest">{t("discovery.sortNewest")}</option>
              <option value="price-asc">{t("discovery.sortPriceAsc")}</option>
              <option value="price-desc">{t("discovery.sortPriceDesc")}</option>
              <option value="large-first">{t("discovery.sortLargeFirst")}</option>
            </select>
          </label>
          </div>
        </div>

        <div className={`grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 ${filtersVisible ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
          {visibleItems.length > 0 ? (
            visibleItems.map((artwork) => (
              <ArtworkTile key={artwork.id} artwork={artwork} translateOption={translateOption} />
            ))
          ) : (
            <div className="col-span-full border-y border-stone-200 py-12 text-center text-stone-500">
              <p>{emptyText || t("discovery.empty")}</p>
              <button
                type="button"
                onClick={() => setFilters(emptyArtworkFilters)}
                className="mt-4 text-sm underline underline-offset-4"
              >
                {t("discovery.reset")}
              </button>
            </div>
          )}
        </div>

        {collectionItems.length > 0 && (
          <p className="mt-8 text-center text-xs text-stone-500">
            <PriceDisclosure />
          </p>
        )}
      </section>
      </div>
    </div>
  )
}

function ArtworkTile({
  artwork,
  translateOption,
}: {
  artwork: ArtworkDiscoveryItem
  translateOption: (option: string) => string
}) {
  return (
    <Link href={artwork.href} className="meson-product-card group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f5f4f0]">
        {artwork.imageUrl ? (
          <Image
            src={artwork.imageUrl}
            alt={buildArtworkTileAlt(artwork, translateOption)}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-contain p-3 transition-opacity duration-300"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-stone-400">Artwork</div>
        )}
      </div>
      <div className="bg-transparent px-0 py-3">
        <div className="mt-1.5 grid gap-1.5 sm:flex sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <h3 className="text-sm font-medium leading-snug text-stone-950 sm:text-base">{artwork.title}</h3>
          </div>
          <p className="shrink-0 text-sm font-medium text-stone-950 sm:text-right">
            <span className="text-[12px] font-normal text-[#a4a4a4]">From </span>
            <PriceText amountCny={artwork.price} />
          </p>
        </div>
        <p className="mt-2 text-xs leading-5 text-stone-500 sm:mt-3 sm:text-sm">
          {artwork.dimensions || "Size on request"}
        </p>
      </div>
    </Link>
  )
}

function buildArtworkTileAlt(
  artwork: ArtworkDiscoveryItem,
  translateOption: (option: string) => string
) {
  const details = [
    translateOption(artwork.category),
    translateOption(artwork.medium),
    artwork.dimensions,
  ].filter(Boolean).join(", ")

  return details
    ? `${artwork.title}, handmade artwork, ${details}`
    : `${artwork.title}, handmade artwork by ${artwork.artistName}`
}

function toggleFilter(
  key: ArtworkFilterKey,
  option: string,
  setFilters: Dispatch<SetStateAction<ArtworkFilterState>>
) {
  setFilters((current) => {
    const active = current[key]
    const nextValues = active.includes(option)
      ? active.filter((value) => value !== option)
      : [...active, option]

    return { ...current, [key]: nextValues }
  })
}

function buildOptionCounts(items: ArtworkDiscoveryItem[]) {
  const counts: Record<ArtworkFilterKey, Map<string, number>> = {
    styles: new Map(),
    rooms: new Map(),
    colors: new Map(),
    sizes: new Map(),
    orientations: new Map(),
  }

  for (const item of items) {
    increment(counts.styles, item.styles)
    increment(counts.rooms, item.rooms)
    increment(counts.colors, item.colors)
    increment(counts.sizes, [item.size])
    increment(counts.orientations, [item.orientation])
  }

  return counts
}

function increment(map: Map<string, number>, values: string[]) {
  for (const value of values) {
    map.set(value, (map.get(value) || 0) + 1)
  }
}

function activeFilterLabels(
  filters: ArtworkFilterState,
  t: (key: string) => string,
  translateOption: (option: string) => string
) {
  return artworkFilterGroups.flatMap((group) =>
    filters[group.key].map((value) => `${t(`discovery.group.${group.key}`)}: ${translateOption(value)}`)
  )
}

function formatResultCount(template: string, shown: number, total: number) {
  return template
    .replace("{shown}", String(shown))
    .replace("{total}", String(total))
}
