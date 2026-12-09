"use client";

import React from "react";
import { useDsa } from "@/context/DsaContext";

interface HeroCurriculumStatsProps {
  initialTopicCount: number;
  initialPatternCount: number;
  initialQuestionCount: number;
}

export function HeroCurriculumStats({
  initialTopicCount,
  initialPatternCount,
  initialQuestionCount,
}: HeroCurriculumStatsProps) {
  const { snapshot, loadState, isHydrated } = useDsa();

  const isLiveReady = isHydrated && loadState === "success";
  const topicCount = isLiveReady ? snapshot.topics.length : initialTopicCount;
  const patternCount =
    isLiveReady && snapshot.patterns.length > 0 ? snapshot.patterns.length : initialPatternCount;
  const problemCount = isLiveReady
    ? snapshot.questions.filter((q) => q.isPublished).length
    : initialQuestionCount;

  return (
    <dl className="grid grid-cols-3 gap-3 border-t border-[var(--border)] pt-4 sm:gap-6 sm:pt-6">
      <div>
        <dt className="text-xs font-medium text-[var(--text-secondary)]">Topics</dt>
        <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">{topicCount}</dd>
      </div>
      <div>
        <dt className="text-xs font-medium text-[var(--text-secondary)]">Shared Patterns</dt>
        <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">{patternCount}</dd>
      </div>
      <div>
        <dt className="text-xs font-medium text-[var(--text-secondary)]">Curated Problems</dt>
        <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">{problemCount}</dd>
      </div>
    </dl>
  );
}
