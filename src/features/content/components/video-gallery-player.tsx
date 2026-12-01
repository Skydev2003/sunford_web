"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DragScroll } from "@/components/ui/drag-scroll";
import { FocusDragScroll } from "@/components/ui/focus-drag-scroll";
import { Modal } from "@/components/ui/modal";
import { useReturnState } from "@/features/site/history/return-state";

export function VideoGalleryPlayer({
  cards,
  title,
  focusCarousel,
  cardClassName,
  trackClassName,
}: {
  cards: { id: string; label: string; preview: ReactNode }[];
  title: string;
  focusCarousel: boolean;
  cardClassName: string;
  trackClassName: string;
}) {
  const [active, setActive] = useReturnState<string | null>(`video-gallery.${title}`, null);
  const [playRequested, setPlayRequested] = useState(false);
  useEffect(
    () => () => {
      setPlayRequested(false);
    },
    [],
  );
  const Track = focusCarousel ? FocusDragScroll : DragScroll;

  return (
    <>
      <Track className={trackClassName} label={title}>
        {cards.map(({ id, label, preview }) => (
          <button
            className={cardClassName}
            key={id}
            type="button"
            aria-label={label}
            onClick={() => {
              setPlayRequested(true);
              setActive(id);
            }}
          >
            {preview}
          </button>
        ))}
      </Track>
      <Modal open={active !== null} onClose={() => setActive(null)} title={title} wide>
        {active && (
          <iframe
            className="video-player"
            src={`https://www.youtube-nocookie.com/embed/${active}?autoplay=${playRequested ? 1 : 0}`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        )}
      </Modal>
    </>
  );
}
