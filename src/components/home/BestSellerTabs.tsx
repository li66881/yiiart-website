"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import HomeProductCard from "@/components/home/HomeProductCard"
import { artworkTones, getArtworkTone, groupArtworks } from "@/lib/artwork-curation"

type Props = {
  artworks: any[]
}

export default function BestSellerTabs({ artworks }: Props) {
  const groups = useMemo(() => groupArtworks(artworks, (artwork) => getArtworkTone(artwork.colorFamilies, artwork.slug?.current), artworkTones), [artworks])
  const [active, setActive] = useState<string>()
  const group = groups.find(({ name }) => name === active) || groups.find(({ items }) => items.length >= 4) || groups[0]
  const visible = group?.items.slice(0, 8) || []

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="font-[family-name:var(--font-heading)] text-[28px] font-light tracking-[-0.03em] text-[#171717] md:text-[36px]">
          Featured Artworks{group ? ` · ${group.name}` : ""}
        </h2>
        <Link href={group ? `/artworks?sort=featured&tone=${encodeURIComponent(group.name)}` : "/artworks?sort=featured"} className="text-[14px] text-[#171717] underline-offset-4 hover:underline">
          Browse this tone
        </Link>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Featured colour tones">
        {groups.map(({ name }) => (
          <button
            key={name}
            type="button"
            aria-pressed={group?.name === name}
            onClick={() => setActive(name)}
            className={`min-h-11 shrink-0 px-4 text-[13px] transition focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-stone-500 ${
              group?.name === name
                ? "bg-[#171717] text-white"
                : "border border-[#e5e5e5] bg-white text-[#171717] hover:border-[#171717]"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <p className="sr-only" role="status">{visible.length} featured artworks shown</p>
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
        {visible.map((artwork) => (
          <div key={artwork._id} className="w-[72vw] shrink-0 snap-start sm:w-[46vw] md:w-auto">
            <HomeProductCard artwork={artwork} imageSizes="(min-width: 768px) 25vw, (min-width: 640px) 46vw, 72vw" />
          </div>
        ))}
      </div>
    </div>
  )
}
