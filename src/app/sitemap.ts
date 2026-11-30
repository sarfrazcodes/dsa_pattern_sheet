import type { MetadataRoute } from "next";
import { SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/topics`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${baseUrl}/pattern-recognition`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
  ];

  const topicRoutes: MetadataRoute.Sitemap = SEED_TOPICS.map((t) => ({
    url: `${baseUrl}/topics/${t.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const patternRoutes: MetadataRoute.Sitemap = SEED_TOPIC_PATTERNS.map((tp) => {
    const topic = SEED_TOPICS.find((t) => t.id === tp.topicId);
    return {
      url: `${baseUrl}/patterns/${topic?.slug ?? ""}/${tp.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    };
  }).filter((entry) => !entry.url.includes("//patterns"));

  return [...staticRoutes, ...topicRoutes, ...patternRoutes];
}
