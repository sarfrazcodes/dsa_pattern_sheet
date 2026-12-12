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
import { PatternProgressClient } from "@/components/patterns/PatternProgressClient";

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
    sectionSlug: "progress",
    sectionLabel: "My Progress",
    descriptionBuilder: (d) =>
      `Personal progress, mastery confirmation, recognition stats, and saved notes for ${d.pattern.name} in ${d.topic.name}.`,
    indexable: false,
  });
}

export default async function PatternProgressPage({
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
        activeSection="progress"
        sectionTitle={`${pattern.name} — Personal Progress`}
        sectionSubtitle="Your account-scoped completion, revision status, mastery eligibility, and saved notes."
      />

      <PatternProgressClient
        topicPatternId={tp.id}
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        patternName={pattern.name}
        topicName={topic.name}
      />

      <PatternSectionFooterNav
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        prev={{ label: "Mistakes & Pitfalls", href: `${baseHref}/mistakes` }}
      />
    </div>
  );
}
