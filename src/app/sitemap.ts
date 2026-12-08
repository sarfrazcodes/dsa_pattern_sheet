import type { MetadataRoute } from "next";
import { getSiteUrl, isPreviewDeployment } from "@/lib/seo/config";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isPreviewDeployment()) {
    return [];
  }

  const baseUrl = getSiteUrl();
  const now = new Date();
  const { topics, topicPatterns } = await loadPublicCurriculum();
  const topicById = new Map(topics.map((t) => [t.id, t]));

  const entries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/topics`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${baseUrl}/pattern-recognition`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    { url: `${baseUrl}/questions`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/sitemap`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
  ];

  const seenUrls = new Set(entries.map((e) => e.url));

  for (const t of topics) {
    if (!t.slug) continue;
    const url = `${baseUrl}/topics/${t.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    entries.push({
      url,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  for (const tp of topicPatterns) {
    const topic = topicById.get(tp.topicId);
    if (!topic?.slug || !tp.slug) continue;
    const url = `${baseUrl}/patterns/${topic.slug}/${tp.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    entries.push({
      url,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  return entries;
}
