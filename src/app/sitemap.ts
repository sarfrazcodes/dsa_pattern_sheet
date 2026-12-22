import type { MetadataRoute } from "next";
import { getSiteUrl, isPreviewDeployment } from "@/lib/seo/config";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { loadPublicCompanyDirectory } from "@/lib/supabase/publicPractice";

export const revalidate = 3600;

// Deterministic timestamp reflecting last curriculum/site release (avoids synthetic hourly lastmod churn)
const CURRICULUM_LAST_MODIFIED = new Date("2026-12-10T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isPreviewDeployment()) {
    return [];
  }

  const baseUrl = getSiteUrl();
  const lastModified = CURRICULUM_LAST_MODIFIED;
  const [{ topics, topicPatterns }, companies] = await Promise.all([
    loadPublicCurriculum(),
    loadPublicCompanyDirectory(),
  ]);
  const topicById = new Map(topics.map((t) => [t.id, t]));

  const entries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/topics`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/practice`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/questions`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/sitemap`, lastModified, changeFrequency: "weekly", priority: 0.5 },
  ];

  const seenUrls = new Set(entries.map((e) => e.url));

  // Meaningful company landing pages with at least 5 associated questions
  for (const entry of companies) {
    if (entry.questionCount < 5 || !entry.company.slug) continue;
    const url = `${baseUrl}/practice/${entry.company.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    entries.push({
      url,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const t of topics) {
    if (!t.slug) continue;
    const url = `${baseUrl}/topics/${t.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    entries.push({
      url,
      lastModified,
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
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  return entries;
}
