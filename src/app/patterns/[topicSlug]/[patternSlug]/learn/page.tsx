import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock, Cpu, ShieldAlert } from "lucide-react";
import {
  buildPatternSubpageMetadata,
  generatePatternHubStaticParams,
  resolvePatternHubData,
} from "@/lib/curriculum/patternHub";
import {
  PatternHubNav,
  PatternSectionFooterNav,
} from "@/components/patterns/PatternHubNav";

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
  return buildPatternSubpageMetadata({
    topicSlug,
    patternSlug,
    sectionSlug: "learn",
    sectionLabel: "Learn the Concept",
    descriptionBuilder: (d) =>
      `Learn ${d.pattern.name} in ${d.topic.name}: definition, intuition, recognition clues, complexity analysis, and related patterns.`,
  });
}

export default async function PatternLearnPage({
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
    patterns,
    relatedTopicPatterns,
    otherTopicsWithSamePattern,
    deepContent,
    extendedGuide,
  } = data;

  const baseHref = `/patterns/${topic.slug}/${tp.slug}`;
  const definition = deepContent ? deepContent.oneSentenceDefinition : tp.introduction;
  const clues = deepContent ? deepContent.reachForItClues : tp.recognitionClues;
  const keywords = deepContent ? deepContent.keywords : tp.problemKeywords;

  return (
    <article className="space-y-6 pb-12 sm:space-y-8 sm:pb-16">
      <PatternHubNav
        topicSlug={topic.slug}
        topicName={topic.name}
        patternSlug={tp.slug}
        patternName={pattern.name}
        activeSection="learn"
        sectionTitle={`${pattern.name} — Concept & Intuition`}
        sectionSubtitle={definition}
      />

      {/* Definition & Intuition */}
      <section className="surface-panel space-y-4 rounded-[10px] p-5 sm:p-7">
        <h2 className="text-xl text-[var(--text)] sm:text-2xl">Intuition &amp; Core Idea</h2>
        {deepContent?.everydayAnalogy ? (
          <div className="rounded-[8px] border-l-2 border-[var(--accent-secondary)] bg-[var(--surface-2)] p-3.5 text-sm leading-relaxed text-[var(--text)]">
            <span className="font-mono text-xs font-semibold text-[var(--accent-secondary)]">
              Everyday analogy:{" "}
            </span>
            {deepContent.everydayAnalogy}
          </div>
        ) : null}

        {deepContent ? (
          <div className="max-w-[70ch] space-y-3 text-sm leading-relaxed text-[var(--text)]/90 sm:text-[15px]">
            {deepContent.intuitionParagraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        ) : (
          <div className="max-w-[70ch] space-y-3 text-sm leading-relaxed text-[var(--text)]/90 sm:text-[15px]">
            <p>{tp.detailedExplanation}</p>
            <p className="text-[var(--text-secondary)]">{tp.howItWorks}</p>
          </div>
        )}

        {extendedGuide ? (
          <div className="space-y-3 border-t border-[var(--border)] pt-4">
            <h3 className="font-mono text-xs font-semibold text-[var(--accent)]">
              Mental Model &amp; Correctness
            </h3>
            <p className="max-w-[70ch] text-sm leading-relaxed text-[var(--text)]/90">
              {extendedGuide.mentalModel}
            </p>
            <p className="max-w-[70ch] text-sm leading-relaxed text-[var(--text-secondary)]">
              {extendedGuide.correctnessReasoning}
            </p>
          </div>
        ) : null}
      </section>

      {/* When to Use & Recognition Clues */}
      <section className="surface-panel space-y-4 rounded-[10px] p-5 sm:p-7">
        <h2 className="text-xl text-[var(--text)] sm:text-2xl">
          When to Use &amp; Recognition Clues
        </h2>
        <p className="max-w-[70ch] text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
          {tp.whenToUse}
        </p>

        <ul className="space-y-2.5 text-sm text-[var(--text)] sm:text-[15px]">
          {clues.map((clue) => (
            <li key={clue} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>{clue}</span>
            </li>
          ))}
        </ul>

        {keywords.length > 0 ? (
          <div className="border-t border-[var(--border)] pt-4">
            <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              Keyword Signals in Problem Statements
            </div>
            <div className="flex flex-wrap gap-1.5">
              {keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-xs text-[var(--text)]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Complexity Analysis */}
      <section className="surface-panel space-y-4 rounded-[10px] p-5 sm:p-7">
        <h2 className="text-xl text-[var(--text)] sm:text-2xl">Complexity Analysis</h2>
        <div className="flex flex-wrap gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--accent-soft)] px-3 py-1.5 font-mono text-[var(--accent)]">
            <Clock className="h-3.5 w-3.5" />
            <span>Time: {tp.timeComplexity}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--accent-secondary-soft)] px-3 py-1.5 font-mono text-[var(--accent-secondary)]">
            <Cpu className="h-3.5 w-3.5" />
            <span>Space: {tp.spaceComplexity}</span>
          </span>
        </div>

        {deepContent ? (
          <div className="max-w-full overflow-x-auto">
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
        ) : null}
      </section>

      {/* When Not to Use Summary + Extended Applications */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="surface-panel space-y-3 rounded-[10px] p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg text-[var(--text)] sm:text-xl">
            <ShieldAlert className="h-4 w-4 text-[var(--accent-secondary)]" />
            <span>When Not to Use</span>
          </h2>
          {deepContent ? (
            <ul className="space-y-2.5 text-sm">
              {deepContent.whenNotToUse.map((item) => (
                <li key={item.condition} className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text)]">{item.condition}</strong>{" "}
                  <Link
                    href={item.alternativeHref}
                    className="font-mono text-xs text-[var(--accent)] hover:underline"
                  >
                    Try {item.alternativeName} →
                  </Link>
                </li>
              ))}
            </ul>
          ) : extendedGuide ? (
            <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
              {extendedGuide.whenNotToUse.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              See common pitfalls and counterexamples for edge cases where another pattern fits better.
            </p>
          )}
          <div>
            <Link
              href={`${baseHref}/mistakes`}
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              <span>View full Mistakes &amp; Pitfalls</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>

        <section className="surface-panel space-y-3 rounded-[10px] p-5 sm:p-6">
          <h2 className="text-lg text-[var(--text)] sm:text-xl">Related Patterns &amp; Topics</h2>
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
            {otherTopicsWithSamePattern.map((other) => {
              const otherTopic = topics.find((t) => t.id === other.topicId);
              if (!otherTopic) return null;
              return (
                <Link
                  key={other.id}
                  href={`/patterns/${otherTopic.slug}/${other.slug}`}
                  className="inline-flex min-h-[36px] items-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Also in {otherTopic.name}
                </Link>
              );
            })}
          </div>

          {deepContent?.nextInPath ? (
            <div className="pt-2">
              <Link
                href={deepContent.nextInPath.href}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                <span>Next in curriculum path: {deepContent.nextInPath.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : null}
        </section>
      </div>

      {extendedGuide ? (
        <section className="surface-panel space-y-4 rounded-[10px] p-5 sm:p-7">
          <h2 className="text-xl text-[var(--text)]">
            Interview Applications &amp; Practice Roadmap
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
              {extendedGuide.interviewApplications.map((app) => (
                <li key={app}>• {app}</li>
              ))}
            </ul>
            <ol className="space-y-1.5 text-sm text-[var(--text)]">
              {extendedGuide.practiceRoadmap.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <PatternSectionFooterNav
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        next={{ label: "C++ Templates", href: `${baseHref}/templates` }}
      />
    </article>
  );
}
