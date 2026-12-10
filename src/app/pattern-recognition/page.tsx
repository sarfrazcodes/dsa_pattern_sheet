"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Compass } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateRecognitionStats } from "@/domain/progress";
import { calculateDetailedRecognitionBreakdown } from "@/domain/recognitionQuiz";
import { PatternRecognitionQuiz } from "@/components/patterns/PatternRecognitionQuiz";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";

function PatternRecognitionContent() {
  const { snapshot, isGuest, loadState, loadError, retryLoad } = useDsa();
  const searchParams = useSearchParams();
  const initialTopicSlug = searchParams.get("topic") ?? "all";
  const progressByChallengeId = snapshot.recognitionProgressByChallengeId ?? {};

  const stats = calculateRecognitionStats(
    snapshot.recognitionAttempts,
    snapshot.topicPatterns,
    snapshot.topics,
    snapshot.patterns,
    progressByChallengeId
  );
  const breakdown = calculateDetailedRecognitionBreakdown(
    snapshot.recognitionAttempts,
    snapshot.patternRecognitionQuestions,
    snapshot.topics,
    progressByChallengeId,
    snapshot.patterns
  );

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const patternBreakdownWithAttempts = breakdown.byPattern.filter((p) => p.attempts > 0);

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
            solving approach. Starts from your unattempted questions automatically.
          </p>
        </div>

        <div className="surface-panel grid w-full grid-cols-2 gap-3 rounded-[10px] px-4 py-2.5 text-xs sm:flex sm:w-auto sm:items-center sm:gap-5 sm:px-5 sm:py-3">
          <div>
            <div className="text-[11px] text-[var(--text-secondary)]">Attempt Accuracy</div>
            <div className="font-serif text-xl text-[var(--text)] sm:text-2xl">
              {isGuest ? "0%" : `${breakdown.overallAccuracyPercent}%`}
            </div>
            <div className="font-mono text-[10px] text-[var(--text-secondary)]">
              {isGuest ? "0/0" : `${breakdown.correctAttempts}/${breakdown.totalAttempts}`} tries
            </div>
          </div>
          <div className="hidden h-8 w-px bg-[var(--border)] sm:block" />
          <div>
            <div className="text-[11px] text-[var(--text-secondary)]">Questions Attempted</div>
            <div className="font-serif text-xl text-[var(--accent)] sm:text-2xl">
              {isGuest ? 0 : breakdown.uniqueAttempted}/{breakdown.totalQuestions}
            </div>
            <div className="font-mono text-[10px] text-[var(--text-secondary)]">
              {isGuest ? breakdown.totalQuestions : breakdown.unattemptedCount} left
            </div>
          </div>
          <div className="hidden h-8 w-px bg-[var(--border)] sm:block" />
          <div>
            <div className="text-[11px] text-[var(--text-secondary)]">Latest Correct / Miss</div>
            <div className="font-serif text-xl text-[var(--text)] sm:text-2xl">
              {isGuest ? 0 : breakdown.latestCorrectCount} /{" "}
              <span className="text-[var(--status-revision-fg)]">
                {isGuest ? 0 : breakdown.latestIncorrectCount}
              </span>
            </div>
            <div className="font-mono text-[10px] text-[var(--text-secondary)]">
              {isGuest ? 0 : breakdown.solvedCount} marked solved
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
                    {row.correct}/{row.attempts} tries
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                    {row.uniqueAttempted}/{row.totalQuestions} done
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-panel rounded-[10px] p-5">
            <h2 className="text-lg text-[var(--text)]">Topic Coverage &amp; Accuracy</h2>
            <ul className="mt-3 divide-y divide-[var(--border)] text-xs">
              {breakdown.byMainArea.map((grp) => (
                <li key={grp.groupKey} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[var(--text)]">
                      {grp.groupTitle}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {grp.uniqueAttempted}/{grp.totalQuestions} attempted · {grp.solvedCount} solved
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[var(--text-secondary)]">
                    {grp.attempts > 0
                      ? `${grp.correct}/${grp.attempts} (${grp.accuracyPercent}%)`
                      : "Unattempted"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-panel rounded-[10px] p-5">
            <h2 className="text-lg text-[var(--text)]">Pattern Accuracy</h2>
            {patternBreakdownWithAttempts.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Submit pattern recognition answers to view per-pattern accuracy.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border)] text-xs">
                {patternBreakdownWithAttempts.slice(0, 10).map((pat) => (
                  <li
                    key={pat.topicPatternId}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[var(--text)]">
                        {pat.patternName}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {pat.topicName} · {pat.uniqueAttempted}/{pat.totalQuestions} MCQs
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--text)]">
                      {pat.accuracyPercent}% ({pat.correct}/{pat.attempts})
                    </span>
                  </li>
                ))}
              </ul>
            )}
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
                {stats.weakPatterns.slice(0, 8).map((wp) => (
                  <li key={wp.topicPatternId} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-medium text-[var(--text)]">{wp.patternName}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {wp.topicName}
                      </div>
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
        <DsaLoadingState label="Loading pattern recognition workspace..." variant="cards" count={3} />
      }
    >
      <PatternRecognitionContent />
    </Suspense>
  );
}
