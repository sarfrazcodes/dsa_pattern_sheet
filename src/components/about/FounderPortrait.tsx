"use client";

import React, { useState } from "react";

interface FounderPortraitProps {
  src: string;
  alt: string;
  initials: string;
}

export function FounderPortrait({ src, alt, initials }: FounderPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--accent-soft)] font-serif text-4xl font-semibold tracking-tight text-[var(--accent)] sm:h-44 sm:w-44"
      >
        {initials}
      </div>
    );
  }

  return (
    <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] sm:h-44 sm:w-44">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
