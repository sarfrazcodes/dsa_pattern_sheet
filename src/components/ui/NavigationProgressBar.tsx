"use client";

import React, { useEffect, useState } from "react";
import { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";

export function LinkPendingDot() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-label="Navigating"
      className="ml-auto inline-block h-2 w-2 shrink-0 animate-pulse rounded-full bg-[var(--accent-secondary)] motion-reduce:animate-none"
    />
  );
}

export function NavigationProgressBar() {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    setNavigating(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || anchor.target === "_blank") return;
      if (href.startsWith("http://") || href.startsWith("https://")) {
        if (!href.startsWith(window.location.origin)) return;
      }
      const nextPath = href.startsWith("http")
        ? new URL(href).pathname
        : href.split("?")[0].split("#")[0];
      if (nextPath && nextPath !== pathname) {
        setNavigating(true);
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);

  useEffect(() => {
    if (!navigating) return;
    const timer = window.setTimeout(() => setNavigating(false), 12000);
    return () => window.clearTimeout(timer);
  }, [navigating]);

  if (!navigating) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Navigating to page"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-[var(--accent-soft)]"
    >
      <div className="dsa-nav-progress-bar h-full w-1/2 rounded-full bg-[var(--accent)]" />
    </div>
  );
}
