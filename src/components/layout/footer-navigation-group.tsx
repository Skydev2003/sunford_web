"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function FooterNavigationGroup({ label, children }: { label: string; children: ReactNode }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const details = detailsRef.current;
    const summary = summaryRef.current;
    if (!details || !summary || typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia("(min-width: 40rem)");
    const sync = () => {
      details.open = desktop.matches;
      if (desktop.matches) summary.tabIndex = -1;
      else summary.removeAttribute("tabindex");
    };
    sync();
    desktop.addEventListener("change", sync);
    return () => desktop.removeEventListener("change", sync);
  }, []);

  return (
    <details open ref={detailsRef} className="footer-group" data-return-scope={`footer-${label}`}>
      <summary
        ref={summaryRef}
        className="footer-group-summary"
        onClick={(event) => {
          if (window.matchMedia("(min-width: 40rem)").matches) event.preventDefault();
        }}
      >
        {label}
      </summary>
      {children}
    </details>
  );
}
