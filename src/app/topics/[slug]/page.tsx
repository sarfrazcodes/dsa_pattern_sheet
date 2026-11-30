import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SEED_TOPICS } from "@/lib/seed/curriculum";
import { TopicDetailClient } from "@/components/topics/TopicDetailClient";
import { TopicIllustration } from "@/components/topics/TopicIllustration";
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

      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E3E1D8] pb-6">
        <div className="max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#68716A]">
            <Link href="/" className="hover:text-[#202922]">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/topics" className="hover:text-[#202922]">
              Topics
            </Link>{" "}
            / <span className="text-[#202922]">{topic.name}</span>
          </nav>
          <div className="mb-2 inline-block rounded bg-[#EDF1EC] px-2.5 py-0.5 text-xs font-medium text-[#263F34]">
            {topic.category === "data_structure" ? "Data Structure" : "Algorithmic Paradigm"}
          </div>
          <h1 className="text-4xl text-[#202922]">{topic.name}</h1>
          <p className="mt-2 text-base leading-relaxed text-[#68716A]">{topic.summary}</p>
        </div>

        <div className="rounded-[10px] border border-[#E3E1D8] bg-white p-4">
          <TopicIllustration slug={topic.slug} category={topic.category} />
        </div>
      </header>

      <TopicDetailClient topicId={topic.id} topicSlug={topic.slug} />
    </div>
  );
}
