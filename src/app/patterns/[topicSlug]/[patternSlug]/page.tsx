import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Code2,
  Play,
  Table2,
  Target,
} from "lucide-react";
import {
  generatePatternHubStaticParams,
  resolvePatternHubData,
} from "@/lib/curriculum/patternHub";
import { buildOpenGraph, toAbsoluteUrl, toHomeRootUrl } from "@/lib/seo/config";
import { PatternHubNav } from "@/components/patterns/PatternHubNav";
import { PatternOverviewPracticeCard } from "@/components/patterns/PatternOverviewPracticeCard";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 3600;

export async function generateStaticParams() {
  return generatePatternHubStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}): Promise<Metadata> {
  const { topicSlug, patternSlug } = await params;
  const data = await resolvePatternHubData(topicSlug, patternSlug);
  if (!data) return { title: "Pattern Not Found" };

  const title = `${data.pattern.name} in ${data.topic.name}: Pattern Guide & C++`;
  const canonicalPath = `/patterns/${data.topic.slug}/${data.tp.slug}`;

  return {
    title,
    description: data.tp.introduction,
    alternates: { canonical: canonicalPath },
    openGraph: buildOpenGraph({
      title: `${title} | GrabDSA`,
      description: data.tp.introduction,
      url: canonicalPath,
      type: "article",
    }),
    twitter: {
      card: "summary_large_image",
      title: `${title} | GrabDSA`,
      description: data.tp.introduction,
    },
  };
}

export default async function TopicPatternPage({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}) {
  const { topicSlug, patternSlug } = await params;
  const data = await resolvePatternHubData(topicSlug, patternSlug);
  if (!data) notFound();

  const {
    topic,
    tp,
    pattern,
    topics,
    otherTopicsWithSamePattern,
    deepContent,
    totalQuestions,
    difficultyCounts,
  } = data;

  const baseHref = `/patterns/${topic.slug}/${tp.slug}`;
  const shortSummary = deepContent ? deepContent.oneSentenceDefinition : tp.introduction;
  const variationCount = deepContent ? deepContent.variations.length : 1;
  const dryRunCount = deepContent ? deepContent.dryRuns.length : 1;

  const learningCards = [
    {
      href: `${baseHref}/learn`,
      title: "Learn the Concept",
      description: "Definition, intuition, recognition clues, complexity & related patterns.",
      meta: `${tp.recognitionClues.length} clues`,
      Icon: BookOpen,
    },
    {
      href: `${baseHref}/templates`,
      title: "C++ Templates",
      description: "Production-ready C++17 templates with invariants and copy buttons.",
      meta: `${variationCount} ${variationCount === 1 ? "template" : "templates"}`,
      Icon: Code2,
    },
    {
      href: `${baseHref}/visualizer`,
      title: "Interactive Visualiser",
      description: "Step through pointers, states, and algorithm invariants interactively.",
      meta: "Interactive",
      Icon: Play,
    },
    {
      href: `${baseHref}/dry-runs`,
      title: "Worked Dry Runs",
      description: "Step-by-step state tables and worked input-output traces.",
      meta: `${dryRunCount} ${dryRunCount === 1 ? "example" : "examples"}`,
      Icon: Table2,
    },
    {
      href: `${baseHref}/mistakes`,
      title: "Mistakes & Pitfalls",
      description: "When not to use this pattern, edge cases, and wrong vs fixed C++.",
      meta: `${deepContent ? deepContent.commonMistakes.length : tp.commonMistakes.length} pitfalls`,
      Icon: AlertTriangle,
    },
    {
      href: `${baseHref}/progress`,
      title: "My Progress",
      description: "Your solved count, revision items, recognition stats, and personal notes.",
      meta: "Personal",
      Icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-6 pb-12 sm:space-y-8 sm:pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": ["Article", "LearningResource"],
          headline: `${pattern.name} in ${topic.name}`,
          name: `${pattern.name} in ${topic.name}`,
          description: tp.introduction,
          articleSection: topic.name,
          learningResourceType: "Algorithm Tutorial",
          inLanguage: "en",
          url: toAbsoluteUrl(baseHref),
          mainEntityOfPage: toAbsoluteUrl(baseHref),
          publisher: {
            "@type": "Organization",
            "@id": `${toHomeRootUrl()}#organization`,
            name: "GrabDSA",
            url: toHomeRootUrl(),
            logo: {
              "@type": "ImageObject",
              url: toAbsoluteUrl("/apple-icon"),
            },
          },
          image: toAbsoluteUrl("/opengraph-image"),
        }}
      />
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
            {
              "@type": "ListItem",
              position: 4,
              name: pattern.name,
              item: toAbsoluteUrl(baseHref),
            },
          ],
        }}
      />

      {/* A. Pattern Header & Hub Navigation */}
      <PatternHubNav
        topicSlug={topic.slug}
        topicName={topic.name}
        patternSlug={tp.slug}
        patternName={pattern.name}
        activeSection="overview"
      />

      <section className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="max-w-[68ch] space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
              {topic.name}
            </span>
            <span className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
              Time: {tp.timeComplexity} · Space: {tp.spaceComplexity}
            </span>
            {!deepContent ? (
              <span className="inline-block rounded border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
                Expanded guide coming soon
              </span>
            ) : null}
          </div>

          <h1 className="text-2xl leading-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
            {pattern.name}
          </h1>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {shortSummary}
          </p>

          {otherTopicsWithSamePattern.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[var(--text-secondary)]">
              <span>Also applied in:</span>
              {otherTopicsWithSamePattern.map((other) => {
                const otherTopic = topics.find((t) => t.id === other.topicId);
                if (!otherTopic) return null;
                return (
                  <Link
                    key={other.id}
                    href={`/patterns/${otherTopic.slug}/${other.slug}`}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {otherTopic.name}
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>

        <Link
          href={`${baseHref}/practice`}
          className="btn-3d btn-3d-primary min-h-[44px] w-full shrink-0 justify-center px-5 py-2.5 text-sm sm:w-auto sm:py-3"
        >
          <Target className="h-4 w-4" />
          <span>Practice Questions</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* B. Prominent Practice Questions Panel */}
      <PatternOverviewPracticeCard
        topicPatternId={tp.id}
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        patternName={pattern.name}
        initialTotal={totalQuestions}
        initialDifficultyCounts={difficultyCounts}
      />

      {/* C. Learning Navigation Cards */}
      <section aria-label="Learning sections" className="space-y-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Explore {pattern.name}</h2>
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            6 focused modules
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {learningCards.map((card) => {
            const Icon = card.Icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="card-interactive group flex flex-col justify-between rounded-[10px] p-4 sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
                      {card.meta}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg text-[var(--text)] group-hover:text-[var(--accent)]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    {card.description}
                  </p>
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  <span>Open {card.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
