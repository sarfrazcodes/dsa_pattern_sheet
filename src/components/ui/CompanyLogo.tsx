"use client";

import React from "react";

interface BrandStyle {
  bg: string;
  fg: string;
  glyph: string;
}

const BRAND_MAP: Record<string, BrandStyle> = {
  amazon: { bg: "#FF9900", fg: "#111111", glyph: "a" },
  google: { bg: "#4285F4", fg: "#FFFFFF", glyph: "G" },
  microsoft: { bg: "#00A4EF", fg: "#FFFFFF", glyph: "M" },
  meta: { bg: "#0668E1", fg: "#FFFFFF", glyph: "∞" },
  facebook: { bg: "#1877F2", fg: "#FFFFFF", glyph: "f" },
  apple: { bg: "#1D1D1F", fg: "#FFFFFF", glyph: "A" },
  netflix: { bg: "#E50914", fg: "#FFFFFF", glyph: "N" },
  uber: { bg: "#09091A", fg: "#FFFFFF", glyph: "U" },
  adobe: { bg: "#FA0F00", fg: "#FFFFFF", glyph: "Ai" },
  flipkart: { bg: "#2874F0", fg: "#FFE500", glyph: "F" },
  goldman: { bg: "#6495ED", fg: "#FFFFFF", glyph: "GS" },
  "goldman-sachs": { bg: "#6495ED", fg: "#FFFFFF", glyph: "GS" },
  bloomberg: { bg: "#2800D7", fg: "#FFFFFF", glyph: "B" },
  atlassian: { bg: "#0052CC", fg: "#FFFFFF", glyph: "At" },
  bytedance: { bg: "#3C8CFF", fg: "#FFFFFF", glyph: "BD" },
  tiktok: { bg: "#010101", fg: "#25F4EE", glyph: "TT" },
  linkedin: { bg: "#0A66C2", fg: "#FFFFFF", glyph: "in" },
  oracle: { bg: "#C74634", fg: "#FFFFFF", glyph: "O" },
  salesforce: { bg: "#00A1E0", fg: "#FFFFFF", glyph: "SF" },
  paypal: { bg: "#003087", fg: "#FFFFFF", glyph: "P" },
  stripe: { bg: "#635BFF", fg: "#FFFFFF", glyph: "S" },
  walmart: { bg: "#0071CE", fg: "#FFC220", glyph: "W" },
  swiggy: { bg: "#FC8019", fg: "#FFFFFF", glyph: "Sw" },
  zomato: { bg: "#E23744", fg: "#FFFFFF", glyph: "Z" },
  phonepe: { bg: "#5F259F", fg: "#FFFFFF", glyph: "Pe" },
  paytm: { bg: "#00BAF2", fg: "#002970", glyph: "Pt" },
  deShaw: { bg: "#1E3A5F", fg: "#FFFFFF", glyph: "DE" },
  "de-shaw": { bg: "#1E3A5F", fg: "#FFFFFF", glyph: "DE" },
  "morgan-stanley": { bg: "#002B5C", fg: "#FFFFFF", glyph: "MS" },
  jpmorgan: { bg: "#117ACA", fg: "#FFFFFF", glyph: "JP" },
  "jp-morgan": { bg: "#117ACA", fg: "#FFFFFF", glyph: "JP" },
  qualcomm: { bg: "#3253DC", fg: "#FFFFFF", glyph: "Q" },
  nvidia: { bg: "#76B900", fg: "#111111", glyph: "NV" },
  intel: { bg: "#0071C5", fg: "#FFFFFF", glyph: "in" },
  cisco: { bg: "#049FD9", fg: "#FFFFFF", glyph: "C" },
  intuit: { bg: "#365EBF", fg: "#FFFFFF", glyph: "I" },
  airbnb: { bg: "#FF5A5F", fg: "#FFFFFF", glyph: "Ab" },
  doordash: { bg: "#FF3008", fg: "#FFFFFF", glyph: "DD" },
  snap: { bg: "#FFFC00", fg: "#111111", glyph: "Sn" },
  twitter: { bg: "#1DA1F2", fg: "#FFFFFF", glyph: "X" },
  x: { bg: "#111111", fg: "#FFFFFF", glyph: "X" },
  spotify: { bg: "#1DB954", fg: "#111111", glyph: "Sp" },
  coinbase: { bg: "#0052FF", fg: "#FFFFFF", glyph: "CB" },
  databricks: { bg: "#FF3621", fg: "#FFFFFF", glyph: "Db" },
  snowflake: { bg: "#29B5E8", fg: "#FFFFFF", glyph: "Sf" },
  samsung: { bg: "#1428A0", fg: "#FFFFFF", glyph: "Sa" },
  sprinklr: { bg: "#00B4D8", fg: "#FFFFFF", glyph: "Sp" },
  razorpay: { bg: "#0C2451", fg: "#3395FF", glyph: "Rz" },
  cred: { bg: "#1D1D1D", fg: "#FFFFFF", glyph: "Cr" },
};

const FALLBACK_COLORS = [
  { bg: "#315C4A", fg: "#F4F5F0" },
  { bg: "#945834", fg: "#FFFFFF" },
  { bg: "#2D5A7B", fg: "#FFFFFF" },
  { bg: "#5A4A78", fg: "#FFFFFF" },
];

function getBrandStyle(name: string): BrandStyle {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  if (BRAND_MAP[slug]) return BRAND_MAP[slug];

  const words = name.trim().split(/\s+/);
  const glyph =
    words.length >= 2
      ? `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase()
      : (name.slice(0, 2) || "C").toUpperCase();

  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  const palette = FALLBACK_COLORS[hash % FALLBACK_COLORS.length];
  return { ...palette, glyph };
}

export function CompanyLogo({
  name,
  size = "sm",
}: {
  name: string;
  size?: "xs" | "sm" | "md";
}) {
  const brand = getBrandStyle(name);
  const sizeClass =
    size === "xs"
      ? "h-3.5 w-3.5 text-[8px]"
      : size === "md"
      ? "h-5 w-5 text-[10px]"
      : "h-4 w-4 text-[9px]";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-[3px] font-mono font-bold leading-none ${sizeClass}`}
      style={{ backgroundColor: brand.bg, color: brand.fg }}
    >
      {brand.glyph}
    </span>
  );
}
