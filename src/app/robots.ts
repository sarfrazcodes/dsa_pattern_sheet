import type { MetadataRoute } from "next";

/**
 * Crawler access policy:
 * - Public educational routes (/, /topics, /topics/*, /patterns/*) are crawlable by Googlebot and OAI-SearchBot.
 * - Private account/progress routes (/dashboard, /revision, /connected-accounts, /settings) are disallowed.
 * - GPTBot is kept as a separate documented policy decision (disallowed for model training while OAI-SearchBot is allowed for search discovery).
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const privateDisallow = ["/dashboard", "/revision", "/connected-accounts", "/settings"];

  return {
    rules: [
      {
        userAgent: "Googlebot",
        allow: ["/", "/topics", "/patterns"],
        disallow: privateDisallow,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: ["/", "/topics", "/patterns"],
        disallow: privateDisallow,
      },
      {
        userAgent: "GPTBot",
        disallow: ["/"],
      },
      {
        userAgent: "*",
        allow: ["/", "/topics", "/patterns"],
        disallow: privateDisallow,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
