"use client";

import React, { useState } from "react";

interface ExpandableTextProps {
  text: string;
  threshold?: number;
  clampClass?: string;
  className?: string;
}

export function ExpandableText({
  text,
  threshold = 120,
  clampClass = "line-clamp-2",
  className = "",
}: ExpandableTextProps) {
  const [expanded, setExpanded] = useState(false);
  const needsToggle = text.length > threshold;

  return (
    <div>
      <p className={`${className} ${!expanded && needsToggle ? clampClass : ""}`}>{text}</p>
      {needsToggle ? (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="relative z-10 mt-1 inline-flex min-h-[28px] items-center text-xs font-semibold text-[var(--accent)] hover:underline sm:hidden"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}
