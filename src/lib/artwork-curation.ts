export const artworkTones = ["Neutrals", "Earth tones", "Greens", "Blues", "Warm colours", "Monochrome", "Multicolour", "Unclassified"] as const
export type ArtworkTone = (typeof artworkTones)[number]

const tonesByColour: Record<string, ArtworkTone> = {
  neutral: "Neutrals", white: "Neutrals", "earth tone": "Earth tones",
  green: "Greens", blue: "Blues", red: "Warm colours", pink: "Warm colours",
  yellow: "Warm colours", orange: "Warm colours", black: "Monochrome",
  gray: "Monochrome", grey: "Monochrome", multicolor: "Multicolour",
}

// These two legacy works have no usable colour tags. Their artwork photos were reviewed.
const reviewedArtworkTones = new Map<string, ArtworkTone>([
  ["afternoon", "Multicolour"],
  ["afternoon2", "Multicolour"],
])

export function getArtworkTone(colours: unknown, slug?: string): ArtworkTone {
  const reviewed = slug ? reviewedArtworkTones.get(slug) : undefined
  if (reviewed) return reviewed
  if (!Array.isArray(colours)) return "Unclassified"
  const matches = colours.flatMap((colour) => {
    if (typeof colour !== "string") return []
    const key = colour.trim().toLowerCase()
    return Object.hasOwn(tonesByColour, key) ? [tonesByColour[key]] : []
  })
  return matches.find((tone) => tone !== "Neutrals") || matches[0] || "Unclassified"
}

export function groupArtworks<T>(items: T[], groupFor: (item: T) => string, preferredOrder: readonly string[] = []) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const name = groupFor(item)
    const existing = groups.get(name)
    if (existing) existing.push(item)
    else groups.set(name, [item])
  }
  return [...new Set([...preferredOrder, ...groups.keys()])].flatMap((name) => {
    const items = groups.get(name)
    return items ? [{ name, items }] : []
  })
}

export function resolveBrowseGroup<T>(groups: {name: string; items: T[]}[], selected?: string) {
  if (!selected) return undefined
  return groups.find(group => group.name === selected) ?? {name: selected, items: [] as T[]}
}
