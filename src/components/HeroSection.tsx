import type { HomeSelection } from "@/lib/home-selection"
import Image from "next/image"
import Link from "next/link"
import styles from "./home/editorial-home.module.css"

type HeroSectionProps = {
  selection?: HomeSelection | null
  artwork?: { imageUrl: string; title: string; href: string }
}

export default function HeroSection({ artwork, selection }: HeroSectionProps) {
  return (
    <section className={styles.projectHero}>
      <div className={styles.projectHeroCopy}>
        {selection ? <>
          <p className={styles.projectEyebrow}>{selection.eyebrow}</p>
          <h1>{selection.heading || "Hand-painted art for your space."}</h1>
          <p>{selection.intro}</p>
          <div className={styles.projectHeroActions}>
            <a className={styles.projectPrimary} href="/artworks">Shop All Paintings</a>
            <Link className={styles.projectSecondary} href="#featured-works">Featured Art</Link>
          </div>
        </> : <>
        <p className={styles.projectEyebrow}>For hotels and restaurants</p>
        <h1>Hand-painted art for hospitality spaces.</h1>
        <p>Plan coordinated artwork, custom sizes, and palettes for guest rooms, lobbies, and dining spaces.</p>
        <div className={styles.projectHeroActions}>
          <Link className={styles.projectPrimary} href="/trade">Explore project art</Link>
          <Link className={styles.projectSecondary} href="/artworks">Shop paintings</Link>
        </div>
        </>}
      </div>
      {artwork && (
        <figure className={styles.projectFigure}>
          <Link className={styles.projectHeroMedia} style={{display:"block", aspectRatio:selection ? "1.25" : undefined}} href={artwork.href}>
            <Image
              src={artwork.imageUrl}
              alt={artwork.title}
              fill
              style={selection ? {objectPosition: "center top"} : undefined}
              priority
              sizes="(min-width: 1600px) 860px, (min-width: 901px) 56vw, 94vw"
            />
          </Link>
          <figcaption><Link href={artwork.href}>{artwork.title.split(" – ")[0]} <span aria-hidden="true">↗</span></Link></figcaption>
        </figure>
      )}
    </section>
  )
}
