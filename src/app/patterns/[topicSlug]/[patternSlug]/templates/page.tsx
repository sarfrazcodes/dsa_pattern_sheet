import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  buildPatternSubpageMetadata,
  generatePatternHubStaticParams,
  resolvePatternHubData,
} from "@/lib/curriculum/patternHub";
import {
  PatternHubNav,
  PatternSectionFooterNav,
} from "@/components/patterns/PatternHubNav";
import {
  PatternTemplatesClient,
  type TemplateVariationItem,
} from "@/components/patterns/PatternTemplatesClient";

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
    sectionSlug: "templates",
    sectionLabel: "C++17 Templates",
    descriptionBuilder: (d) =>
      `C++17 templates and invariants for ${d.pattern.name} in ${d.topic.name}, with copyable variations and complexity analysis.`,
  });
}

export default async function PatternTemplatesPage({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}) {
  const { topicSlug, patternSlug } = await params;
  const data = await resolvePatternHubData(topicSlug, patternSlug);
  if (!data) notFound();

  const { topic, tp, pattern, deepContent, extendedGuide } = data;
  const baseHref = `/patterns/${topic.slug}/${tp.slug}`;

  const variations: TemplateVariationItem[] = deepContent
    ? deepContent.variations.map((v) => ({
        id: v.id,
        name: v.name,
        whenToUse: v.whenToUse,
        invariant: v.invariant,
        timeComplexity: v.timeComplexity,
        spaceComplexity: v.spaceComplexity,
        cppTemplate: v.cppTemplate,
        diagramNote: v.diagramNote,
      }))
    : [
        {
          id: tp.id,
          name: `${pattern.name} — Core C++17 Template`,
          whenToUse: tp.whenToUse,
          invariant: tp.howItWorks,
          timeComplexity: tp.timeComplexity,
          spaceComplexity: tp.spaceComplexity,
          cppTemplate: tp.cppTemplate,
        },
      ];

  return (
    <div className="space-y-6 pb-12 sm:pb-16">
      <PatternHubNav
        topicSlug={topic.slug}
        topicName={topic.name}
        patternSlug={tp.slug}
        patternName={pattern.name}
        activeSection="templates"
        sectionTitle={`${pattern.name} — C++17 Templates`}
        sectionSubtitle="Switch between pattern variations, inspect the loop invariant, and copy the C++17 implementation."
      />

      <PatternTemplatesClient
        variations={variations}
        extendedVariations={!deepContent ? extendedGuide?.variations : undefined}
        requiredStl={extendedGuide?.requiredStl}
        stepByStepAlgorithm={tp.stepByStepAlgorithm}
      />

      <PatternSectionFooterNav
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        prev={{ label: "Learn the Concept", href: `${baseHref}/learn` }}
        next={{ label: "Interactive Visualiser", href: `${baseHref}/visualizer` }}
      />
    </div>
  );
}
