import type { MetadataRoute } from "next";
import {
  getSiteUrl,
  isGptBotAllowed,
  isPreviewDeployment,
  PRIVATE_DISALLOW_PATHS,
} from "@/lib/seo/config";

/**
 * Search engine & AI discovery crawler policy:
 * - Public educational routes (/, /topics, /patterns, /questions, /pattern-recognition, /sitemap)
 *   are crawlable by Googlebot, Bingbot, OAI-SearchBot, and ChatGPT-User.
 * - /_next/static/, /opengraph-image, and /icon remain crawlable for rendering and rich previews.
 * - Private workspace routes (/dashboard, /revision, /connected-accounts, /settings, /api/, /auth/)
 *   are disallowed.
 * - Auth & personal/duplicate alias routes (/login, /register, /profile, /recognition) are NOT
 *   blocked here so crawlers can read their `noindex` directives cleanly.
 * - GPTBot is independently configurable (defaults to Disallow: / for model-training opt-out
 *   while allowing OAI-SearchBot for ChatGPT Search discovery).
 * - Preview deployments disallow all crawling to avoid duplicate indexing.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  if (isPreviewDeployment()) {
    return {
      rules: [{ userAgent: "*", disallow: ["/"] }],
    };
  }

  const publicAllow = [
    "/",
    "/topics",
    "/patterns",
    "/questions",
    "/practice",
    "/about",
    "/sitemap",
    "/llms.txt",
    "/_next/static/",
    "/opengraph-image",
    "/icon",
    "/apple-icon",
    "/manifest.webmanifest",
  ];
  const disallow = [...PRIVATE_DISALLOW_PATHS];

  return {
    rules: [
      { userAgent: "Googlebot", allow: publicAllow, disallow },
      { userAgent: "Bingbot", allow: publicAllow, disallow },
      { userAgent: "OAI-SearchBot", allow: publicAllow, disallow },
      { userAgent: "ChatGPT-User", allow: publicAllow, disallow },
      isGptBotAllowed()
        ? { userAgent: "GPTBot", allow: publicAllow, disallow }
        : { userAgent: "GPTBot", disallow: ["/"] },
      { userAgent: "*", allow: publicAllow, disallow },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
