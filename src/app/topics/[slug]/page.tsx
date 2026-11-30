import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SEED_TOPICS } from "@/lib/seed/curriculum";
import { TopicDetailClient } from "@/components/topics/TopicDetailClient";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateStaticParams() {
  return SEED_TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = SEED_TOPICS.find((t) => t.slug === slug);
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
  const topic = SEED_TOPICS.find((t) => t.slug === slug);
  if (!topic) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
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

      <header className="border-b border-[#E4E1D9] pb-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#777B73]">
          <Link href="/" className="hover:text-[#292D29]">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/topics" className="hover:text-[#292D29]">
            Topics
          </Link>{" "}
          / <span className="text-[#292D29]">{topic.name}</span>
        </nav>
        <div className="mb-2 inline-block rounded bg-[#EFECE4] px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-[#526B55]">
          {topic.category === "data_structure" ? "Data Structure" : "Algorithmic Paradigm"}
        </div>
        <h1 className="text-3xl font-semibold text-[#292D29]">{topic.name}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#777B73]">{topic.summary}</p>
      </header>

      <TopicDetailClient topicId={topic.id} topicSlug={topic.slug} />
    </div>
  );
}
