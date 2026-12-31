export type HomeSelection = {
  eyebrow?: string
  heading?: string
  intro?: string
  title?: string
  groups?: { _key: string; title: string; ids?: string[] }[]
}

export function orderedGroups<T extends { _id: string }>(selection: HomeSelection | null, catalog: T[]) {
  const available = new Map(catalog.map(work => [work._id, work]))
  return (selection?.groups || []).flatMap(group => {
    const works = (group.ids || []).flatMap(id => {
      const work = available.get(id)
      if (!work) return []
      available.delete(id)
      return [work]
    })
    return works.length ? [{ id: group._key, title: group.title, works }] : []
  })
}
