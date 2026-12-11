"use client";

import React, { useId, useState } from "react";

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
  const contentId = useId();
  const needsToggle = text.length > threshold;

  return (
    <div>
      <p id={contentId} className={`${className} ${!expanded && needsToggle ? clampClass : ""}`}>
        {text}
      </p>
      {needsToggle ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          aria-expanded={expanded}
          aria-controls={contentId}
          className="relative z-10 mt-1 inline-flex min-h-[32px] items-center rounded text-xs font-semibold text-[var(--accent)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--accent)] sm:hidden"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}
