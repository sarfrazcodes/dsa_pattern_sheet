import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowDown, ArrowRight, CheckCircle2, Clock, Code2, Cpu, ShieldAlert } from "lucide-react";
import { SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { DEEP_PATTERN_CONTENT } from "@/lib/curriculum/deepPatternContent";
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
import { CopyCodeButton } from "@/components/ui/CopyCodeButton";
import { ExpandableText } from "@/components/ui/ExpandableText";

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

  const deepContent = DEEP_PATTERN_CONTENT[tp.slug] ?? null;
  const extendedGuide =
    EXTENDED_PATTERN_GUIDES[tp.slug] ??
    LINKED_LIST_PATTERN_GUIDES[tp.slug] ??
    STRING_PATTERN_GUIDES[tp.slug] ??
    TREE_PATTERN_GUIDES[tp.slug] ??
    GRAPH_PATTERN_GUIDES[tp.slug] ??
    DP_PATTERN_GUIDES[tp.slug] ??
    ALGO_ADVANCED_GUIDES[tp.slug];

  return (
    <article className="space-y-6 pb-12 sm:space-y-12 sm:pb-16">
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

      <header className="border-b border-[var(--border)] pb-5 sm:pb-8">
        <nav aria-label="Breadcrumb" className="mb-2.5 text-xs text-[var(--text-secondary)] sm:mb-3">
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

        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-6">
          <div className="max-w-[68ch]">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 sm:mb-2">
              <span className="inline-block rounded bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
                {topic.name}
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
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-4 sm:text-lg">
              {deepContent ? deepContent.oneSentenceDefinition : tp.introduction}
            </p>
          </div>

          <a
            href="#practice-section"
            className="btn-3d btn-3d-primary min-h-[44px] w-full justify-center px-5 py-2.5 text-sm sm:w-auto sm:py-3"
          >
            <span>Practice This Pattern</span>
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        {otherTopicsWithSamePattern.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)] sm:mt-5">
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
      </header>

      {/* Mobile Section Jump Bar */}
      <nav
        aria-label="Pattern sections"
        className="no-scrollbar sticky top-[56px] z-20 -mx-4 flex items-center gap-2 overflow-x-auto border-b border-[var(--border)] bg-[var(--bg)]/95 px-4 py-2 backdrop-blur-md lg:hidden"
      >
        {[
          { href: "#intuition", label: "Intuition" },
          { href: "#visualiser", label: "Visualiser" },
          { href: "#dry-run", label: "Dry Run" },
          { href: "#cpp-code", label: "C++ Code" },
          { href: "#mistakes", label: "Mistakes" },
          { href: "#practice-section", label: "Practice" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="inline-flex min-h-[34px] shrink-0 items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {deepContent ? (
        <div className="space-y-8 sm:space-y-10">
          {/* 1. When you'll reach for it + 2. Intuition */}
          <div id="intuition" className="grid grid-cols-1 scroll-mt-28 gap-4 sm:gap-8 lg:grid-cols-12">
            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-5">
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">When you&apos;ll reach for it</h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--text)]/90 sm:text-[15px]">
                {deepContent.reachForItClues.map((clue) => (
                  <li key={clue} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span>{clue}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-[var(--border)] pt-4">
                <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
                  Keyword signals
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {deepContent.keywords.map((kw) => (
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

            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-7">
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">Intuition</h2>
              <div className="mt-3 rounded-[8px] border-l-2 border-[var(--accent-secondary)] bg-[var(--surface-2)] p-3.5 text-sm leading-relaxed text-[var(--text)]">
                <span className="font-mono text-xs font-semibold text-[var(--accent-secondary)]">
                  Everyday analogy:{" "}
                </span>
                {deepContent.everydayAnalogy}
              </div>
              <div className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                {deepContent.intuitionParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </section>
          </div>

          {/* 3. Variations (1 card + 1 C++17 template per variation) */}
          <section id="cpp-code" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl text-[var(--text)] sm:text-2xl">
              Variations &amp; C++17 Templates ({deepContent.variations.length})
            </h2>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {deepContent.variations.map((v) => (
                <div
                  key={v.id}
                  className="surface-panel flex min-w-0 flex-col justify-between rounded-[10px] p-4 sm:p-6"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-semibold text-[var(--text)]">{v.name}</h3>
                      <div className="flex items-center gap-1.5 font-mono text-xs">
                        <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[var(--accent)]">
                          {v.timeComplexity}
                        </span>
                        <span className="rounded bg-[var(--accent-secondary-soft)] px-2 py-0.5 text-[var(--accent-secondary)]">
                          {v.spaceComplexity}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{v.whenToUse}</p>
                    <div className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 font-mono text-xs text-[var(--text)]">
                      <div>
                        <span className="text-[var(--accent)]">Invariant:</span> {v.invariant}
                      </div>
                      <div className="mt-1 text-[var(--text-secondary)]">{v.diagramNote}</div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-xs text-[var(--text-secondary)]">
                        C++17 Template
                      </span>
                      <CopyCodeButton code={v.cppTemplate} />
                    </div>
                    <pre className="max-w-full overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--code-bg)] p-3.5 font-mono text-xs leading-relaxed text-[var(--code-fg)]">
                      <code>{v.cppTemplate}</code>
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Interactive Visualiser */}
          <div id="visualiser" className="scroll-mt-28">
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
          </div>

          {/* 5. Worked Dry Runs (Tables) */}
          <section id="dry-run" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl text-[var(--text)] sm:text-2xl">Worked Dry Runs</h2>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {deepContent.dryRuns.map((dr) => (
                <div key={dr.title} className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-6">
                  <h3 className="text-base font-semibold text-[var(--text)]">{dr.title}</h3>
                  <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                    Input: {dr.input}
                  </p>
                  <div className="mt-3 max-w-full overflow-x-auto">
                    <table className="w-full min-w-[360px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                          <th className="py-2 pr-3 font-mono">Step</th>
                          <th className="py-2 pr-3 font-mono">State</th>
                          <th className="py-2 font-mono">Decision</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {dr.steps.map((s) => (
                          <tr key={s.step}>
                            <td className="py-2 pr-3 font-mono font-semibold text-[var(--accent)]">
                              {s.step}
                            </td>
                            <td className="py-2 pr-3 font-mono text-[var(--text)]">{s.state}</td>
                            <td className="py-2 text-[var(--text-secondary)]">{s.decision}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-3 font-mono text-xs font-semibold text-[var(--accent)]">
                    Output: {dr.output}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. When NOT to use it + 7. Common mistakes */}
          <div id="mistakes" className="grid grid-cols-1 scroll-mt-28 gap-4 sm:gap-8 lg:grid-cols-12">
            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-xl text-[var(--text)] sm:text-2xl">
                <ShieldAlert className="h-5 w-5 text-[var(--accent-secondary)]" />
                <span>When NOT to use it</span>
              </h2>
              <div className="mt-3.5 space-y-3">
                {deepContent.whenNotToUse.map((item) => (
                  <div
                    key={item.condition}
                    className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 text-sm"
                  >
                    <div className="font-semibold text-[var(--text)]">{item.condition}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.reason}
                    </p>
                    <Link
                      href={item.alternativeHref}
                      className="mt-2 inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      <span>Use {item.alternativeName} instead</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-7">
              <h2 className="flex items-center gap-2 text-xl text-[var(--text)] sm:text-2xl">
                <AlertTriangle className="h-5 w-5 text-[var(--accent-secondary)]" />
                <span>Common Mistakes</span>
              </h2>
              <div className="mt-3.5 space-y-4">
                {deepContent.commonMistakes.map((m) => (
                  <div key={m.title} className="space-y-2">
                    <div className="text-sm font-semibold text-[var(--text)]">{m.title}</div>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                      {m.explanation}
                    </p>
                    {m.wrongCpp && m.fixedCpp ? (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <pre className="overflow-x-auto rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--code-bg)] p-3 font-mono text-xs text-[var(--code-fg)]">
                          <div className="mb-1 text-[var(--status-revision-fg)]">Wrong</div>
                          <code>{m.wrongCpp}</code>
                        </pre>
                        <pre className="overflow-x-auto rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--code-bg)] p-3 font-mono text-xs text-[var(--code-fg)]">
                          <div className="mb-1 text-[var(--status-solved-fg)]">Fixed</div>
                          <code>{m.fixedCpp}</code>
                        </pre>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 8. Complexity Cheat-Sheet & Edge-Case Checklist */}
          <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-12">
            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">Complexity Cheat-Sheet</h2>
              <div className="mt-3 max-w-full overflow-x-auto">
                <table className="w-full min-w-[360px] border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                      <th className="py-2 pr-3">Variant</th>
                      <th className="py-2 pr-3">Time</th>
                      <th className="py-2 pr-3">Space</th>
                      <th className="py-2">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {deepContent.complexityCheatSheet.map((row) => (
                      <tr key={row.variant}>
                        <td className="py-2 pr-3 font-medium text-[var(--text)]">{row.variant}</td>
                        <td className="py-2 pr-3 font-mono text-xs text-[var(--accent)]">{row.time}</td>
                        <td className="py-2 pr-3 font-mono text-xs text-[var(--accent-secondary)]">
                          {row.space}
                        </td>
                        <td className="py-2 text-xs text-[var(--text-secondary)]">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">Edge-Case Checklist</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {deepContent.edgeCases.map((ec) => (
                  <li
                    key={ec.label}
                    className="flex flex-col gap-0.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 sm:flex-row sm:gap-2"
                  >
                    <span className="shrink-0 font-mono text-xs font-semibold text-[var(--accent)]">
                      {ec.label}:
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] sm:text-sm">
                      {ec.handling}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* 9. Related Patterns & Next in Path */}
          <section className="surface-panel flex flex-wrap items-center justify-between gap-4 rounded-[10px] p-4 sm:p-6">
            <div className="space-y-2">
              <h2 className="text-lg text-[var(--text)] sm:text-xl">Related Patterns</h2>
              <div className="flex flex-wrap gap-2">
                {relatedTopicPatterns.map((rel) => {
                  const relTopic = topics.find((t) => t.id === rel.topicId);
                  const relPattern = patterns.find((p) => p.id === rel.patternId);
                  if (!relTopic || !relPattern) return null;
                  return (
                    <Link
                      key={rel.id}
                      href={`/patterns/${relTopic.slug}/${rel.slug}`}
                      className="inline-flex min-h-[36px] items-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {relTopic.name} · {relPattern.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            {deepContent.nextInPath ? (
              <Link
                href={deepContent.nextInPath.href}
                className="btn-3d btn-3d-primary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
              >
                <span>Next in this path: {deepContent.nextInPath.label}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
          </section>
        </div>
      ) : (
        <>
          <div id="intuition" className="grid grid-cols-1 scroll-mt-28 gap-4 sm:gap-8 lg:grid-cols-12">
        <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Why This Pattern Matters</h2>
          <ExpandableText
            text={tp.detailedExplanation}
            threshold={220}
            clampClass="line-clamp-4 sm:line-clamp-none"
            className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-[var(--text)]/90 sm:mt-3 sm:text-[15px]"
          />
          <h3 className="mt-4 font-mono text-xs font-semibold text-[var(--accent)] sm:mt-6">
            How It Works
          </h3>
          <ExpandableText
            text={tp.howItWorks}
            threshold={220}
            clampClass="line-clamp-4 sm:line-clamp-none"
            className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]"
          />
        </section>

        <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Recognition Clues</h2>
          <ExpandableText
            text={tp.whenToUse}
            threshold={220}
            clampClass="line-clamp-4 sm:line-clamp-none"
            className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-[var(--text)]/90 sm:mt-3 sm:text-[15px]"
          />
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

      <div id="visualiser" className="scroll-mt-28">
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
      </div>

      {tp.slug === "graph-weighted-shortest-paths" ? (
        <section className="surface-panel rounded-[10px] p-4 sm:p-7">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">
            Shortest-Path Algorithm Selection Table
          </h2>
          <div className="mt-3 max-w-full overflow-x-auto sm:mt-4">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-[11px] uppercase text-[var(--text-secondary)] sm:text-xs">
                  <th className="py-2 pr-4 sm:py-2.5">Algorithm</th>
                  <th className="py-2 pr-4 sm:py-2.5">Appropriate Use</th>
                  <th className="py-2 sm:py-2.5">Complexity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {SHORTEST_PATH_COMPARISON.map((row) => (
                  <tr key={row.algorithm}>
                    <td className="py-2 pr-4 font-semibold text-[var(--text)] sm:py-2.5">{row.algorithm}</td>
                    <td className="py-2 pr-4 text-[var(--text-secondary)] sm:py-2.5">{row.useCase}</td>
                    <td className="py-2 font-mono text-xs text-[var(--accent)] sm:py-2.5">{row.complexity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <div id="dry-run" className="grid grid-cols-1 scroll-mt-28 gap-4 sm:gap-8 lg:grid-cols-12">
        <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Step-by-Step Dry Run</h2>
          <pre className="mt-3 max-w-full overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 font-mono text-xs leading-relaxed text-[var(--text)] sm:mt-4 sm:p-4">
            {tp.visualDryRun}
          </pre>
        </section>

        <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Algorithm Steps</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--text)]/90 sm:mt-4 sm:space-y-2.5 sm:text-[15px]">
            {tp.stepByStepAlgorithm.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section id="cpp-code" className="surface-panel scroll-mt-28 rounded-[10px] p-4 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <h2 className="flex items-center gap-2 text-xl text-[var(--text)] sm:text-2xl">
            <Code2 className="h-5 w-5 text-[var(--accent)]" />
            <span>C++ Implementation</span>
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[var(--accent)] sm:px-3 sm:py-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>Time: {tp.timeComplexity}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--accent-secondary-soft)] px-2.5 py-1 font-mono text-[var(--accent-secondary)] sm:px-3 sm:py-1.5">
              <Cpu className="h-3.5 w-3.5" />
              <span>Space: {tp.spaceComplexity}</span>
            </span>
            <CopyCodeButton code={tp.cppTemplate} />
          </div>
        </div>
        <pre className="mt-3 max-w-full overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--code-bg)] p-3.5 font-mono text-xs leading-relaxed text-[var(--code-fg)] sm:mt-4 sm:p-5 sm:text-[13px]">
          <code>{tp.cppTemplate}</code>
        </pre>
      </section>

      <div id="mistakes" className="grid grid-cols-1 scroll-mt-28 gap-4 sm:gap-8 lg:grid-cols-12">
        <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
          <h2 className="flex items-center gap-2 text-xl text-[var(--text)] sm:text-2xl">
            <AlertTriangle className="h-5 w-5 text-[var(--accent-secondary)]" />
            <span>Common Mistakes</span>
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)] sm:mt-4 sm:space-y-2.5 sm:text-[15px]">
            {tp.commonMistakes.map((mistake) => (
              <li key={mistake} className="leading-relaxed">
                • {mistake}
              </li>
            ))}
          </ul>
        </section>

        <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Related Patterns</h2>
          <div className="mt-3 flex flex-wrap gap-2 sm:mt-4 sm:gap-2.5">
            {relatedTopicPatterns.map((rel) => {
              const relTopic = topics.find((t) => t.id === rel.topicId);
              const relPattern = patterns.find((p) => p.id === rel.patternId);
              if (!relTopic || !relPattern) return null;
              return (
                <Link
                  key={rel.id}
                  href={`/patterns/${relTopic.slug}/${rel.slug}`}
                  className="inline-flex min-h-[38px] items-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] sm:px-3.5 sm:py-2"
                >
                  {relTopic.name} · {relPattern.name}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {extendedGuide ? (
        <div className="space-y-4 sm:space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-12">
            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">Mental Model &amp; Correctness</h2>
              <ExpandableText
                text={extendedGuide.mentalModel}
                threshold={220}
                clampClass="line-clamp-4 sm:line-clamp-none"
                className="mt-2.5 text-sm leading-relaxed text-[var(--text)]/90 sm:mt-3 sm:text-[15px]"
              />
              <h3 className="mt-4 font-mono text-xs font-semibold text-[var(--accent)] sm:mt-5">
                Why It Is Correct
              </h3>
              <ExpandableText
                text={extendedGuide.correctnessReasoning}
                threshold={220}
                clampClass="line-clamp-4 sm:line-clamp-none"
                className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]"
              />
            </section>

            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">When Not to Use &amp; Edge Cases</h2>
              <ul className="mt-2.5 space-y-2 text-sm text-[var(--text-secondary)] sm:mt-3">
                {extendedGuide.whenNotToUse.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
              <h3 className="mt-4 font-mono text-xs font-semibold text-[var(--accent-secondary)] sm:mt-5">
                Critical Edge Cases
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm text-[var(--text-secondary)]">
                {extendedGuide.edgeCases.map((ec) => (
                  <li key={ec}>• {ec}</li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-12">
            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">Key Variations &amp; Required C++ STL</h2>
              <div className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3">
                {extendedGuide.variations.map((v) => (
                  <div
                    key={v.name}
                    className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/50 p-3 sm:p-3.5"
                  >
                    <div className="text-sm font-semibold text-[var(--text)]">{v.name}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {v.summary}
                    </p>
                  </div>
                ))}
              </div>
              <h3 className="mt-4 font-mono text-xs font-semibold text-[var(--accent)] sm:mt-5">
                Required C++ STL
              </h3>
              <ul className="mt-2 space-y-1.5 font-mono text-xs text-[var(--text)]">
                {extendedGuide.requiredStl.map((stl) => (
                  <li key={stl}>• {stl}</li>
                ))}
              </ul>
            </section>

            <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-7 lg:col-span-6">
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">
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
        </>
      )}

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
