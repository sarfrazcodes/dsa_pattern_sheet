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
    <article className="space-y-12 pb-16">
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

      {/* Breadcrumb & Header */}
      <header className="border-b border-[#E3E1D8] pb-8">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#68716A]">
          <Link href="/" className="hover:text-[#202922]">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/topics" className="hover:text-[#202922]">
            Topics
          </Link>{" "}
          /{" "}
          <Link href={`/topics/${topic.slug}`} className="hover:text-[#202922]">
            {topic.name}
          </Link>{" "}
          / <span className="text-[#202922]">{pattern.name}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-[68ch]">
            <div className="mb-2 inline-block rounded bg-[#EDF1EC] px-2.5 py-0.5 text-xs font-medium text-[#263F34]">
              {topic.name} · Pattern Tutorial
            </div>
            <h1 className="text-4xl text-[#202922] sm:text-5xl">
              {pattern.name} in {topic.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#68716A] sm:text-lg">
              {tp.introduction}
            </p>
          </div>

          <a
            href="#practice-section"
            className="inline-flex items-center gap-2 rounded-[8px] bg-[#263F34] px-5 py-3 text-sm font-medium text-[#F4F3EE] transition-colors hover:bg-[#456454]"
          >
            <span>Practice This Pattern</span>
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        {otherTopicsWithSamePattern.length > 0 ? (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#68716A]">
            <span>Also applied in:</span>
            {otherTopicsWithSamePattern.map((other) => {
              const otherTopic = SEED_TOPICS.find((t) => t.id === other.topicId);
              if (!otherTopic) return null;
              return (
                <Link
                  key={other.id}
                  href={`/patterns/${otherTopic.slug}/${other.slug}`}
                  className="rounded border border-[#E3E1D8] bg-white px-2.5 py-0.5 text-[#202922] hover:border-[#456454] hover:text-[#263F34]"
                >
                  {otherTopic.name}
                </Link>
              );
            })}
          </div>
        ) : null}
      </header>

      {/* Why it matters & Recognition clues */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-7 lg:col-span-6">
          <h2 className="text-2xl text-[#202922]">Why This Pattern Matters</h2>
          <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-[#202922]/90">
            {tp.detailedExplanation}
          </p>
          <h3 className="mt-6 font-mono text-xs font-semibold text-[#456454]">How It Works</h3>
          <p className="mt-2 max-w-[65ch] text-[15px] leading-relaxed text-[#68716A]">
            {tp.howItWorks}
          </p>
        </section>

        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-7 lg:col-span-6">
          <h2 className="text-2xl text-[#202922]">Recognition Clues</h2>
          <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-[#202922]/90">
            {tp.whenToUse}
          </p>
          <ul className="mt-4 space-y-2.5 text-[15px] text-[#68716A]">
            {tp.recognitionClues.map((clue) => (
              <li key={clue} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#456454]" />
                <span>{clue}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-[#E3E1D8] pt-4">
            <div className="mb-2 text-xs font-semibold text-[#68716A]">
              Keywords in Problem Statements
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tp.problemKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-[#E3E1D8] bg-[#F4F3EE] px-2.5 py-0.5 font-mono text-xs text-[#202922]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Visualisation */}
      <PatternVisualizer patternId={tp.patternId} />

      {/* Dry Run & Algorithm Steps */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-7 lg:col-span-6">
          <h2 className="text-2xl text-[#202922]">Step-by-Step Dry Run</h2>
          <pre className="mt-4 overflow-x-auto rounded-[8px] border border-[#E3E1D8] bg-[#F4F3EE] p-4 font-mono text-xs leading-relaxed text-[#202922]">
            {tp.visualDryRun}
          </pre>
        </section>

        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-7 lg:col-span-6">
          <h2 className="text-2xl text-[#202922]">Algorithm Steps</h2>
          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[15px] text-[#202922]/90">
            {tp.stepByStepAlgorithm.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* C++ Template & Complexity Analysis */}
      <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-2xl text-[#202922]">
            <Code2 className="h-5 w-5 text-[#456454]" />
            <span>C++ Implementation</span>
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#EDF1EC] px-3 py-1.5 font-mono text-[#263F34]">
              <Clock className="h-3.5 w-3.5" />
              <span>Time: {tp.timeComplexity}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#F7EDE6] px-3 py-1.5 font-mono text-[#925634]">
              <Cpu className="h-3.5 w-3.5" />
              <span>Space: {tp.spaceComplexity}</span>
            </span>
          </div>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-[8px] bg-[#181E1A] p-5 font-mono text-[13px] leading-relaxed text-[#F4F3EE]">
          <code>{tp.cppTemplate}</code>
        </pre>
      </section>

      {/* Common Mistakes & Related Patterns */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-7 lg:col-span-6">
          <h2 className="flex items-center gap-2 text-2xl text-[#202922]">
            <AlertTriangle className="h-5 w-5 text-[#B77B57]" />
            <span>Common Mistakes</span>
          </h2>
          <ul className="mt-4 space-y-2.5 text-[15px] text-[#68716A]">
            {tp.commonMistakes.map((mistake) => (
              <li key={mistake} className="leading-relaxed">
                • {mistake}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-7 lg:col-span-6">
          <h2 className="text-2xl text-[#202922]">Related Patterns</h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {relatedTopicPatterns.map((rel) => {
              const relTopic = SEED_TOPICS.find((t) => t.id === rel.topicId);
              const relPattern = SEED_PATTERNS.find((p) => p.id === rel.patternId);
              if (!relTopic || !relPattern) return null;
              return (
                <Link
                  key={rel.id}
                  href={`/patterns/${relTopic.slug}/${rel.slug}`}
                  className="rounded-[6px] border border-[#E3E1D8] bg-[#F4F3EE] px-3.5 py-2 text-xs font-medium text-[#202922] hover:border-[#456454] hover:text-[#263F34]"
                >
                  {relTopic.name} · {relPattern.name}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* Practice Questions */}
      <TopicPatternClient
        topicPatternId={tp.id}
        patternName={pattern.name}
        topicName={topic.name}
      />
    </article>
  );
}
