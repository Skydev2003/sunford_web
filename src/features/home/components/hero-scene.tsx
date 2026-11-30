"use client";

import { contactPath } from "@/features/content/data/contact-route";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { companyIntro } from "../data/brand";
import styles from "./hero-scene.module.css";

const heroMobile = "(max-width: 767px)";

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
  const root = useRef<HTMLElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (allowed) {
      if (!element.hasAttribute("src"))
        element.src = matchMedia(heroMobile).matches
          ? "/videos/sunford-web-mobile.mp4"
          : "/videos/sunford-web.mp4";
      void element.play().catch(() => {});
    } else {
      element.pause();
    }
  }, [allowed]);

  useEffect(() => {
    const scene = root.current;
    if (!scene || typeof IntersectionObserver === "undefined") return;
    const frame = scene.closest("[data-home-route]");
    let headerInner: HTMLElement | null | undefined;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia(heroMobile).matches;
    let visible = false;
    let posterReady = false;
    let disposed = false;
    let playbackTimer: number | undefined;
    scene.dataset.enhanced = "true";
    const sync = () => setAllowed(posterReady && visible && !document.hidden && !reduced.matches);
    const preparePlayback = async () => {
      await poster.current?.decode().catch(() => {});
      if (disposed) return;
      playbackTimer = window.setTimeout(
        () => {
          posterReady = true;
          sync();
        },
        mobile ? 1250 : 250,
      );
    };
    const resize = new ResizeObserver(([entry]) => {
      const height = `${entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height}px`;
      if (scene.style.getPropertyValue("--hero-header-height") !== height)
        scene.style.setProperty("--hero-header-height", height);
    });
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    observer.observe(scene);
    const connectHeader = () => {
      const header = frame?.querySelector(":scope > .site-header");
      headerInner = header?.querySelector<HTMLElement>(".header-inner");
      if (!headerInner) return;
      headerObserver.disconnect();
      resize.observe(headerInner, { box: "border-box" });
    };
    const headerObserver = new MutationObserver(connectHeader);
    if (frame) headerObserver.observe(frame, { childList: true });
    connectHeader();
    if (document.readyState === "complete") void preparePlayback();
    else window.addEventListener("load", preparePlayback, { once: true });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    sync();
    return () => {
      disposed = true;
      window.clearTimeout(playbackTimer);
      observer.disconnect();
      resize.disconnect();
      headerObserver.disconnect();
      window.removeEventListener("load", preparePlayback);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      delete scene.dataset.enhanced;
    };
  }, []);

  return (
    <section
      ref={root}
      id="brand-film"
      className={`hero hero-cinematic hero-video-scene ${styles.scene}${showAnnouncement ? "" : " hero-no-announcement"}`}
      aria-labelledby="hero-title"
      data-hero-scene=""
      data-home-section="1"
      data-ready="true"
      data-running={allowed}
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
          ref={poster}
          className={styles.poster}
          src="/videos/sunford-poster.jpg"
          alt="เครื่องชั่งดิจิทัล SUNFORD บนรถขายผักสด"
          width={1920}
          height={856}
          fetchPriority="high"
        />
      </picture>
      <video
        ref={video}
        className={styles.video}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={(event) => {
          event.currentTarget.dataset.started = "";
        }}
        onError={(event) => {
          delete event.currentTarget.dataset.started;
        }}
      />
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
