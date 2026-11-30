"use client";

import { useEffect, useState } from "react";
import { useReturnState } from "@/features/site/history/return-state";
import { Play } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import styles from "./section-two-video.module.css";

const title = "แข็งแรงทนทาน ใช้งานง่าย มีประสิทธิภาพ";
const videoTitle = `${title} | SUNFORD SHOWROOM TOUR 2022`;

export function SectionTwoVideo() {
  const [playing, setPlaying] = useReturnState("section-two-video.selected", false);
  const [playRequested, setPlayRequested] = useState(false);
  useEffect(
    () => () => {
      setPlayRequested(false);
    },
    [],
  );

  return (
    <section
      id="sunford-biz-talk"
      className={styles.section}
      data-home-section="2"
      aria-labelledby="section-two-title"
    >
      <div className={styles.inner}>
        <h2 id="section-two-title" data-scroll-reveal="">
          <span className={styles.phrase}>แข็งแรงทนทาน</span>{" "}
          <span className={`${styles.phrase} ${styles.silver}`}>ใช้งานง่าย</span>{" "}
          <span className={`${styles.phrase} ${styles.accent}`}>มีประสิทธิภาพ</span>
        </h2>
        <div className={styles.media}>
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/UF7QJSq4Qw4?autoplay=${playRequested ? 1 : 0}&rel=0`}
              title={videoTitle}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button
              type="button"
              className={styles.poster}
              aria-label={`เล่นวิดีโอ ${videoTitle}`}
              onClick={() => {
                setPlayRequested(true);
                setPlaying(true);
              }}
            >
              <ProductImage
                progressive
                src="https://i.ytimg.com/vi/UF7QJSq4Qw4/maxresdefault.jpg"
                alt=""
                fill
                sizes="(width < 40rem) calc(100vw - 32px), (width < 58rem) calc(100vw - 48px), 880px"
              />
              <span className={styles.play} aria-hidden="true">
                <Play size={26} fill="currentColor" />
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
