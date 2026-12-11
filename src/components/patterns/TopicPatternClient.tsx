"use client";

import React, { useMemo } from "react";
import { Target } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateTopicPatternProgress } from "@/domain/progress";
import { ProgressBar } from "@/components/ui/Badges";
import { DsaEmptyState, DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";
import { QuestionTable } from "@/components/questions/QuestionTable";

export function TopicPatternClient({
  topicPatternId,
  topicSlug,
  patternSlug,
  patternName,
  topicName,
}: {
  topicPatternId: string;
  topicSlug?: string;
  patternSlug?: string;
  patternName: string;
  topicName: string;
}) {
  const { snapshot, loadState, loadError, retryLoad } = useDsa();

  const resolvedTopicPatternId = useMemo(() => {
    if (topicSlug && patternSlug) {
      const topic = snapshot.topics.find((t) => t.slug === topicSlug);
      if (topic) {
        const tp = snapshot.topicPatterns.find(
          (item) => item.topicId === topic.id && item.slug === patternSlug
        );
        if (tp) return tp.id;
      }
    }
    return topicPatternId;
  }, [snapshot.topics, snapshot.topicPatterns, topicSlug, patternSlug, topicPatternId]);

  const stats = calculateTopicPatternProgress(
    resolvedTopicPatternId,
    snapshot.assignments,
    snapshot.questions,
    snapshot.progressByQuestionId
  );

  const orderedQuestions = useMemo(() => {
    const assigns = snapshot.assignments
      .filter((a) => a.topicPatternId === resolvedTopicPatternId)
      .sort((a, b) => a.progressionOrder - b.progressionOrder);
    const qMap = new Map(snapshot.questions.map((q) => [q.id, q]));
    return assigns
      .map((a) => qMap.get(a.questionId))
      .filter((q): q is NonNullable<typeof q> => Boolean(q && q.isPublished));
  }, [snapshot.assignments, snapshot.questions, resolvedTopicPatternId]);

  const groupedByDifficulty = useMemo(() => {
    const easy = orderedQuestions.filter(
      (q) => q.difficulty === "beginner" || q.difficulty === "easy"
    );
    const medium = orderedQuestions.filter((q) => q.difficulty === "medium");
    const hard = orderedQuestions.filter((q) => q.difficulty === "hard");
    return [
      { key: "easy", label: "Easy — Core Mechanics", items: easy },
      { key: "medium", label: "Medium — Pattern Variations & Constraints", items: medium },
      { key: "hard", label: "Hard — Multi-Concept & Competitive", items: hard },
    ].filter((group) => group.items.length > 0);
  }, [orderedQuestions]);

  const remaining = Math.max(0, stats.total - stats.solved);

  return (
    <section
      id="practice-section"
      className="scroll-mt-8 space-y-6 border-t border-[var(--border)] pt-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
            <Target className="h-3.5 w-3.5" />
            <span>Mode B · Pattern-Specific Practice</span>
          </div>
          <h2 className="mt-1 text-2xl text-[var(--text)] sm:text-3xl">
            Practice: {patternName} in {topicName}
          </h2>
        </div>
      </div>

      {loadState === "loading" ? (
        <div className="min-h-[360px]">
          <DsaLoadingState
            label={`Loading ${patternName} questions...`}
            variant="rows"
            count={5}
            delayMs={0}
          />
        </div>
      ) : loadState === "error" ? (
        <DsaErrorState message={loadError} onRetry={retryLoad} />
      ) : (
        <>
          <div className="surface-panel grid grid-cols-2 gap-3 rounded-[10px] p-3.5 sm:grid-cols-5 sm:gap-4 sm:p-5">
            <div>
              <div className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">Total</div>
              <div className="mt-0.5 font-serif text-xl text-[var(--text)] sm:mt-1 sm:text-2xl">{stats.total}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">Solved</div>
              <div className="mt-0.5 font-serif text-xl text-[var(--accent)] sm:mt-1 sm:text-2xl">{stats.solved}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">Attempted</div>
              <div className="mt-0.5 font-serif text-xl text-[var(--accent-secondary)] sm:mt-1 sm:text-2xl">
                {stats.attempted}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">Remaining</div>
              <div className="mt-0.5 font-serif text-xl text-[var(--text)] sm:mt-1 sm:text-2xl">{remaining}</div>
            </div>
            <div className="col-span-2 flex flex-col justify-center sm:col-span-1">
              <ProgressBar percent={stats.completionPercent} label="Pattern Progress" />
            </div>
          </div>

          {orderedQuestions.length === 0 ? (
            <DsaEmptyState
              title="No questions assigned to this pattern yet"
              description="No published questions are linked to this Topic-Pattern yet. Use Question Bank → Add Question to add one."
            />
          ) : (
            <div className="space-y-8">
              {groupedByDifficulty.map((group) => (
                <div key={group.key} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-[var(--text)]">{group.label}</h3>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {group.items.length} question{group.items.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  <QuestionTable questions={group.items} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
