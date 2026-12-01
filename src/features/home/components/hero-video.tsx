"use client";

import { useEffect, useRef } from "react";

const heroMobile = "(max-width: 767px)";

export function HeroVideo({ className }: { className: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current;
    const scene = element?.closest<HTMLElement>("[data-hero-scene]");
    if (!element || !scene || typeof IntersectionObserver === "undefined") return;
    const poster = scene.querySelector<HTMLImageElement>("[data-hero-poster] img");
    const frame = scene.closest("[data-home-route]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia(heroMobile).matches;
    let visible = false;
    let posterReady = false;
    let running = false;
    let disposed = false;
    let playbackTimer: number | undefined;
    scene.dataset.enhanced = "true";

    const sync = () => {
      const allowed = posterReady && visible && !document.hidden && !reduced.matches;
      if (allowed === running) return;
      running = allowed;
      scene.dataset.running = String(running);
      if (running) {
        if (!element.hasAttribute("src"))
          element.src = matchMedia(heroMobile).matches
            ? "/videos/sunford-web-mobile.mp4"
            : "/videos/sunford-web.mp4";
        void element.play().catch(() => {});
      } else {
        element.pause();
      }
    };
    const preparePlayback = async () => {
      await poster?.decode().catch(() => {});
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
      const headerInner = header?.querySelector<HTMLElement>(".header-inner");
      if (!headerInner) return;
      headerObserver.disconnect();
      resize.observe(headerInner, { box: "border-box" });
    };
    const headerObserver = new MutationObserver(connectHeader);
    if (frame) headerObserver.observe(frame, { childList: true });
    connectHeader();
    void preparePlayback();
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      disposed = true;
      window.clearTimeout(playbackTimer);
      observer.disconnect();
      resize.disconnect();
      headerObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      element.pause();
      scene.dataset.running = "false";
      delete scene.dataset.enhanced;
    };
  }, []);

  return (
    <video
      ref={video}
      className={className}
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
  );
}
