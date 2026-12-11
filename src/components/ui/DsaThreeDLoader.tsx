"use client";

import React, { useState } from "react";

const QUEUE_LOADER_QUOTES = [
  "Sorted input? Try two pointers before a hash map.",
  "Need next greater element? Think monotonic stack.",
  "Contiguous subarray with all positive numbers? Try a sliding window.",
  "Minimize the maximum or maximize the minimum? Try binary search on the answer.",
  "Shortest path with equal edge weights? Plain BFS beats Dijkstra.",
];

export interface DsaThreeDLoaderProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  showQuote?: boolean;
  className?: string;
}

export function DsaThreeDLoader({
  message = "Loading...",
  size = "md",
  showQuote = true,
  className = "",
}: DsaThreeDLoaderProps) {
  const [quote] = useState(
    () => QUEUE_LOADER_QUOTES[Math.floor(Math.random() * QUEUE_LOADER_QUOTES.length)]
  );

  const compact = size === "sm";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center text-center ${
        compact ? "gap-2 py-2" : "gap-3.5 py-5"
      } ${className}`}
    >
      <div className="flex items-center gap-3.5">
        {/* 3D Queue Track: FIFO blocks enter from back, advance, and exit front */}
        <div
          className={`dsa-3d-stage ${compact ? "dsa-3d-stage-sm" : ""}`}
          aria-hidden="true"
        >
          <div className="dsa-3d-track">
            <span className="dsa-3d-block dsa-3d-block-1" />
            <span className="dsa-3d-block dsa-3d-block-2" />
            <span className="dsa-3d-block dsa-3d-block-3" />
            <span className="dsa-3d-block dsa-3d-block-4" />
          </div>
        </div>

        {/* Cursor-inspired orbiting ring */}
        <svg
          viewBox="0 0 36 36"
          className={`${
            compact ? "h-6 w-6" : "h-8 w-8"
          } animate-spin motion-reduce:animate-none`}
          style={{ animationDuration: "1.35s" }}
          aria-hidden="true"
        >
          <circle
            cx="18"
            cy="18"
            r="14"
            fill="none"
            stroke="var(--border)"
            strokeWidth="2.2"
          />
          <path
            d="M18 4 A14 14 0 0 1 32 18"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="32" cy="18" r="2.2" fill="var(--accent-secondary)" />
        </svg>
      </div>

      <div className="text-sm font-medium text-[var(--text)]">{message}</div>

      {showQuote && !compact ? (
        <p className="max-w-md text-xs italic text-[var(--text-secondary)]">“{quote}”</p>
      ) : null}
    </div>
  );
}
