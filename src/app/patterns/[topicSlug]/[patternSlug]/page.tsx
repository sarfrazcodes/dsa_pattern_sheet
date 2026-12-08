import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowDown, CheckCircle2, Clock, Code2, Cpu } from "lucide-react";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { EXTENDED_PATTERN_GUIDES } from "@/lib/curriculum/queuePatternGuides";
import { LINKED_LIST_PATTERN_GUIDES } from "@/lib/curriculum/linkedListPatternGuides";
import { STRING_PATTERN_GUIDES } from "@/lib/curriculum/stringPatternGuides";
import { TREE_PATTERN_GUIDES } from "@/lib/curriculum/treePatternGuides";
import { GRAPH_PATTERN_GUIDES } from "@/lib/curriculum/graphPatternGuides";
import { DP_PATTERN_GUIDES } from "@/lib/curriculum/dpPatternGuides";
import { ALGO_ADVANCED_GUIDES } from "@/lib/curriculum/algoAdvancedGuides";
import { SHORTEST_PATH_COMPARISON } from "@/lib/curriculum/graphFundamentals";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { toAbsoluteUrl } from "@/lib/seo/config";
import { TopicPatternClient } from "@/components/patterns/TopicPatternClient";
import { PatternVisualizer } from "@/components/patterns/PatternVisualizer";
import { LinkedListVisualizer } from "@/components/patterns/LinkedListVisualizer";
import { StringVisualizer } from "@/components/patterns/StringVisualizer";
import { TreeVisualizer } from "@/components/patterns/TreeVisualizer";
import { GraphVisualizer } from "@/components/patterns/GraphVisualizer";
import { DpVisualizer } from "@/components/patterns/DpVisualizer";
import { AlgoAdvancedVisualizer } from "@/components/patterns/AlgoAdvancedVisualizer";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 3600;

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
  const { topics, patterns, topicPatterns } = await loadPublicCurriculum();
  const topic = topics.find((t) => t.slug === topicSlug);
  const tp = topic
    ? topicPatterns.find((item) => item.topicId === topic.id && item.slug === patternSlug)
    : undefined;
  const pattern = tp ? patterns.find((p) => p.id === tp.patternId) : undefined;

  if (!topic || !tp || !pattern) return { title: "Pattern Not Found" };

  const title = `${pattern.name} in ${topic.name}: Pattern Guide & C++`;
  const canonicalPath = `/patterns/${topic.slug}/${tp.slug}`;

  return {
    title,
    description: tp.introduction,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: `${title} | GrabDSA`,
      description: tp.introduction,
      url: canonicalPath,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | GrabDSA`,
      description: tp.introduction,
    },
  };
}

export default async function TopicPatternPage({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}) {
  const { topicSlug, patternSlug } = await params;
  const { topics, patterns, topicPatterns } = await loadPublicCurriculum();
  const topic = topics.find((t) => t.slug === topicSlug);
  const tp = topic
    ? topicPatterns.find((item) => item.topicId === topic.id && item.slug === patternSlug)
    : undefined;
  const pattern = tp ? patterns.find((p) => p.id === tp.patternId) : undefined;

  if (!topic || !tp || !pattern) notFound();

  const relatedTopicPatterns = topicPatterns
    .filter((item) => tp.relatedPatternIds.includes(item.patternId) && item.id !== tp.id)
    .slice(0, 4);

  const otherTopicsWithSamePattern = topicPatterns.filter(
    (item) => item.patternId === tp.patternId && item.topicId !== tp.topicId
  );

  const extendedGuide =
    EXTENDED_PATTERN_GUIDES[tp.slug] ??
    LINKED_LIST_PATTERN_GUIDES[tp.slug] ??
    STRING_PATTERN_GUIDES[tp.slug] ??
    TREE_PATTERN_GUIDES[tp.slug] ??
    GRAPH_PATTERN_GUIDES[tp.slug] ??
    DP_PATTERN_GUIDES[tp.slug] ??
    ALGO_ADVANCED_GUIDES[tp.slug];

  return (
    <article className="space-y-12 pb-16">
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
          url: toAbsoluteUrl(`/patterns/${topic.slug}/${tp.slug}`),
          mainEntityOfPage: toAbsoluteUrl(`/patterns/${topic.slug}/${tp.slug}`),
          publisher: {
            "@type": "Organization",
            name: "GrabDSA",
            url: toAbsoluteUrl("/"),
            logo: {
              "@type": "ImageObject",
              url: toAbsoluteUrl("/icon"),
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
              item: toAbsoluteUrl(`/patterns/${topic.slug}/${tp.slug}`),
            },
          ],
        }}
      />

      <header className="border-b border-[var(--border)] pb-8">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[var(--text-secondary)]">
          <Link href="/" className="hover:text-[var(--text)]">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/topics" className="hover:text-[var(--text)]">
            Topics
          </Link>{" "}
          /{" "}
          <Link href={`/topics/${topic.slug}`} className="hover:text-[var(--text)]">
            {topic.name}
          </Link>{" "}
          / <span className="text-[var(--text)]">{pattern.name}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-[68ch]">
            <div className="mb-2 inline-block rounded bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
              {topic.name} · Pattern Tutorial
            </div>
            <h1 className="text-4xl text-[var(--text)] sm:text-5xl">
              {pattern.name} in {topic.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {tp.introduction}
            </p>
          </div>

          <a href="#practice-section" className="btn-3d btn-3d-primary px-5 py-3 text-sm">
            <span>Practice This Pattern</span>
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        {otherTopicsWithSamePattern.length > 0 ? (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span>Also applied in:</span>
            {otherTopicsWithSamePattern.map((other) => {
              const otherTopic = topics.find((t) => t.id === other.topicId);
              if (!otherTopic) return null;
              return (
                <Link
                  key={other.id}
                  href={`/patterns/${otherTopic.slug}/${other.slug}`}
                  className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {otherTopic.name}
                </Link>
              );
            })}
          </div>
        ) : null}
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
          <h2 className="text-2xl text-[var(--text)]">Why This Pattern Matters</h2>
          <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-[var(--text)]/90">
            {tp.detailedExplanation}
          </p>
          <h3 className="mt-6 font-mono text-xs font-semibold text-[var(--accent)]">
            How It Works
          </h3>
          <p className="mt-2 max-w-[65ch] text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {tp.howItWorks}
          </p>
        </section>

        <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
          <h2 className="text-2xl text-[var(--text)]">Recognition Clues</h2>
          <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-[var(--text)]/90">
            {tp.whenToUse}
          </p>
          <ul className="mt-4 space-y-2.5 text-[15px] text-[var(--text-secondary)]">
            {tp.recognitionClues.map((clue) => (
              <li key={clue} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>{clue}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-[var(--border)] pt-4">
            <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              Keywords in Problem Statements
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tp.problemKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-xs text-[var(--text)]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {topic.slug === "linked-lists" ? (
        <LinkedListVisualizer patternSlug={tp.slug} />
      ) : topic.slug === "strings" ? (
        <StringVisualizer patternSlug={tp.slug} />
      ) : topic.slug === "trees" ? (
        <TreeVisualizer patternSlug={tp.slug} />
      ) : topic.slug === "graphs" ? (
        <GraphVisualizer patternSlug={tp.slug} />
      ) : topic.slug === "dynamic-programming" ? (
        <DpVisualizer patternSlug={tp.slug} />
      ) : ALGO_ADVANCED_GUIDES[tp.slug] ? (
        <AlgoAdvancedVisualizer patternSlug={tp.slug} />
      ) : (
        <PatternVisualizer patternId={tp.patternId} patternSlug={tp.slug} />
      )}

      {tp.slug === "graph-weighted-shortest-paths" ? (
        <section className="surface-panel rounded-[10px] p-7">
          <h2 className="text-2xl text-[var(--text)]">Shortest-Path Algorithm Selection Table</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase text-[var(--text-secondary)]">
                  <th className="py-2.5 pr-4">Algorithm</th>
                  <th className="py-2.5 pr-4">Appropriate Use</th>
                  <th className="py-2.5">Complexity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {SHORTEST_PATH_COMPARISON.map((row) => (
                  <tr key={row.algorithm}>
                    <td className="py-2.5 pr-4 font-semibold text-[var(--text)]">{row.algorithm}</td>
                    <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{row.useCase}</td>
                    <td className="py-2.5 font-mono text-xs text-[var(--accent)]">{row.complexity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
          <h2 className="text-2xl text-[var(--text)]">Step-by-Step Dry Run</h2>
          <pre className="mt-4 overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-4 font-mono text-xs leading-relaxed text-[var(--text)]">
            {tp.visualDryRun}
          </pre>
        </section>

        <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
          <h2 className="text-2xl text-[var(--text)]">Algorithm Steps</h2>
          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[15px] text-[var(--text)]/90">
            {tp.stepByStepAlgorithm.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="surface-panel rounded-[10px] p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-2xl text-[var(--text)]">
            <Code2 className="h-5 w-5 text-[var(--accent)]" />
            <span>C++ Implementation</span>
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--accent-soft)] px-3 py-1.5 font-mono text-[var(--accent)]">
              <Clock className="h-3.5 w-3.5" />
              <span>Time: {tp.timeComplexity}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--accent-secondary-soft)] px-3 py-1.5 font-mono text-[var(--accent-secondary)]">
              <Cpu className="h-3.5 w-3.5" />
              <span>Space: {tp.spaceComplexity}</span>
            </span>
          </div>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--code-bg)] p-5 font-mono text-[13px] leading-relaxed text-[var(--code-fg)]">
          <code>{tp.cppTemplate}</code>
        </pre>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
          <h2 className="flex items-center gap-2 text-2xl text-[var(--text)]">
            <AlertTriangle className="h-5 w-5 text-[var(--accent-secondary)]" />
            <span>Common Mistakes</span>
          </h2>
          <ul className="mt-4 space-y-2.5 text-[15px] text-[var(--text-secondary)]">
            {tp.commonMistakes.map((mistake) => (
              <li key={mistake} className="leading-relaxed">
                • {mistake}
              </li>
            ))}
          </ul>
        </section>

        <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
          <h2 className="text-2xl text-[var(--text)]">Related Patterns</h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {relatedTopicPatterns.map((rel) => {
              const relTopic = topics.find((t) => t.id === rel.topicId);
              const relPattern = patterns.find((p) => p.id === rel.patternId);
              if (!relTopic || !relPattern) return null;
              return (
                <Link
                  key={rel.id}
                  href={`/patterns/${relTopic.slug}/${rel.slug}`}
                  className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {relTopic.name} · {relPattern.name}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {extendedGuide ? (
        <div className="space-y-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
              <h2 className="text-2xl text-[var(--text)]">Mental Model &amp; Correctness</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--text)]/90">
                {extendedGuide.mentalModel}
              </p>
              <h3 className="mt-5 font-mono text-xs font-semibold text-[var(--accent)]">
                Why It Is Correct
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                {extendedGuide.correctnessReasoning}
              </p>
            </section>

            <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
              <h2 className="text-2xl text-[var(--text)]">When Not to Use &amp; Edge Cases</h2>
              <ul className="mt-3 space-y-2 text-[14px] text-[var(--text-secondary)]">
                {extendedGuide.whenNotToUse.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
              <h3 className="mt-5 font-mono text-xs font-semibold text-[var(--accent-secondary)]">
                Critical Edge Cases
              </h3>
              <ul className="mt-2 space-y-1.5 text-[14px] text-[var(--text-secondary)]">
                {extendedGuide.edgeCases.map((ec) => (
                  <li key={ec}>• {ec}</li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
              <h2 className="text-2xl text-[var(--text)]">Key Variations &amp; Required C++ STL</h2>
              <div className="mt-4 space-y-3">
                {extendedGuide.variations.map((v) => (
                  <div
                    key={v.name}
                    className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/50 p-3.5"
                  >
                    <div className="text-sm font-semibold text-[var(--text)]">{v.name}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {v.summary}
                    </p>
                  </div>
                ))}
              </div>
              <h3 className="mt-5 font-mono text-xs font-semibold text-[var(--accent)]">
                Required C++ STL
              </h3>
              <ul className="mt-2 space-y-1.5 font-mono text-xs text-[var(--text)]">
                {extendedGuide.requiredStl.map((stl) => (
                  <li key={stl}>• {stl}</li>
                ))}
              </ul>
            </section>

            <section className="surface-panel rounded-[10px] p-7 lg:col-span-6">
              <h2 className="text-2xl text-[var(--text)]">
                Interview Applications &amp; Practice Roadmap
              </h2>
              <ul className="mt-3 space-y-1.5 text-[14px] text-[var(--text-secondary)]">
                {extendedGuide.interviewApplications.map((app) => (
                  <li key={app}>• {app}</li>
                ))}
              </ul>
              <h3 className="mt-5 font-mono text-xs font-semibold text-[var(--accent)]">
                Pattern Combinations &amp; Advanced Variants
              </h3>
              <ul className="mt-2 space-y-1.5 text-[14px] text-[var(--text-secondary)]">
                {extendedGuide.patternCombinations.map((combo) => (
                  <li key={combo}>• {combo}</li>
                ))}
                {extendedGuide.advancedVariations.map((adv) => (
                  <li key={adv}>• {adv}</li>
                ))}
              </ul>
              <h3 className="mt-5 font-mono text-xs font-semibold text-[var(--accent-secondary)]">
                Practice Roadmap
              </h3>
              <ol className="mt-2 space-y-1.5 text-[14px] text-[var(--text)]/90">
                {extendedGuide.practiceRoadmap.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      ) : null}

      <TopicPatternClient
        topicPatternId={tp.id}
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        patternName={pattern.name}
        topicName={topic.name}
      />
    </article>
  );
}
