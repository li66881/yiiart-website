"use client"

import { useState } from "react"
import HomeProductCard from "./HomeProductCard"
import styles from "./selection.module.css"

type Group = { id: string; title: string; works: any[] }

export default function SelectionGrid({ groups, title }: { groups: Group[]; title?: string }) {
  const [active, setActive] = useState<string | null>(groups[0]?.id)
  const [rooms, setRooms] = useState(true)
  const all = groups.flatMap(group => group.works)
  const visible = groups.find(group => group.id === active)?.works || all
  return (
    <div className={styles.edit}>
      <div className={styles.heading}>
        <h2>{title || "Featured Artworks"}</h2>
        <div role="group" aria-label="Image view" className={styles.mode}>
          <button type="button" aria-pressed={rooms} onClick={() => setRooms(true)}>In room</button>
          <button type="button" aria-pressed={!rooms} onClick={() => setRooms(false)}>Artwork</button>
        </div>
      </div>
      <div className={styles.groups} role="group" aria-label="Featured collections">
        {groups.map(group => (
          <button key={group.id} type="button" aria-pressed={active === group.id}
            onClick={() => setActive(group.id)}>{group.title}</button>
        ))}
        <button type="button" aria-pressed={active === null} onClick={() => setActive(null)}>All {all.length}</button>
      </div>
      <p className="sr-only" role="status">{visible.length} artworks shown</p>
      <div className={styles.grid}>
        {visible.map(work => (
          <HomeProductCard key={work._id} artwork={work} presentation={rooms ? "scene" : "art"}
            imageSizes="(min-width: 1200px) 420px, (min-width: 768px) 31vw, 46vw" />
        ))}
      </div>
      {active !== null && all.length > visible.length && (
        <button className={styles.showAll} type="button" onClick={() => {
          setActive(null)
          document.getElementById("featured-works")?.scrollIntoView()
        }}>View all {all.length} featured artworks →</button>
      )}
    </div>
  )
}
