import { NextResponse } from "next/server";
import { getSiteUrl, isPreviewDeployment } from "@/lib/seo/config";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";

export const revalidate = 3600;

export async function GET() {
  if (isPreviewDeployment()) {
    return new NextResponse("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const baseUrl = getSiteUrl();
  const { topics, patterns, topicPatterns } = await loadPublicCurriculum();
  const patternById = new Map(patterns.map((p) => [p.id, p]));

  const lines: string[] = [
    "# GrabDSA",
    "",
    "> Structured Data Structures and Algorithms laboratory teaching reusable problem-solving patterns, C++17 implementations, interactive step-by-step algorithm visualizers, and curated LeetCode and Codeforces practice.",
    "",
    "## Core Public Resources",
    `- [Home](${baseUrl}/)`,
    `- [Explore All ${topics.length} Topics](${baseUrl}/topics)`,
    `- [Company-Wise Practice](${baseUrl}/practice)`,
    `- [Pattern Recognition Training](${baseUrl}/pattern-recognition)`,
    `- [Curated Question Bank](${baseUrl}/questions)`,
    `- [About GrabDSA & Founder](${baseUrl}/about)`,
    `- [HTML Curriculum Sitemap](${baseUrl}/sitemap)`,
    `- [XML Sitemap](${baseUrl}/sitemap.xml)`,
    "",
    `## Topics (${topics.length}) & Pattern Guides (${topicPatterns.length})`,
  ];

  for (const t of topics) {
    lines.push(`- [${t.name}](${baseUrl}/topics/${t.slug}): ${t.summary}`);
    const related = topicPatterns
      .filter((tp) => tp.topicId === t.id)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    for (const tp of related) {
      const p = patternById.get(tp.patternId);
      lines.push(
        `  - [${p?.name ?? tp.slug} in ${t.name}](${baseUrl}/patterns/${t.slug}/${tp.slug})`
      );
    }
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
