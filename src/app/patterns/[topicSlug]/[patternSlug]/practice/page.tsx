import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  buildPatternSubpageMetadata,
  generatePatternHubStaticParams,
  resolvePatternHubData,
} from "@/lib/curriculum/patternHub";
import { PatternHubNav } from "@/components/patterns/PatternHubNav";
import { PatternPracticeView } from "@/components/patterns/PatternPracticeView";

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
    sectionSlug: "practice",
    sectionLabel: "Practice Questions",
    descriptionBuilder: (d) =>
      `Practise ${d.totalQuestions} ${d.pattern.name} problems in ${d.topic.name} with difficulty filters, company tags, personal notes, and progress tracking.`,
  });
}

export default async function PatternPracticePage({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}) {
  const { topicSlug, patternSlug } = await params;
  const data = await resolvePatternHubData(topicSlug, patternSlug);
  if (!data) notFound();

  const { topic, tp, pattern, deepContent } = data;
  const shortLine = deepContent ? deepContent.oneSentenceDefinition : tp.introduction;

  return (
    <div className="space-y-6 pb-12 sm:pb-16">
      <PatternHubNav
        topicSlug={topic.slug}
        topicName={topic.name}
        patternSlug={tp.slug}
        patternName={pattern.name}
        activeSection="practice"
        sectionTitle={`${pattern.name} — Practice Questions`}
        sectionSubtitle={shortLine}
      />

      <PatternPracticeView
        topicPatternId={tp.id}
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        patternName={pattern.name}
        topicName={topic.name}
      />
    </div>
  );
}
