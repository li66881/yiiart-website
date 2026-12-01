import Image from "next/image"
import Link from "next/link"
import styles from "./home/editorial-home.module.css"

type HeroSectionProps = {
  artwork?: { imageUrl: string; title: string; href: string }
}

export default function HeroSection({ artwork }: HeroSectionProps) {
  return (
    <section className={styles.projectHero}>
      <div className={styles.projectHeroCopy}>
        <p className={styles.projectEyebrow}>For hotels and restaurants</p>
        <h1>Hand-painted art for hospitality spaces.</h1>
        <p>Plan coordinated artwork, custom sizes, and palettes for guest rooms, lobbies, and dining spaces.</p>
        <div className={styles.projectHeroActions}>
          <Link className={styles.projectPrimary} href="/trade">Explore project art</Link>
          <Link className={styles.projectSecondary} href="/artworks">Shop paintings</Link>
        </div>
      </div>
      {artwork && (
        <figure className={styles.projectFigure}>
          <div className={styles.projectHeroMedia}>
            <Image
              src={artwork.imageUrl}
              alt={artwork.title}
              fill
              priority
              sizes="(min-width: 1600px) 860px, (min-width: 901px) 56vw, 94vw"
            />
          </div>
          <figcaption><Link href={artwork.href}>{artwork.title} <span aria-hidden="true">↗</span></Link></figcaption>
        </figure>
      )}
    </section>
  )
}
