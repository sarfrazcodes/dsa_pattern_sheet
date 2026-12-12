import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  buildPatternSubpageMetadata,
  generatePatternHubStaticParams,
  resolvePatternHubData,
} from "@/lib/curriculum/patternHub";
import { ALGO_ADVANCED_GUIDES } from "@/lib/curriculum/algoAdvancedGuides";
import {
  PatternHubNav,
  PatternSectionFooterNav,
} from "@/components/patterns/PatternHubNav";
import { PatternVisualizer } from "@/components/patterns/PatternVisualizer";
import { LinkedListVisualizer } from "@/components/patterns/LinkedListVisualizer";
import { StringVisualizer } from "@/components/patterns/StringVisualizer";
import { TreeVisualizer } from "@/components/patterns/TreeVisualizer";
import { GraphVisualizer } from "@/components/patterns/GraphVisualizer";
import { DpVisualizer } from "@/components/patterns/DpVisualizer";
import { AlgoAdvancedVisualizer } from "@/components/patterns/AlgoAdvancedVisualizer";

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
    sectionSlug: "visualizer",
    sectionLabel: "Interactive Visualiser",
    descriptionBuilder: (d) =>
      `Step through ${d.pattern.name} in ${d.topic.name} interactively—inspect pointers, states, and algorithm invariants step by step.`,
  });
}

export default async function PatternVisualizerPage({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}) {
  const { topicSlug, patternSlug } = await params;
  const data = await resolvePatternHubData(topicSlug, patternSlug);
  if (!data) notFound();

  const { topic, tp, pattern } = data;
  const baseHref = `/patterns/${topic.slug}/${tp.slug}`;

  return (
    <div className="space-y-6 pb-12 sm:pb-16">
      <PatternHubNav
        topicSlug={topic.slug}
        topicName={topic.name}
        patternSlug={tp.slug}
        patternName={pattern.name}
        activeSection="visualizer"
        sectionTitle={`${pattern.name} — Interactive Visualiser`}
        sectionSubtitle="Step forward or backward to inspect pointers, state changes, and invariants."
      />

      <section aria-label="Algorithm visualiser">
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
      </section>

      <PatternSectionFooterNav
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        prev={{ label: "C++ Templates", href: `${baseHref}/templates` }}
        next={{ label: "Worked Dry Runs", href: `${baseHref}/dry-runs` }}
      />
    </div>
  );
}
