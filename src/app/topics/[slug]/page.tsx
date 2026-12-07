import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SEED_TOPICS } from "@/lib/seed/curriculum";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { TopicDetailClient } from "@/components/topics/TopicDetailClient";
import { TopicIllustration } from "@/components/topics/TopicIllustration";
import { JsonLd } from "@/components/seo/JsonLd";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return SEED_TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { topics } = await loadPublicCurriculum();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return { title: "Topic Not Found" };

  return {
    title: `${topic.name} — Patterns & Curated Practice`,
    description: `${topic.summary} Explore ${topic.name} problem-solving patterns, templates, and curated LeetCode & Codeforces questions.`,
    alternates: { canonical: `/topics/${topic.slug}` },
  };
}

export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { topics } = await loadPublicCurriculum();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) notFound();

  return (
    <div className="space-y-8 pb-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "/" },
            { "@type": "ListItem", position: 2, name: "Topics", item: "/topics" },
            { "@type": "ListItem", position: 3, name: topic.name, item: `/topics/${topic.slug}` },
          ],
        }}
      />

      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--border)] pb-6">
        <div className="max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[var(--text-secondary)]">
            <Link href="/" className="hover:text-[var(--text)]">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/topics" className="hover:text-[var(--text)]">
              Topics
            </Link>{" "}
            / <span className="text-[var(--text)]">{topic.name}</span>
          </nav>
          <div className="mb-2 inline-block rounded bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
            {topic.category === "data_structure" ? "Data Structure" : "Algorithmic Paradigm"}
          </div>
          <h1 className="text-4xl text-[var(--text)]">{topic.name}</h1>
          <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">
            {topic.summary}
          </p>
        </div>

        <div className="surface-panel rounded-[10px] p-4">
          <TopicIllustration slug={topic.slug} category={topic.category} />
        </div>
      </header>

      <TopicDetailClient topicId={topic.id} topicSlug={topic.slug} />
    </div>
  );
}
