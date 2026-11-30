import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowDown, CheckCircle2, Clock, Code2, Cpu } from "lucide-react";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { TopicPatternClient } from "@/components/patterns/TopicPatternClient";
import { PatternVisualizer } from "@/components/patterns/PatternVisualizer";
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

      {/* 1. Breadcrumb & 2-3. Pattern Name & Short Explanation */}
      <header className="border-b border-[#DEDCD4] pb-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#5E6875]">
          <Link href="/" className="hover:text-[#141B27]">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/topics" className="hover:text-[#141B27]">
            Topics
          </Link>{" "}
          /{" "}
          <Link href={`/topics/${topic.slug}`} className="hover:text-[#141B27]">
            {topic.name}
          </Link>{" "}
          / <span className="text-[#141B27]">{pattern.name}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="mb-2 inline-block rounded bg-[#EEF2EC] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#3B5238]">
              {topic.name} · Pattern Guide
            </div>
            <h1 className="text-3xl font-semibold text-[#141B27] sm:text-4xl">
              {pattern.name} in {topic.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#5E6875]">{tp.introduction}</p>
          </div>

          <a
            href="#practice-section"
            className="inline-flex items-center gap-2 rounded-[6px] bg-[#141B27] px-4 py-2.5 text-sm font-medium text-[#F2EFE7] transition-colors hover:bg-[#222D3B]"
          >
            <span>Practice This Pattern</span>
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        {otherTopicsWithSamePattern.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#5E6875]">
            <span>Also applied in:</span>
            {otherTopicsWithSamePattern.map((other) => {
              const otherTopic = SEED_TOPICS.find((t) => t.id === other.topicId);
              if (!otherTopic) return null;
              return (
                <Link
                  key={other.id}
                  href={`/patterns/${otherTopic.slug}/${other.slug}`}
                  className="rounded border border-[#DEDCD4] bg-white px-2.5 py-0.5 text-[#141B27] hover:border-[#54718B] hover:text-[#54718B]"
                >
                  {otherTopic.name}
                </Link>
              );
            })}
          </div>
        ) : null}
      </header>

      {/* 4. Why it matters & 5. Recognition clues */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#141B27]">Why This Pattern Matters</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#141B27]/90">{tp.detailedExplanation}</p>
          <h3 className="mt-5 font-mono text-xs uppercase tracking-wider text-[#54718B]">
            How It Works
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5E6875]">{tp.howItWorks}</p>
        </section>

        <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#141B27]">Recognition Clues</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#141B27]/90">{tp.whenToUse}</p>
          <ul className="mt-3 space-y-2 text-sm text-[#5E6875]">
            {tp.recognitionClues.map((clue) => (
              <li key={clue} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A5F47]" />
                <span>{clue}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-[#DEDCD4] pt-3">
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">
              Problem Statement Keywords
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tp.problemKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-[#DEDCD4] bg-[#F2EFE7] px-2 py-0.5 font-mono text-xs text-[#141B27]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 8. Interactive Visual Explanation */}
      <PatternVisualizer patternId={tp.patternId} />

      {/* 7. Step-by-Step Dry Run & Algorithm */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#141B27]">Step-by-Step Dry Run</h2>
          <pre className="mt-3 overflow-x-auto rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] p-4 font-mono text-xs leading-relaxed text-[#141B27]">
            {tp.visualDryRun}
          </pre>
        </section>

        <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#141B27]">Algorithm Steps</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#141B27]/90">
            {tp.stepByStepAlgorithm.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 9. C++ Implementation & 10. Complexity Analysis */}
      <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#141B27]">
            <Code2 className="h-4 w-4 text-[#54718B]" />
            <span>C++ Implementation Template</span>
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded bg-[#F2EFE7] px-2.5 py-1 font-mono text-[#141B27]">
              <Clock className="h-3.5 w-3.5 text-[#54718B]" />
              <span>Time: {tp.timeComplexity}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-[#F2EFE7] px-2.5 py-1 font-mono text-[#141B27]">
              <Cpu className="h-3.5 w-3.5 text-[#B8795B]" />
              <span>Space: {tp.spaceComplexity}</span>
            </span>
          </div>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-[6px] bg-[#141B27] p-4 font-mono text-xs leading-relaxed text-[#F2EFE7]">
          <code>{tp.cppTemplate}</code>
        </pre>
      </section>

      {/* 11. Common Mistakes & Related Patterns */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#141B27]">
            <AlertTriangle className="h-4 w-4 text-[#B8795B]" />
            <span>Common Mistakes</span>
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#5E6875]">
            {tp.commonMistakes.map((mistake) => (
              <li key={mistake} className="leading-relaxed">
                • {mistake}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#141B27]">Related Patterns</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {relatedTopicPatterns.map((rel) => {
              const relTopic = SEED_TOPICS.find((t) => t.id === rel.topicId);
              const relPattern = SEED_PATTERNS.find((p) => p.id === rel.patternId);
              if (!relTopic || !relPattern) return null;
              return (
                <Link
                  key={rel.id}
                  href={`/patterns/${relTopic.slug}/${rel.slug}`}
                  className="rounded border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-1.5 text-xs font-medium text-[#141B27] hover:border-[#54718B] hover:text-[#54718B]"
                >
                  {relTopic.name} · {relPattern.name}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* 12. Mode B Practice Questions */}
      <TopicPatternClient
        topicPatternId={tp.id}
        patternName={pattern.name}
        topicName={topic.name}
      />
    </article>
  );
}
