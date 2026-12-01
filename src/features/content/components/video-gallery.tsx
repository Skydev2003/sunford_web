import { Play } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import { DragScroll } from "@/components/ui/drag-scroll";
import { FocusDragScroll } from "@/components/ui/focus-drag-scroll";
import type { VideoGalleryPlayer } from "./video-gallery-player";
import focusStyles from "./video-focus.module.css";

export function VideoGallery({
  videos,
  title = "วิดีโอ Sunford",
  focusCarousel = false,
  player: Player,
}: {
  videos: { id: string; image: string; title?: string }[];
  title?: string;
  focusCarousel?: boolean;
  player?: typeof VideoGalleryPlayer;
}) {
  if (!videos.length) return null;
  const openInYoutube = !Player;
  const Track = focusCarousel ? FocusDragScroll : DragScroll;
  const cardClassName = `video-card ${focusCarousel ? focusStyles.card : ""}`;
  const trackClassName = `video-track ${focusCarousel ? focusStyles.track : ""}`;
  const cards = videos.map((video, index) => {
    const numberedTitle = `${title} ${index + 1}`;
    return {
      id: video.id,
      label: openInYoutube
        ? `เปิด ${video.title ?? numberedTitle} บน YouTube (แท็บใหม่)`
        : `เล่น${numberedTitle}`,
      preview: (
        <>
          <ProductImage
            src={video.image}
            alt={openInYoutube && video.title ? video.title : numberedTitle}
            fill
            sizes="(width < 48rem) 85vw, 400px"
          />
          <span className="video-play">
            <Play size={20} fill="currentColor" />
          </span>
        </>
      ),
    };
  });
  return (
    <section
      className={`video-gallery ${focusCarousel ? focusStyles.section : "container"}`}
      aria-label={title}
    >
      <div className={`section-heading ${focusCarousel ? focusStyles.heading : ""}`}>
        <div>
          <p className="eyebrow">WATCH & DISCOVER</p>
          <h2>{title}</h2>
        </div>
      </div>
      {Player ? (
        <Player
          cards={cards}
          title={title}
          focusCarousel={focusCarousel}
          cardClassName={cardClassName}
          trackClassName={trackClassName}
        />
      ) : (
        <Track className={trackClassName} label={title}>
          {cards.map(({ id, label, preview }) => (
            <a
              className={cardClassName}
              key={id}
              href={`https://www.youtube.com/watch?v=${id}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
            >
              {preview}
            </a>
          ))}
        </Track>
      )}
    </section>
  );
}
