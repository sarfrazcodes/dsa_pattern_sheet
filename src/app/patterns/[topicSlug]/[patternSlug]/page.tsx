import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, AlertTriangle, CheckCircle2, Clock, Code2, Cpu } from "lucide-react";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { TopicPatternClient } from "@/components/patterns/TopicPatternClient";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateStaticParams() {
  return SEED_TOPIC_PATTERNS.map((tp) => {
    const topic = SEED_TOPICS.find((t) => t.id === tp.topicId);
    return {
      topicSlug: topic?.slug ?? "",
      patternSlug: tp.slug,
    };
  }).filter((p) => p.topicSlug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}): Promise<Metadata> {
  const { topicSlug, patternSlug } = await params;
  const topic = SEED_TOPICS.find((t) => t.slug === topicSlug);
  const tp = topic
    ? SEED_TOPIC_PATTERNS.find((item) => item.topicId === topic.id && item.slug === patternSlug)
    : undefined;
  const pattern = tp ? SEED_PATTERNS.find((p) => p.id === tp.patternId) : undefined;

  if (!topic || !tp || !pattern) return { title: "Pattern Not Found" };

  return {
    title: `${pattern.name} in ${topic.name} — Guide, C++ Template & Practice`,
    description: tp.introduction,
    alternates: { canonical: `/patterns/${topic.slug}/${tp.slug}` },
  };
}

export default async function TopicPatternPage({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}) {
  const { topicSlug, patternSlug } = await params;
  const topic = SEED_TOPICS.find((t) => t.slug === topicSlug);
  const tp = topic
    ? SEED_TOPIC_PATTERNS.find((item) => item.topicId === topic.id && item.slug === patternSlug)
    : undefined;
  const pattern = tp ? SEED_PATTERNS.find((p) => p.id === tp.patternId) : undefined;

  if (!topic || !tp || !pattern) notFound();

  const relatedTopicPatterns = SEED_TOPIC_PATTERNS.filter((item) =>
    tp.relatedPatternIds.includes(item.patternId)
  ).slice(0, 4);

  const otherTopicsWithSamePattern = SEED_TOPIC_PATTERNS.filter(
    (item) => item.patternId === tp.patternId && item.topicId !== tp.topicId
  );

  return (
    <article className="mx-auto max-w-5xl space-y-10 pb-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: `${pattern.name} in ${topic.name}`,
          description: tp.introduction,
          articleSection: topic.name,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "/" },
            { "@type": "ListItem", position: 2, name: "Topics", item: "/topics" },
            { "@type": "ListItem", position: 3, name: topic.name, item: `/topics/${topic.slug}` },
            {
              "@type": "ListItem",
              position: 4,
              name: pattern.name,
              item: `/patterns/${topic.slug}/${tp.slug}`,
            },
          ],
        }}
      />

      {/* Header + Prominent Practice CTA */}
      <header className="border-b border-[#E4E1D9] pb-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#777B73]">
          <Link href="/" className="hover:text-[#292D29]">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/topics" className="hover:text-[#292D29]">
            Topics
          </Link>{" "}
          /{" "}
          <Link href={`/topics/${topic.slug}`} className="hover:text-[#292D29]">
            {topic.name}
          </Link>{" "}
          / <span className="text-[#292D29]">{pattern.name}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="mb-2 inline-block rounded bg-[#EEF3EE] px-2.5 py-0.5 text-xs font-medium text-[#3F5742]">
              {topic.name} · Pattern Guide
            </div>
            <h1 className="text-3xl font-semibold text-[#292D29]">
              {pattern.name} in {topic.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#777B73]">{tp.introduction}</p>
          </div>

          <a
            href="#practice-section"
            className="inline-flex items-center gap-2 rounded-md bg-[#526B55] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#435946]"
          >
            <span>Practice This Pattern</span>
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        {otherTopicsWithSamePattern.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#777B73]">
            <span>This pattern also appears in:</span>
            {otherTopicsWithSamePattern.map((other) => {
              const otherTopic = SEED_TOPICS.find((t) => t.id === other.topicId);
              if (!otherTopic) return null;
              return (
                <Link
                  key={other.id}
                  href={`/patterns/${otherTopic.slug}/${other.slug}`}
                  className="rounded border border-[#E4E1D9] bg-white px-2 py-0.5 text-[#292D29] hover:border-[#526B55] hover:text-[#526B55]"
                >
                  {otherTopic.name}
                </Link>
              );
            })}
          </div>
        ) : null}
      </header>

      {/* Core Concept Sections */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <h2 className="text-lg font-semibold text-[#292D29]">Detailed Explanation</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#292D29]/90">{tp.detailedExplanation}</p>
          <h3 className="mt-4 text-sm font-semibold text-[#292D29]">How It Works</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#777B73]">{tp.howItWorks}</p>
        </section>

        <section className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <h2 className="text-lg font-semibold text-[#292D29]">When to Use & Recognition Clues</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#292D29]/90">{tp.whenToUse}</p>
          <ul className="mt-3 space-y-1.5 text-sm text-[#777B73]">
            {tp.recognitionClues.map((clue) => (
              <li key={clue} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#526B55]" />
                <span>{clue}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-[#777B73]">
              Keywords in Problem Statements
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tp.problemKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-[#E4E1D9] bg-[#F6F5F0] px-2 py-0.5 font-mono text-xs text-[#292D29]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Dry Run & Step-by-Step Algorithm */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <h2 className="text-lg font-semibold text-[#292D29]">Visual Dry Run</h2>
          <pre className="mt-3 overflow-x-auto rounded border border-[#E4E1D9] bg-[#F6F5F0] p-4 font-mono text-xs leading-relaxed text-[#292D29]">
            {tp.visualDryRun}
          </pre>
        </section>

        <section className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <h2 className="text-lg font-semibold text-[#292D29]">Step-by-Step Algorithm</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#292D29]/90">
            {tp.stepByStepAlgorithm.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* C++ Template + Complexity */}
      <section className="rounded-lg border border-[#E4E1D9] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#292D29]">
            <Code2 className="h-4 w-4 text-[#526B55]" />
            <span>C++ Implementation Template</span>
          </h2>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="inline-flex items-center gap-1 rounded bg-[#F6F5F0] px-2.5 py-1 text-[#292D29]">
              <Clock className="h-3.5 w-3.5 text-[#526B55]" />
              <strong>Time:</strong> {tp.timeComplexity}
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-[#F6F5F0] px-2.5 py-1 text-[#292D29]">
              <Cpu className="h-3.5 w-3.5 text-[#B8795B]" />
              <strong>Space:</strong> {tp.spaceComplexity}
            </span>
          </div>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-md border border-[#E4E1D9] bg-[#292D29] p-4 font-mono text-xs leading-relaxed text-[#F6F5F0]">
          <code>{tp.cppTemplate}</code>
        </pre>
      </section>

      {/* Common Mistakes & Related Patterns */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#292D29]">
            <AlertTriangle className="h-4 w-4 text-[#B8795B]" />
            <span>Common Mistakes</span>
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#777B73]">
            {tp.commonMistakes.map((mistake) => (
              <li key={mistake} className="leading-relaxed">
                • {mistake}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <h2 className="text-lg font-semibold text-[#292D29]">Related Patterns</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {relatedTopicPatterns.map((rel) => {
              const relTopic = SEED_TOPICS.find((t) => t.id === rel.topicId);
              const relPattern = SEED_PATTERNS.find((p) => p.id === rel.patternId);
              if (!relTopic || !relPattern) return null;
              return (
                <Link
                  key={rel.id}
                  href={`/patterns/${relTopic.slug}/${rel.slug}`}
                  className="rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-1.5 text-xs font-medium text-[#292D29] hover:border-[#526B55] hover:text-[#526B55]"
                >
                  {relTopic.name} · {relPattern.name}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* Mode B Interactive Practice Section */}
      <TopicPatternClient
        topicPatternId={tp.id}
        patternName={pattern.name}
        topicName={topic.name}
      />
    </article>
  );
}
