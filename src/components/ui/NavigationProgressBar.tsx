"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";

function formatRouteLabel(hrefPath: string): string {
  const clean = hrefPath.split("?")[0].replace(/^\/+|\/+$/g, "");
  if (!clean) return "Home";
  if (clean === "my-learning/solved") return "My Solved Questions";
  if (clean === "pattern-recognition") return "Pattern Recognition";
  const last = clean.split("/").pop() ?? clean;
  return last
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function LinkPendingDot() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-label="Navigating"
      className="ml-auto inline-flex h-4 w-4 shrink-0 items-center justify-center"
    >
      <span className="h-3 w-3 animate-spin rounded-full border-2 border-[var(--accent-secondary)] border-t-transparent motion-reduce:animate-none" />
    </span>
  );
}

export function NavigationProgressBar() {
  const pathname = usePathname();
  const [navigatingLabel, setNavigatingLabel] = useState<string | null>(null);
  const clickedHrefRef = useRef<string>("");

  useEffect(() => {
    setNavigatingLabel(null);
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      setNavigatingLabel(null);
    };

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
        clickedHrefRef.current = window.location.href;
        const labelText = anchor.textContent?.trim();
        setNavigatingLabel(
          labelText && labelText.length <= 28 ? labelText : formatRouteLabel(nextPath)
        );
      }
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [pathname]);

  useEffect(() => {
    if (!navigatingLabel) return;
    const poll = window.setInterval(() => {
      if (window.location.href !== clickedHrefRef.current) {
        setNavigatingLabel(null);
      }
    }, 150);
    const timer = window.setTimeout(() => setNavigatingLabel(null), 6000);
    return () => {
      window.clearInterval(poll);
      window.clearTimeout(timer);
    };
  }, [navigatingLabel]);

  if (!navigatingLabel) return null;

  return (
    <>
      {/* Thick, glowing Forest-Green + Copper top progress bar */}
      <div
        role="status"
        aria-live="polite"
        aria-label={`Loading ${navigatingLabel}`}
        className="dsa-nav-progress-track pointer-events-none fixed inset-x-0 top-0 z-50 h-1 overflow-hidden border-b border-[var(--border)]/60 sm:h-[4px]"
      >
        <div className="dsa-nav-progress-bar h-full w-2/5 rounded-r-full" />
      </div>

      {/* Theme-matched floating DSA Orbital + Array Node-Hop indicator pill */}
      <div
        aria-hidden="true"
        className="animate-editorial-in pointer-events-none fixed right-3 top-3 z-50 flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-1.5 shadow-lg backdrop-blur-md sm:right-5 sm:top-3.5"
      >
        {/* Dual forest-green + copper orbiting ring */}
        <svg
          viewBox="0 0 28 28"
          className="h-5 w-5 shrink-0 animate-spin motion-reduce:animate-none"
          style={{ animationDuration: "1.05s" }}
        >
          <circle
            cx="14"
            cy="14"
            r="10.5"
            fill="none"
            stroke="var(--border)"
            strokeWidth="2.5"
          />
          <circle
            cx="14"
            cy="14"
            r="10.5"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="34 32"
          />
          <circle cx="24.5" cy="14" r="2.2" fill="var(--accent-secondary)" />
        </svg>

        {/* Mini 4-node array / sliding-window pulse chain */}
        <div className="flex items-center gap-1">
          <span className="dsa-nav-node dsa-nav-node-1 h-2 w-2 rounded-[2px] bg-[var(--accent)]" />
          <span className="dsa-nav-node dsa-nav-node-2 h-2 w-2 rounded-[2px] bg-[var(--accent-secondary)]" />
          <span className="dsa-nav-node dsa-nav-node-3 h-2 w-2 rounded-[2px] bg-[var(--accent)]" />
          <span className="dsa-nav-node dsa-nav-node-4 h-2 w-2 rounded-[2px] bg-[var(--accent-secondary)]" />
        </div>

        <span className="max-w-[160px] truncate font-mono text-[11px] font-medium text-[var(--text)]">
          Loading {navigatingLabel}
        </span>
      </div>
    </>
  );
}
