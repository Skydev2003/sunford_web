import { contactPath } from "@/features/content/data/contact-route";
import type { ReactNode } from "react";
import Link from "next/link";
import { companyIntro } from "../data/brand";
import { HeroVideo } from "./hero-video";
import styles from "./hero-scene.module.css";

export function HeroScene({
  description,
  showAnnouncement = false,
  secondaryHref,
  secondaryLabel,
}: {
  description?: ReactNode;
  showAnnouncement?: boolean;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section
      id="brand-film"
      className={`hero hero-cinematic hero-video-scene ${styles.scene}${showAnnouncement ? "" : " hero-no-announcement"}`}
      aria-labelledby="hero-title"
      data-hero-scene=""
      data-home-section="1"
      data-ready="true"
      data-running="false"
    >
      <picture data-hero-poster="">
        <source
          type="image/webp"
          media="(max-aspect-ratio: 2/3)"
          srcSet="/videos/sunford-poster-portrait-480.webp 480w, /videos/sunford-poster-portrait-642.webp 642w"
          sizes="max(100vw, 75dvh)"
        />
        <source
          type="image/webp"
          srcSet="/videos/sunford-poster-960.webp 960w, /videos/sunford-poster-1440.webp 1440w, /videos/sunford-poster-1920.webp 1920w"
          sizes="max(100vw, 224.3dvh)"
        />
        <img
          className={styles.poster}
          src="/videos/sunford-poster.jpg"
          alt="เครื่องชั่งดิจิทัล SUNFORD บนรถขายผักสด"
          width={1920}
          height={856}
          fetchPriority="high"
        />
      </picture>
      <HeroVideo className={styles.video} />
      <div className={styles.overlay} aria-hidden="true" />
      <div className={`hero-main ${styles.main}`}>
        <h1 id="hero-title" className={styles.heading}>
          <span>เครื่องชั่ง</span> <span>สำหรับธุรกิจของคุณ</span>
        </h1>
        <div className={styles.actions}>
          <div className={styles.ctaGroup}>
            <Link className={styles.cta} href={contactPath} prefetch={false}>
              ปรึกษาผู้เชี่ยวชาญ
            </Link>
            {secondaryHref && secondaryLabel ? (
              <Link className={styles.secondaryCta} href={secondaryHref}>
                {secondaryLabel}
              </Link>
            ) : null}
          </div>
          <p className={styles.description}>{description || companyIntro.description}</p>
        </div>
      </div>
    </section>
  );
}
