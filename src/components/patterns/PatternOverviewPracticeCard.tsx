"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ListChecks, Lock, Target } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateTopicPatternProgress } from "@/domain/progress";
import { ProgressBar } from "@/components/ui/Badges";

interface PatternOverviewPracticeCardProps {
  topicPatternId: string;
  topicSlug: string;
  patternSlug: string;
  patternName: string;
  initialTotal: number;
  initialDifficultyCounts: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export function PatternOverviewPracticeCard({
  topicPatternId,
  topicSlug,
  patternSlug,
  patternName,
  initialTotal,
  initialDifficultyCounts,
}: PatternOverviewPracticeCardProps) {
  const { snapshot, isGuest, loadState, isHydrated } = useDsa();

  const resolvedTopicPatternId = useMemo(() => {
    const topic = snapshot.topics.find((t) => t.slug === topicSlug);
    if (topic) {
      const tp = snapshot.topicPatterns.find(
        (item) => item.topicId === topic.id && item.slug === patternSlug
      );
      if (tp) return tp.id;
    }
    return topicPatternId;
  }, [snapshot.topics, snapshot.topicPatterns, topicSlug, patternSlug, topicPatternId]);

  const isLive = isHydrated && loadState === "success";

  const liveStats = useMemo(() => {
    if (!isLive) return null;
    return calculateTopicPatternProgress(
      resolvedTopicPatternId,
      snapshot.assignments,
      snapshot.questions,
      snapshot.progressByQuestionId
    );
  }, [isLive, resolvedTopicPatternId, snapshot.assignments, snapshot.questions, snapshot.progressByQuestionId]);

  const liveDifficultyCounts = useMemo(() => {
    if (!isLive) return initialDifficultyCounts;
    const qMap = new Map(
      snapshot.questions.filter((q) => q.isPublished).map((q) => [q.id, q])
    );
    const ids = Array.from(
      new Set(
        snapshot.assignments
          .filter((a) => a.topicPatternId === resolvedTopicPatternId && qMap.has(a.questionId))
          .map((a) => a.questionId)
      )
    );
    let easy = 0;
    let medium = 0;
    let hard = 0;
    for (const id of ids) {
      const q = qMap.get(id);
      if (!q) continue;
      if (q.difficulty === "beginner" || q.difficulty === "easy") easy += 1;
      else if (q.difficulty === "medium") medium += 1;
      else if (q.difficulty === "hard") hard += 1;
    }
    return { easy, medium, hard };
  }, [isLive, initialDifficultyCounts, snapshot.questions, snapshot.assignments, resolvedTopicPatternId]);

  const total = liveStats && liveStats.total > 0 ? liveStats.total : initialTotal;
  const solved = !isGuest && liveStats ? liveStats.solved : 0;
  const attempted = !isGuest && liveStats ? liveStats.attempted : 0;
  const remaining = !isGuest && liveStats ? Math.max(0, total - solved) : total;
  const percent = !isGuest && liveStats ? liveStats.completionPercent : 0;

  const practiceHref = `/patterns/${topicSlug}/${patternSlug}/practice`;

  return (
    <section
      aria-label="Practice Questions"
      className="surface-panel rounded-[12px] border-[var(--accent)]/40 p-5 shadow-[var(--shadow-subtle)] sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
              <Target className="h-3.5 w-3.5" />
              <span>Practice Questions</span>
            </span>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              Easy {liveDifficultyCounts.easy} · Medium {liveDifficultyCounts.medium} · Hard{" "}
              {liveDifficultyCounts.hard}
            </span>
          </div>

          <h2 className="text-xl text-[var(--text)] sm:text-2xl">
            Solve {patternName} problems ({total} available)
          </h2>

          {isGuest ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)] sm:text-sm">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              <span>
                Showing {total} public practice problems.{" "}
                <Link
                  href={`/login?redirect=${encodeURIComponent(practiceHref)}`}
                  className="font-semibold text-[var(--accent)] hover:underline"
                >
                  Sign in
                </Link>{" "}
                to track solved, attempted, and personal notes.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-5 sm:gap-4">
              <div>
                <div className="text-xs text-[var(--text-secondary)]">Total</div>
                <div className="font-serif text-2xl text-[var(--text)]">{total}</div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-secondary)]">Solved</div>
                <div className="font-serif text-2xl text-[var(--accent)]">{solved}</div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-secondary)]">Attempted</div>
                <div className="font-serif text-2xl text-[var(--accent-secondary)]">{attempted}</div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-secondary)]">Remaining</div>
                <div className="font-serif text-2xl text-[var(--text)]">{remaining}</div>
              </div>
              <div className="col-span-2 flex flex-col justify-center sm:col-span-1">
                <ProgressBar percent={percent} label="Mastery" />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0 lg:flex-col">
          <Link
            href={practiceHref}
            className="btn-3d btn-3d-primary min-h-[46px] justify-center px-5 py-2.5 text-sm"
          >
            <Target className="h-4 w-4" />
            <span>Practice This Pattern</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={practiceHref}
            className="btn-3d btn-3d-secondary min-h-[42px] justify-center px-5 py-2 text-xs sm:text-sm"
          >
            <ListChecks className="h-4 w-4" />
            <span>View All Questions</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
