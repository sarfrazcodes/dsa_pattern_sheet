import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  buildPatternSubpageMetadata,
  generatePatternHubStaticParams,
  resolvePatternHubData,
} from "@/lib/curriculum/patternHub";
import { SHORTEST_PATH_COMPARISON } from "@/lib/curriculum/graphFundamentals";
import {
  PatternHubNav,
  PatternSectionFooterNav,
} from "@/components/patterns/PatternHubNav";
import { PatternDryRunsClient } from "@/components/patterns/PatternDryRunsClient";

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
    sectionSlug: "dry-runs",
    sectionLabel: "Worked Dry Runs",
    descriptionBuilder: (d) =>
      `Step-by-step worked dry runs and state transition tables for ${d.pattern.name} in ${d.topic.name}.`,
  });
}

export default async function PatternDryRunsPage({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}) {
  const { topicSlug, patternSlug } = await params;
  const data = await resolvePatternHubData(topicSlug, patternSlug);
  if (!data) notFound();

  const { topic, tp, pattern, deepContent } = data;
  const baseHref = `/patterns/${topic.slug}/${tp.slug}`;

  return (
    <div className="space-y-6 pb-12 sm:pb-16">
      <PatternHubNav
        topicSlug={topic.slug}
        topicName={topic.name}
        patternSlug={tp.slug}
        patternName={pattern.name}
        activeSection="dry-runs"
        sectionTitle={`${pattern.name} — Worked Dry Runs`}
        sectionSubtitle="Select an example below to trace each step, state change, and decision."
      />

      <PatternDryRunsClient
        dryRuns={deepContent?.dryRuns ?? []}
        rawDryRun={tp.visualDryRun}
        stepByStepAlgorithm={tp.stepByStepAlgorithm}
      />

      {tp.slug === "graph-weighted-shortest-paths" ? (
        <section className="surface-panel rounded-[10px] p-4 sm:p-6">
          <h2 className="text-xl text-[var(--text)]">Shortest-Path Algorithm Selection Table</h2>
          <div className="mt-3 max-w-full overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase text-[var(--text-secondary)]">
                  <th className="py-2 pr-4">Algorithm</th>
                  <th className="py-2 pr-4">Appropriate Use</th>
                  <th className="py-2">Complexity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {SHORTEST_PATH_COMPARISON.map((row) => (
                  <tr key={row.algorithm}>
                    <td className="py-2 pr-4 font-semibold text-[var(--text)]">{row.algorithm}</td>
                    <td className="py-2 pr-4 text-[var(--text-secondary)]">{row.useCase}</td>
                    <td className="py-2 font-mono text-xs text-[var(--accent)]">{row.complexity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <PatternSectionFooterNav
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        prev={{ label: "Interactive Visualiser", href: `${baseHref}/visualizer` }}
        next={{ label: "Mistakes & Pitfalls", href: `${baseHref}/mistakes` }}
      />
    </div>
  );
}
