"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type {
  Pattern,
  PatternRecognitionQuestion,
  RecognitionStatusFilter,
} from "@/domain/types";
import type { ChallengeStatusRecord } from "@/domain/recognitionQuiz";
import { DifficultyBadge, PlatformBadge } from "@/components/ui/Badges";

interface RecognitionHistoryListProps {
  challenges: PatternRecognitionQuestion[];
  statusMap: Map<string, ChallengeStatusRecord>;
  patterns: Pattern[];
  activeChallengeId: string | null;
  statusFilter: RecognitionStatusFilter;
  isGuest: boolean;
  onSelectForAttempt: (challengeId: string) => void;
  onToggleSolved: (challengeId: string, nextSolved: boolean) => Promise<void>;
}

const PAGE_BATCH = 20;

export function RecognitionHistoryList({
  challenges,
  statusMap,
  patterns,
  activeChallengeId,
  statusFilter,
  isGuest,
  onSelectForAttempt,
  onToggleSolved,
}: RecognitionHistoryListProps) {
  const [visibleLimit, setVisibleLimit] = useState(PAGE_BATCH);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const patternNameById = new Map(patterns.map((p) => [p.id, p.name]));

  const visibleItems = challenges.slice(0, visibleLimit);
  const remaining = Math.max(0, challenges.length - visibleItems.length);

  return (
    <section
      aria-label="Recognition Question History"
      className="surface-panel rounded-[12px] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div>
          <h2 className="font-serif text-lg text-[var(--text)] sm:text-xl">
            Recognition Question Bank ({challenges.length})
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Showing <span className="font-medium capitalize text-[var(--text)]">{statusFilter}</span>{" "}
            challenges under active Topic &amp; Pattern filters.
          </p>
        </div>
      </div>

      {challenges.length === 0 ? (
        <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
          No recognition MCQs match the selected filters.
        </div>
      ) : (
        <div className="mt-3 divide-y divide-[var(--border)]">
          {visibleItems.map((q) => {
            const st = statusMap.get(q.id);
            const attemptCount = st?.attemptCount ?? 0;
            const isActive = activeChallengeId === q.id;
            const isExpanded = expandedHistoryId === q.id;

            return (
              <div
                key={q.id}
                className={`py-3 transition-colors first:pt-1 last:pb-1 ${
                  isActive ? "bg-[var(--accent-soft)]/35 -mx-2 rounded-[8px] px-2" : ""
                }`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                        {q.topicName}
                      </span>
                      <span className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                        {q.correctPatternName}
                      </span>
                      <PlatformBadge platform={q.platform} />
                      <DifficultyBadge
                        difficulty={q.difficulty}
                        codeforcesRating={q.codeforcesRating}
                      />
                    </div>

                    <div className="text-sm font-medium text-[var(--text)]">{q.title}</div>
                    <p className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                      {q.promptScenario}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
                      {attemptCount === 0 ? (
                        <span className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[var(--text-secondary)]">
                          Unattempted
                        </span>
                      ) : (
                        <>
                          <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[var(--text)]">
                            {attemptCount} attempt{attemptCount > 1 ? "s" : ""}
                          </span>
                          {st?.isLatestCorrect ? (
                            <span className="inline-flex items-center gap-1 rounded border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-2 py-0.5 font-medium text-[var(--status-solved-fg)]">
                              <CheckCircle2 className="h-3 w-3" />
                              Latest: Correct
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-2 py-0.5 font-medium text-[var(--status-revision-fg)]">
                              <XCircle className="h-3 w-3" />
                              Latest: Incorrect
                            </span>
                          )}
                        </>
                      )}

                      {st?.isSolved ? (
                        <span className="inline-flex items-center gap-1 rounded border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2 py-0.5 font-medium text-[var(--accent)]">
                          <CheckCircle2 className="h-3 w-3" />
                          Solved
                        </span>
                      ) : null}

                      {st?.lastAttemptedAt ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--text-secondary)]">
                          <Clock className="h-3 w-3" />
                          {new Date(st.lastAttemptedAt).toLocaleDateString()}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {attemptCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => setExpandedHistoryId(isExpanded ? null : q.id)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
                      >
                        <span>History</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </button>
                    ) : null}

                    {!isGuest && (st?.isLatestCorrect || st?.isSolved) ? (
                      <button
                        type="button"
                        onClick={() => void onToggleSolved(q.id, !st?.isSolved)}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          st?.isSolved
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{st?.isSolved ? "Solved ✓" : "Mark Solved"}</span>
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onSelectForAttempt(q.id)}
                      className="btn-3d btn-3d-secondary inline-flex min-h-[34px] items-center gap-1 px-3 py-1 text-[11px]"
                    >
                      {attemptCount > 0 ? (
                        <>
                          <RotateCcw className="h-3 w-3" />
                          <span>Reattempt</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" />
                          <span>Attempt</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && st && st.attempts.length > 0 ? (
                  <div className="mt-2.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
                    <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Attempt History ({st.attempts.length})
                    </div>
                    <ul className="space-y-1 text-xs">
                      {st.attempts.map((a, idx) => {
                        const guessName =
                          patternNameById.get(a.guessedPatternId) ?? "Selected pattern";
                        const num = a.attemptNumber ?? st.attempts.length - idx;
                        return (
                          <li
                            key={a.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded bg-[var(--surface)] px-2.5 py-1.5"
                          >
                            <span className="flex items-center gap-1.5">
                              {a.isCorrect ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-solved-fg)]" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5 text-[var(--status-revision-fg)]" />
                              )}
                              <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                                Attempt #{num}
                              </span>
                              <span className="font-medium text-[var(--text)]">
                                {a.isCorrect ? "Correct" : "Incorrect"}
                              </span>
                              <span className="text-[var(--text-secondary)]">· {guessName}</span>
                            </span>
                            <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                              {new Date(a.attemptedAt).toLocaleString()}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {remaining > 0 ? (
        <div className="mt-4 flex justify-center border-t border-[var(--border)] pt-3">
          <button
            type="button"
            onClick={() => setVisibleLimit((n) => n + PAGE_BATCH)}
            className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
          >
            Show {Math.min(PAGE_BATCH, remaining)} more ({remaining} remaining)
          </button>
        </div>
      ) : null}
    </section>
  );
}
