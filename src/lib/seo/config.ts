export const DEFAULT_LOCAL_SITE_URL = "http://localhost:3000";

/**
 * Resolves the canonical site base URL without a trailing slash.
 * Prefers NEXT_PUBLIC_SITE_URL, falls back to Vercel production host, then localhost.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    const normalized = configured.replace(/\/+$/, "");
    if (
      normalized.startsWith("http://localhost") ||
      normalized.startsWith("http://127.0.0.1") ||
      normalized.startsWith("https://")
    ) {
      return normalized;
    }
    if (normalized.startsWith("http://")) {
      return normalized.replace(/^http:\/\//, "https://");
    }
    return `https://${normalized}`;
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return DEFAULT_LOCAL_SITE_URL;
}

export function isProductionDomainConfigured(): boolean {
  const url = getSiteUrl();
  return !url.includes("localhost") && !url.includes("127.0.0.1");
}

export function isPreviewDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview";
}

export function isGptBotAllowed(): boolean {
  return process.env.ALLOW_GPTBOT === "true";
}

export function getGoogleSiteVerification(): string | undefined {
  const token =
    process.env.GOOGLE_SITE_VERIFICATION?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  return token || undefined;
}

export function toAbsoluteUrl(path: string): string {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

/**
 * Returns the canonical homepage root URL with trailing slash (e.g. "https://grabdsa.vercel.app/"),
 * matching Google Site Name & Schema.org WebSite/@id conventions.
 */
export function toHomeRootUrl(): string {
  return `${getSiteUrl()}/`;
}

export function buildOpenGraph(params: {
  title: string;
  description: string;
  url: string;
  type?: "website" | "article";
}) {
  return {
    type: params.type ?? "website",
    locale: "en_US",
    siteName: "GrabDSA",
    title: params.title,
    description: params.description,
    url: params.url,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "GrabDSA — Understand the pattern. Master the problem.",
      },
    ],
  };
}

export const PUBLIC_INDEXABLE_PREFIXES = [
  "/",
  "/topics",
  "/patterns",
  "/questions",
  "/practice",
  "/about",
  "/sitemap",
  "/llms.txt",
] as const;

export const PRIVATE_DISALLOW_PATHS = [
  "/api/",
  "/auth/",
  "/dashboard",
  "/my-learning",
  "/revision",
  "/connected-accounts",
  "/settings",
] as const;

export const NOINDEX_FOLLOW_PREFIXES = [
  "/pattern-recognition",
  "/recognition",
] as const;

export const NOINDEX_ROUTE_PREFIXES = [
  "/dashboard",
  "/my-learning",
  "/revision",
  "/connected-accounts",
  "/settings",
  "/profile",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
] as const;
