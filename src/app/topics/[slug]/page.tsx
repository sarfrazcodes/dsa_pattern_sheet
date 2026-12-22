import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SEED_TOPICS } from "@/lib/seed/curriculum";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { buildOpenGraph, toAbsoluteUrl, toHomeRootUrl } from "@/lib/seo/config";
import { TopicDetailClient } from "@/components/topics/TopicDetailClient";
import { TopicIllustration } from "@/components/topics/TopicIllustration";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 3600;

export async function generateStaticParams() {
  return SEED_TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { topics, topicPatterns } = await loadPublicCurriculum();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return { title: "Topic Not Found" };

  const count = topicPatterns.filter((tp) => tp.topicId === topic.id).length;
  const title = `${topic.name} DSA Guide: Patterns, C++ & Practice`;
  const description = `${topic.summary} Explore ${count > 0 ? `${count} structured pattern guides, ` : ""}C++17 templates, visualizers, and curated LeetCode, Codeforces & GeeksforGeeks practice for ${topic.name}.`;

  return {
    title,
    description,
    alternates: { canonical: `/topics/${topic.slug}` },
    openGraph: buildOpenGraph({
      title: `${title} | GrabDSA`,
      description,
      url: `/topics/${topic.slug}`,
      type: "article",
    }),
    twitter: {
      card: "summary_large_image",
      title: `${title} | GrabDSA`,
      description,
    },
  };
}

export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const curriculum = await loadPublicCurriculum();
  const { topics } = curriculum;
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) notFound();

  return (
    <div className="space-y-5 pb-12 sm:space-y-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: toAbsoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Topics", item: toAbsoluteUrl("/topics") },
            {
              "@type": "ListItem",
              position: 3,
              name: topic.name,
              item: toAbsoluteUrl(`/topics/${topic.slug}`),
            },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: `${topic.name} — Patterns, Visualizations & Practice`,
          description: topic.summary,
          url: toAbsoluteUrl(`/topics/${topic.slug}`),
          inLanguage: "en",
          learningResourceType: "Curriculum Module",
          provider: {
            "@type": "Organization",
            "@id": `${toHomeRootUrl()}#organization`,
            name: "GrabDSA",
            url: toHomeRootUrl(),
          },
        }}
      />

      <header className="flex flex-col gap-3.5 border-b border-[var(--border)] pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-6 sm:pb-6">
        <div className="w-full min-w-0 max-w-3xl sm:flex-1">
          <nav aria-label="Breadcrumb" className="mb-2 text-xs text-[var(--text-secondary)] sm:mb-3">
            <Link href="/" className="hover:text-[var(--text)]">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/topics" className="hover:text-[var(--text)]">
              Topics
            </Link>{" "}
            / <span className="text-[var(--text)]">{topic.name}</span>
          </nav>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="mb-1.5 inline-block rounded bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)] sm:mb-2 sm:text-xs">
                {topic.category === "data_structure" ? "Data Structure" : "Algorithmic Paradigm"}
              </div>
              <h1 className="text-2xl text-[var(--text)] sm:text-4xl">{topic.name}</h1>
            </div>
            <div className="surface-panel shrink-0 rounded-[10px] p-2.5 sm:hidden">
              <TopicIllustration slug={topic.slug} category={topic.category} />
            </div>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-base">
            {topic.summary}
          </p>
        </div>

        <div className="surface-panel hidden rounded-[10px] p-4 sm:block">
          <TopicIllustration slug={topic.slug} category={topic.category} />
        </div>
      </header>

      <TopicDetailClient
        topicId={topic.id}
        topicSlug={topic.slug}
        initialCurriculum={curriculum}
      />
    </div>
  );
}
