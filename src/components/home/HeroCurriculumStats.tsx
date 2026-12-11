"use client";

import React from "react";
import { useDsa } from "@/context/DsaContext";
import { computeCurriculumCounts } from "@/domain/curriculumStats";

interface HeroCurriculumStatsProps {
  initialCoreAreaCount: number;
  initialTopicCount: number;
  initialPatternCount: number;
  initialQuestionCount: number;
}

export function HeroCurriculumStats({
  initialCoreAreaCount,
  initialTopicCount,
  initialPatternCount,
  initialQuestionCount,
}: HeroCurriculumStatsProps) {
  const { snapshot, loadState, isHydrated } = useDsa();

  const isLiveReady = isHydrated && loadState === "success";
  const liveCounts = isLiveReady ? computeCurriculumCounts(snapshot) : null;

  const coreAreaCount = liveCounts ? liveCounts.coreAreaCount : initialCoreAreaCount;
  const topicCount = liveCounts && liveCounts.topicCount > 0 ? liveCounts.topicCount : initialTopicCount;
  const patternCount =
    liveCounts && liveCounts.patternCount > 0 ? liveCounts.patternCount : initialPatternCount;
  const problemCount =
    liveCounts && liveCounts.problemCount > 0 ? liveCounts.problemCount : initialQuestionCount;

  return (
    <div className="space-y-2 border-t border-[var(--border)] pt-4 sm:pt-6">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
        <div>
          <dt className="text-xs font-medium text-[var(--text-secondary)]">Core Areas</dt>
          <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">{coreAreaCount}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[var(--text-secondary)]">Topics</dt>
          <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">{topicCount}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[var(--text-secondary)]">Patterns</dt>
          <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">{patternCount}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[var(--text-secondary)]">Problems</dt>
          <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">{problemCount}</dd>
        </div>
      </dl>
      <p className="font-mono text-xs text-[var(--text-secondary)]">
        {coreAreaCount} core areas · {topicCount} topics · {patternCount} patterns · {problemCount} problems
      </p>
    </div>
  );
}
