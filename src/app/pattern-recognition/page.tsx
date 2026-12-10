"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Compass } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateRecognitionStats } from "@/domain/progress";
import { calculateDetailedRecognitionBreakdown } from "@/domain/recognitionQuiz";
import { PatternRecognitionQuiz } from "@/components/patterns/PatternRecognitionQuiz";

function PatternRecognitionContent() {
  const { snapshot } = useDsa();
  const searchParams = useSearchParams();
  const initialTopicSlug = searchParams.get("topic") ?? "all";

  const stats = calculateRecognitionStats(
    snapshot.recognitionAttempts,
    snapshot.topicPatterns,
    snapshot.topics,
    snapshot.patterns
  );
  const breakdown = calculateDetailedRecognitionBreakdown(
    snapshot.recognitionAttempts,
    snapshot.patternRecognitionQuestions,
    snapshot.topics
  );

  return (
    <div className="space-y-5 pb-8 sm:space-y-8 sm:pb-12">
      <header className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4 sm:pb-6">
        <div className="min-w-0">
          <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent-secondary)] sm:mb-1.5 sm:text-xs">
            <Compass className="h-3.5 w-3.5" />
            <span>
              Mode A · {snapshot.patternRecognitionQuestions.length}-Challenge Assessment
            </span>
          </div>
          <h1 className="text-[26px] leading-tight text-[var(--text)] sm:text-4xl">
            Pattern Recognition
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-1.5 sm:text-base">
            Diagnose the underlying pattern from constraints and signals before revealing the
            solving approach.
          </p>
        </div>

        <div className="surface-panel flex w-full items-center justify-around gap-4 rounded-[10px] px-4 py-2.5 text-xs sm:w-auto sm:gap-6 sm:px-5 sm:py-3">
          <div>
            <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Accuracy</div>
            <div className="font-serif text-xl text-[var(--text)] sm:text-2xl">
              {stats.accuracyPercent}%
            </div>
          </div>
          <div className="h-7 w-px bg-[var(--border)] sm:h-8" />
          <div>
            <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">
              Correct / Total
            </div>
            <div className="font-serif text-xl text-[var(--accent)] sm:text-2xl">
              {stats.correctAttempts}/{stats.totalAttempts}
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <PatternRecognitionQuiz showFilters initialTopicSlug={initialTopicSlug} />
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="surface-panel rounded-[10px] p-5">
            <h2 className="text-lg text-[var(--text)]">Accuracy by Difficulty</h2>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {breakdown.byDifficulty.map((row) => (
                <div
                  key={row.difficulty}
                  className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-2.5"
                >
                  <div className="text-[11px] font-medium capitalize text-[var(--text-secondary)]">
                    {row.difficulty}
                  </div>
                  <div className="mt-0.5 font-serif text-lg text-[var(--text)]">
                    {row.attempts > 0 ? `${row.accuracyPercent}%` : "—"}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                    {row.correct}/{row.attempts}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-panel rounded-[10px] p-5">
            <h2 className="text-lg text-[var(--text)]">Topic Coverage &amp; Accuracy</h2>
            <ul className="mt-3 divide-y divide-[var(--border)] text-xs">
              {breakdown.byMainArea.map((grp) => (
                <li key={grp.groupKey} className="flex items-center justify-between py-2">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[var(--text)]">
                      {grp.groupTitle}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {grp.totalQuestions} MCQs available
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[var(--text-secondary)]">
                    {grp.attempts > 0 ? `${grp.correct}/${grp.attempts} (${grp.accuracyPercent}%)` : "Unattempted"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-panel rounded-[10px] p-5">
            <h2 className="text-lg text-[var(--text)]">Weak Patterns to Review</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Tracked independently from coding completion.
            </p>
            {stats.weakPatterns.length === 0 ? (
              <p className="mt-4 text-xs text-[var(--text-secondary)]">
                No misidentifications recorded yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border)] text-xs">
                {stats.weakPatterns.map((wp) => (
                  <li key={wp.topicPatternId} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-medium text-[var(--text)]">{wp.patternName}</div>
                      <div className="text-[var(--text-secondary)]">{wp.topicName}</div>
                    </div>
                    <span className="rounded bg-[var(--status-revision-bg)] px-2 py-0.5 font-mono text-[var(--status-revision-fg)]">
                      {wp.mistakes} miss{wp.mistakes > 1 ? "es" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function PatternRecognitionPage() {
  return (
    <Suspense
      fallback={
        <div className="surface-panel rounded-[12px] p-8 text-sm text-[var(--text-secondary)]">
          Loading pattern recognition challenges...
        </div>
      }
    >
      <PatternRecognitionContent />
    </Suspense>
  );
}
