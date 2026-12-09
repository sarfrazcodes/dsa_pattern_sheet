"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import {
  calculateTopicPatternProgress,
  calculateTopicProgress,
} from "@/domain/progress";
import { ProgressBar } from "@/components/ui/Badges";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";
import { ExpandableText } from "@/components/ui/ExpandableText";
import { QuestionTable } from "@/components/questions/QuestionTable";
import { PatternRecognitionQuiz } from "@/components/patterns/PatternRecognitionQuiz";
import { GraphFundamentalsSection } from "@/components/topics/GraphFundamentalsSection";
import { DpFundamentalsSection } from "@/components/topics/DpFundamentalsSection";
import { PatternVisualizer } from "@/components/patterns/PatternVisualizer";
import { LinkedListVisualizer } from "@/components/patterns/LinkedListVisualizer";
import { StringVisualizer } from "@/components/patterns/StringVisualizer";
import { TreeVisualizer } from "@/components/patterns/TreeVisualizer";
import { GraphVisualizer } from "@/components/patterns/GraphVisualizer";
import { DpVisualizer } from "@/components/patterns/DpVisualizer";
import { AlgoAdvancedVisualizer } from "@/components/patterns/AlgoAdvancedVisualizer";
import { ALGO_ADVANCED_GUIDES } from "@/lib/curriculum/algoAdvancedGuides";
import type { PublicCurriculumData } from "@/lib/supabase/serverCurriculum";

export function TopicDetailClient({
  topicId,
  topicSlug,
  initialCurriculum,
}: {
  topicId: string;
  topicSlug: string;
  initialCurriculum?: PublicCurriculumData;
}) {
  const { snapshot, loadState, loadError, retryLoad, isHydrated } = useDsa();

  if (loadState === "loading" && !initialCurriculum) {
    return <DsaLoadingState label={`Loading ${topicSlug} patterns and questions...`} variant="cards" />;
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const useInitial = Boolean(initialCurriculum && (!isHydrated || loadState !== "success"));
  const activeTopics = useInitial ? initialCurriculum!.topics : snapshot.topics;
  const activePatterns = useInitial ? initialCurriculum!.patterns : snapshot.patterns;
  const activeTopicPatterns = useInitial
    ? initialCurriculum!.topicPatterns
    : snapshot.topicPatterns;
  const activeAssignments = useInitial
    ? initialCurriculum!.assignments
    : snapshot.assignments;
  const activeQuestions = useInitial
    ? initialCurriculum!.questions
    : snapshot.questions;

  const resolvedTopicId =
    activeTopics.find((t) => t.slug === topicSlug)?.id ?? topicId;

  const topicStats = calculateTopicProgress(
    resolvedTopicId,
    activeTopicPatterns,
    activeAssignments,
    activeQuestions,
    snapshot.progressByQuestionId
  );

  const topicPatterns = activeTopicPatterns
    .filter((tp) => tp.topicId === resolvedTopicId)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const questionById = new Map(
    activeQuestions.filter((q) => q.isPublished).map((q) => [q.id, q])
  );

  const tpIds = new Set(topicPatterns.map((tp) => tp.id));
  const distinctQuestionIds = new Set(
    activeAssignments
      .filter((a) => tpIds.has(a.topicPatternId))
      .map((a) => a.questionId)
  );
  const topicQuestions = useInitial
    ? []
    : snapshot.questions.filter((q) => distinctQuestionIds.has(q.id));
  const hasRecognitionChallenges = snapshot.patternRecognitionQuestions.some(
    (q) => q.topicSlug === topicSlug
  );

  return (
    <div className="min-w-0 space-y-6 sm:space-y-10">
      <div className="surface-panel grid grid-cols-2 gap-3 rounded-[10px] p-3.5 sm:grid-cols-4 sm:gap-4 sm:p-6">
        <div>
          <div className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
            Distinct Questions
          </div>
          <div className="mt-0.5 font-serif text-xl text-[var(--text)] sm:mt-1 sm:text-3xl">{topicStats.total}</div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">Solved</div>
          <div className="mt-0.5 font-serif text-xl text-[var(--accent)] sm:mt-1 sm:text-3xl">{topicStats.solved}</div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
            Attempted / Revision
          </div>
          <div className="mt-0.5 font-serif text-xl text-[var(--accent-secondary)] sm:mt-1 sm:text-3xl">
            {topicStats.attempted + topicStats.needsRevision}
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <ProgressBar percent={topicStats.completionPercent} label="Topic Mastery" />
        </div>
      </div>

      {topicSlug === "graphs" ? <GraphFundamentalsSection /> : null}
      {topicSlug === "dynamic-programming" ? <DpFundamentalsSection /> : null}

      {(() => {
        const firstTp = topicPatterns[0];
        if (topicSlug === "linked-lists") {
          return <LinkedListVisualizer patternSlug={firstTp?.slug ?? "fast-slow-pointers-cycle-detection-linked-list"} />;
        }
        if (topicSlug === "strings") {
          return <StringVisualizer patternSlug={firstTp?.slug ?? "string-two-pointers-palindromes-subsequences"} />;
        }
        if (topicSlug === "trees") {
          return <TreeVisualizer patternSlug={firstTp?.slug ?? "tree-dfs-traversals-subtree-processing"} />;
        }
        if (topicSlug === "graphs") {
          return <GraphVisualizer patternSlug={firstTp?.slug ?? "graph-dfs-connected-components"} />;
        }
        if (topicSlug === "dynamic-programming") {
          return <DpVisualizer patternSlug={firstTp?.slug ?? "dp-1d-linear-state-transitions"} />;
        }
        if (firstTp && ALGO_ADVANCED_GUIDES[firstTp.slug]) {
          return <AlgoAdvancedVisualizer patternSlug={firstTp.slug} />;
        }
        if (firstTp) {
          return <PatternVisualizer patternId={firstTp.patternId} patternSlug={firstTp.slug} />;
        }
        return null;
      })()}

      <section className="space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">
            Pattern Learning Modules ({topicPatterns.length})
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">
            Select a module for tutorial, visualiser &amp; focused practice
          </span>
        </div>

        {topicPatterns.length === 0 ? (
          <div className="surface-panel rounded-[10px] border-dashed p-6 text-sm text-[var(--text-secondary)] sm:p-8">
            Detailed Topic-Pattern guides for this domain are scheduled in the curriculum roadmap.
            Explore active modules in{" "}
            <Link href="/topics/arrays" className="font-medium text-[var(--accent)] underline">
              Arrays
            </Link>
            ,{" "}
            <Link href="/topics/strings" className="font-medium text-[var(--accent)] underline">
              Strings
            </Link>
            ,{" "}
            <Link href="/topics/linked-lists" className="font-medium text-[var(--accent)] underline">
              Linked Lists
            </Link>
            , and{" "}
            <Link href="/topics/graphs" className="font-medium text-[var(--accent)] underline">
              Graphs
            </Link>
            .
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:gap-5 md:grid-cols-2">
            {topicPatterns.map((tp, idx) => {
              const pattern = activePatterns.find((p) => p.id === tp.patternId);
              const tpStats = calculateTopicPatternProgress(
                tp.id,
                activeAssignments,
                activeQuestions,
                snapshot.progressByQuestionId
              );
              const distinctTpQIds = Array.from(
                new Set(
                  activeAssignments
                    .filter((a) => a.topicPatternId === tp.id)
                    .map((a) => a.questionId)
                )
              );
              let lcCount = 0;
              let cfCount = 0;
              let gfgCount = 0;
              for (const qid of distinctTpQIds) {
                const q = questionById.get(qid);
                if (!q) continue;
                if (q.platform === "leetcode") lcCount++;
                else if (q.platform === "codeforces") cfCount++;
                else if (q.platform === "geeksforgeeks") gfgCount++;
              }

              return (
                <div
                  key={tp.id}
                  className="card-interactive group relative flex min-w-0 flex-col justify-between rounded-[10px] p-4 sm:p-6"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                      <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[var(--accent)]">
                        <BookOpen className="h-3.5 w-3.5" />
                        Module {idx + 1}
                      </span>
                      <span className="min-w-0 break-words font-mono text-[11px] sm:text-xs">
                        {tp.timeComplexity}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-start justify-between gap-2 sm:mt-2">
                      <h3 className="min-w-0 text-lg text-[var(--text)] group-hover:text-[var(--accent)] sm:text-2xl">
                        <Link
                          href={`/patterns/${topicSlug}/${tp.slug}`}
                          className="after:absolute after:inset-0 focus:outline-none"
                        >
                          {pattern?.name ?? tp.slug}
                        </Link>
                      </h3>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)] sm:mt-1.5" />
                    </div>

                    <ExpandableText
                      text={tp.introduction}
                      threshold={110}
                      clampClass="line-clamp-2 sm:line-clamp-none"
                      className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-sm"
                    />

                    <div className="relative z-10 mt-2.5 flex flex-wrap gap-1.5 sm:mt-3">
                      {tp.problemKeywords.slice(0, 4).map((kw) => (
                        <span
                          key={kw}
                          className="rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--text)] sm:px-2.5 sm:text-xs"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-[var(--border)] pt-3 sm:mt-5 sm:space-y-3 sm:pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-[var(--text-secondary)]">
                      <span>
                        {tpStats.solved}/{tpStats.total} solved ({tpStats.completionPercent}%)
                      </span>
                      <span className="font-mono">
                        {lcCount} LC · {cfCount} CF{gfgCount > 0 ? ` · ${gfgCount} GFG` : ""}
                      </span>
                    </div>
                    <ProgressBar percent={tpStats.completionPercent} />
                    <div className="inline-flex items-center gap-1.5 pt-0.5 text-xs font-semibold text-[var(--accent)] sm:pt-1">
                      <span>Learn Pattern</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {hasRecognitionChallenges ? (
        <section id="pattern-recognition" className="space-y-3.5 sm:space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-secondary)]">
                <Compass className="h-3.5 w-3.5" />
                <span>Skill Check · Medium &amp; Hard</span>
              </div>
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">
                Pattern Recognition Drill
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                Read the blind problem statement and identify which pattern it comes from before
                opening the problem.
              </p>
            </div>
            <Link
              href={`/pattern-recognition?topic=${topicSlug}`}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              <span>Open Full Recognition Lab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <PatternRecognitionQuiz topicSlug={topicSlug} embedded />
        </section>
      ) : null}

      {useInitial ? (
        <section className="space-y-4">
          <h2 className="text-2xl text-[var(--text)]">
            Recommended Questions ({topicStats.total})
          </h2>
          <DsaLoadingState label="Loading topic problems..." variant="rows" count={4} />
        </section>
      ) : topicQuestions.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-2xl text-[var(--text)]">
            Recommended Questions ({topicQuestions.length})
          </h2>
          <QuestionTable questions={topicQuestions} />
        </section>
      ) : null}
    </div>
  );
}
