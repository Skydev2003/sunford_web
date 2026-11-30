"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export function FooterNavigationGroup({
  label,
  links,
}: {
  label: string;
  links: readonly { href: string; label: string }[];
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const details = detailsRef.current;
    const summary = summaryRef.current;
    if (!details || !summary || typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia("(min-width: 40rem)");
    const sync = (fromChange: boolean) => {
      if (desktop.matches) {
        details.open = true;
        summary.tabIndex = -1;
      } else {
        if (fromChange) details.open = false;
        summary.removeAttribute("tabindex");
      }
    };
    sync(false);
    const onChange = () => sync(true);
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <details ref={detailsRef} className="footer-group" data-return-scope={`footer-${label}`}>
      <summary
        ref={summaryRef}
        className="footer-group-summary"
        onClick={(event) => {
          if (window.matchMedia("(min-width: 40rem)").matches) event.preventDefault();
        }}
      >
        {label}
      </summary>
      <nav className="footer-links" aria-label={label}>
        {links.map((entry) => (
          <Link key={entry.href} href={entry.href}>
            {entry.label}
          </Link>
        ))}
      </nav>
    </details>
  );
}
