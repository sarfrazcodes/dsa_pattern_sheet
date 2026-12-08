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
  const { snapshot, loadState, loadError, retryLoad } = useDsa();

  if (loadState === "loading" && !initialCurriculum) {
    return <DsaLoadingState label={`Loading ${topicSlug} patterns and questions...`} variant="cards" />;
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const activeTopics =
    loadState === "loading" && initialCurriculum ? initialCurriculum.topics : snapshot.topics;
  const activePatterns =
    loadState === "loading" && initialCurriculum ? initialCurriculum.patterns : snapshot.patterns;
  const activeTopicPatterns =
    loadState === "loading" && initialCurriculum
      ? initialCurriculum.topicPatterns
      : snapshot.topicPatterns;

  const resolvedTopicId =
    activeTopics.find((t) => t.slug === topicSlug)?.id ?? topicId;

  const topicStats = calculateTopicProgress(
    resolvedTopicId,
    activeTopicPatterns,
    snapshot.assignments,
    snapshot.questions,
    snapshot.progressByQuestionId
  );

  const topicPatterns = activeTopicPatterns
    .filter((tp) => tp.topicId === resolvedTopicId)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const tpIds = new Set(topicPatterns.map((tp) => tp.id));
  const distinctQuestionIds = new Set(
    snapshot.assignments
      .filter((a) => tpIds.has(a.topicPatternId))
      .map((a) => a.questionId)
  );
  const topicQuestions = snapshot.questions.filter((q) => distinctQuestionIds.has(q.id));
  const hasRecognitionChallenges = snapshot.patternRecognitionQuestions.some(
    (q) => q.topicSlug === topicSlug
  );

  return (
    <div className="space-y-10">
      <div className="surface-panel grid gap-4 rounded-[10px] p-6 sm:grid-cols-4">
        <div>
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Distinct Questions
          </div>
          <div className="mt-1 font-serif text-3xl text-[var(--text)]">{topicStats.total}</div>
        </div>
        <div>
          <div className="text-xs font-medium text-[var(--text-secondary)]">Solved</div>
          <div className="mt-1 font-serif text-3xl text-[var(--accent)]">{topicStats.solved}</div>
        </div>
        <div>
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Attempted / Revision
          </div>
          <div className="mt-1 font-serif text-3xl text-[var(--accent-secondary)]">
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

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl text-[var(--text)]">
            Pattern Learning Modules ({topicPatterns.length})
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">
            Select a module for tutorial, visualiser &amp; focused practice
          </span>
        </div>

        {topicPatterns.length === 0 ? (
          <div className="surface-panel rounded-[10px] border-dashed p-8 text-sm text-[var(--text-secondary)]">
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
          <div className="grid gap-5 md:grid-cols-2">
            {topicPatterns.map((tp, idx) => {
              const pattern = activePatterns.find((p) => p.id === tp.patternId);
              const tpStats = calculateTopicPatternProgress(
                tp.id,
                snapshot.assignments,
                snapshot.questions,
                snapshot.progressByQuestionId
              );

              return (
                <Link
                  key={tp.id}
                  href={`/patterns/${topicSlug}/${tp.slug}`}
                  className="card-interactive group flex flex-col justify-between rounded-[10px] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[var(--accent)]">
                        <BookOpen className="h-3.5 w-3.5" />
                        Module {idx + 1}
                      </span>
                      <span className="font-mono">{tp.timeComplexity}</span>
                    </div>

                    <div className="mt-2 flex items-start justify-between gap-2">
                      <h3 className="text-2xl text-[var(--text)] group-hover:text-[var(--accent)]">
                        {pattern?.name ?? tp.slug}
                      </h3>
                      <ArrowRight className="mt-1.5 h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {tp.introduction}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tp.problemKeywords.slice(0, 4).map((kw) => (
                        <span
                          key={kw}
                          className="rounded bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-xs text-[var(--text)]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-4">
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span>
                        Total: {tpStats.total} · Solved: {tpStats.solved} / {tpStats.total} (
                        {tpStats.completionPercent}%)
                      </span>
                      <span className="font-mono">
                        {tp.targetLeetcodeCount} LC · {tp.targetCodeforcesCount} CF
                      </span>
                    </div>
                    <ProgressBar percent={tpStats.completionPercent} />
                    <div className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[var(--accent)]">
                      <span>Learn Pattern</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {hasRecognitionChallenges ? (
        <section id="pattern-recognition" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-secondary)]">
                <Compass className="h-3.5 w-3.5" />
                <span>Skill Check · Medium &amp; Hard</span>
              </div>
              <h2 className="text-2xl text-[var(--text)]">
                Pattern Recognition Drill
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Read the blind problem statement and identify which pattern it comes from before
                opening the problem.
              </p>
            </div>
            <Link
              href={`/pattern-recognition?topic=${topicSlug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              <span>Open Full Recognition Lab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <PatternRecognitionQuiz topicSlug={topicSlug} embedded />
        </section>
      ) : null}

      {topicQuestions.length > 0 ? (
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
