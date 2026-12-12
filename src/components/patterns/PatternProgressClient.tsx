"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateTopicPatternProgress } from "@/domain/progress";
import { calculatePatternProgressRows } from "@/domain/profileMetrics";
import { ProgressBar, DifficultyBadge } from "@/components/ui/Badges";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";

interface PatternProgressClientProps {
  topicPatternId: string;
  topicSlug: string;
  patternSlug: string;
  patternName: string;
  topicName: string;
}

export function PatternProgressClient({
  topicPatternId,
  topicSlug,
  patternSlug,
  patternName,
  topicName,
}: PatternProgressClientProps) {
  const {
    snapshot,
    isGuest,
    loadState,
    loadError,
    retryLoad,
    confirmPatternMastery,
    revokePatternMastery,
  } = useDsa();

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

  const patternQuestions = useMemo(() => {
    const assigns = snapshot.assignments
      .filter((a) => a.topicPatternId === resolvedTopicPatternId)
      .sort((a, b) => a.progressionOrder - b.progressionOrder);
    const qMap = new Map(snapshot.questions.map((q) => [q.id, q]));
    const seen = new Set<string>();
    const out = [];
    for (const a of assigns) {
      if (seen.has(a.questionId)) continue;
      const q = qMap.get(a.questionId);
      if (q && q.isPublished) {
        seen.add(q.id);
        out.push(q);
      }
    }
    return out;
  }, [snapshot.assignments, snapshot.questions, resolvedTopicPatternId]);

  const stats = useMemo(
    () =>
      calculateTopicPatternProgress(
        resolvedTopicPatternId,
        snapshot.assignments,
        snapshot.questions,
        snapshot.progressByQuestionId
      ),
    [resolvedTopicPatternId, snapshot.assignments, snapshot.questions, snapshot.progressByQuestionId]
  );

  const masteryRow = useMemo(() => {
    const rows = calculatePatternProgressRows(snapshot);
    return rows.find((r) => r.topicPatternId === resolvedTopicPatternId) ?? null;
  }, [snapshot, resolvedTopicPatternId]);

  const recognitionStats = useMemo(() => {
    const attempts = snapshot.recognitionAttempts.filter(
      (a) => a.expectedTopicPatternId === resolvedTopicPatternId
    );
    const correct = attempts.filter((a) => a.isCorrect).length;
    return {
      total: attempts.length,
      correct,
      accuracy: attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : 0,
    };
  }, [snapshot.recognitionAttempts, resolvedTopicPatternId]);

  const recentQuestions = useMemo(() => {
    return patternQuestions
      .map((q) => ({ q, prog: snapshot.progressByQuestionId[q.id] }))
      .filter((item) => Boolean(item.prog && item.prog.status !== "not_started"))
      .sort((a, b) => (b.prog?.updatedAt ?? "").localeCompare(a.prog?.updatedAt ?? ""))
      .slice(0, 6);
  }, [patternQuestions, snapshot.progressByQuestionId]);

  const annotatedQuestions = useMemo(() => {
    return patternQuestions
      .map((q) => ({ q, prog: snapshot.progressByQuestionId[q.id] }))
      .filter(
        (item) =>
          Boolean(item.prog?.personalNotes?.trim()) || Boolean(item.prog?.mistakes?.trim())
      );
  }, [patternQuestions, snapshot.progressByQuestionId]);

  if (loadState === "loading") {
    return (
      <div className="min-h-[300px]">
        <DsaLoadingState label="Loading your pattern progress..." variant="cards" count={4} delayMs={0} />
      </div>
    );
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const progressPath = `/patterns/${topicSlug}/${patternSlug}/progress`;
  const practicePath = `/patterns/${topicSlug}/${patternSlug}/practice`;

  if (isGuest) {
    return (
      <div className="surface-panel rounded-[12px] p-6 text-center sm:p-10">
        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="text-xl text-[var(--text)] sm:text-2xl">
          Sign in to track {patternName} progress
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--text-secondary)]">
          Once signed in, this page shows your solved and attempted counts, revision queue items,
          recognition drill accuracy, mastery confirmation, and saved notes for {patternName} in{" "}
          {topicName} ({patternQuestions.length} problems available).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/login?redirect=${encodeURIComponent(progressPath)}`}
            className="btn-3d btn-3d-primary px-5 py-2.5 text-sm"
          >
            <span>Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href={practicePath} className="btn-3d btn-3d-secondary px-5 py-2.5 text-sm">
            <Target className="h-4 w-4" />
            <span>Preview {patternQuestions.length} Practice Problems</span>
          </Link>
        </div>
      </div>
    );
  }

  const unattempted = Math.max(0, stats.total - stats.solved - stats.attempted - stats.needsRevision);

  return (
    <div className="space-y-6">
      {/* User-specific counts */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
        <div className="surface-panel rounded-[10px] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Solved</div>
          <div className="mt-1 font-serif text-2xl text-[var(--accent)]">
            {stats.solved}/{stats.total}
          </div>
        </div>
        <div className="surface-panel rounded-[10px] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Attempted</div>
          <div className="mt-1 font-serif text-2xl text-[var(--accent-secondary)]">
            {stats.attempted}
          </div>
        </div>
        <div className="surface-panel rounded-[10px] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Unattempted</div>
          <div className="mt-1 font-serif text-2xl text-[var(--text)]">{unattempted}</div>
        </div>
        <div className="surface-panel rounded-[10px] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Needs Revision</div>
          <div className="mt-1 font-serif text-2xl text-[var(--status-revision-fg)]">
            {stats.needsRevision}
          </div>
        </div>
        <div className="surface-panel col-span-2 flex flex-col justify-center rounded-[10px] p-4 sm:col-span-1">
          <ProgressBar percent={stats.completionPercent} label="Completion" />
        </div>
      </section>

      {/* Mastery Status & Pattern Recognition */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="surface-panel flex flex-col justify-between gap-4 rounded-[10px] p-5">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
              <ShieldCheck className="h-4 w-4" />
              <span>Pattern Mastery</span>
            </div>
            <h2 className="mt-1.5 text-lg text-[var(--text)] sm:text-xl">
              {masteryRow?.isMastered
                ? "Mastery Confirmed"
                : masteryRow?.isEligible
                ? "Eligible for Mastery Confirmation"
                : "In Progress"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Eligibility requires ≥ 80% solved and ≥ 5 distinct questions solved (or 100% if fewer
              than 5 exist).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {masteryRow?.isEligible && !masteryRow.isMastered ? (
              <button
                type="button"
                onClick={() => confirmPatternMastery(resolvedTopicPatternId)}
                className="btn-3d btn-3d-primary px-4 py-2 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Confirm Mastery</span>
              </button>
            ) : masteryRow?.isMastered ? (
              <button
                type="button"
                onClick={() => revokePatternMastery(resolvedTopicPatternId)}
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--status-solved-fg)]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Confirmed (Undo)</span>
              </button>
            ) : null}
            <Link href={practicePath} className="btn-3d btn-3d-secondary px-4 py-2 text-xs">
              <span>Practise Remaining ({Math.max(0, stats.total - stats.solved)})</span>
            </Link>
          </div>
        </section>

        <section className="surface-panel flex flex-col justify-between gap-4 rounded-[10px] p-5">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-secondary)]">
              <Compass className="h-4 w-4" />
              <span>Pattern Recognition Accuracy</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-3xl text-[var(--text)]">
                {recognitionStats.total > 0 ? `${recognitionStats.accuracy}%` : "—"}
              </span>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {recognitionStats.correct}/{recognitionStats.total} recognition attempts
              </span>
            </div>
          </div>
          <div>
            <Link
              href={`/pattern-recognition?topic=${encodeURIComponent(topicSlug)}`}
              className="btn-3d btn-3d-secondary inline-flex px-4 py-2 text-xs"
            >
              <span>Practise {topicName} Recognition Drills</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>

      {/* Recent Activity & Notes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="surface-panel rounded-[10px] p-5">
          <h2 className="flex items-center gap-2 text-lg text-[var(--text)]">
            <RotateCcw className="h-4 w-4 text-[var(--accent)]" />
            <span>Recent Activity</span>
          </h2>
          {recentQuestions.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--text-secondary)] sm:text-sm">
              No attempts recorded on {patternName} yet. Open Practice Questions to begin.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border)]">
              {recentQuestions.map(({ q, prog }) => (
                <li key={q.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[var(--text)]">{q.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[var(--text-secondary)]">
                      <DifficultyBadge difficulty={q.difficulty} />
                      <span className="font-mono">{prog?.status.replace("_", " ")}</span>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[var(--text-secondary)]">
                    {prog?.updatedAt ? prog.updatedAt.slice(0, 10) : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-panel rounded-[10px] p-5">
          <h2 className="flex items-center gap-2 text-lg text-[var(--text)]">
            <FileText className="h-4 w-4 text-[var(--accent-secondary)]" />
            <span>Saved Notes &amp; Mistakes ({annotatedQuestions.length})</span>
          </h2>
          {annotatedQuestions.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--text-secondary)] sm:text-sm">
              Add personal notes or mistake logs from any problem card on the Practice page.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {annotatedQuestions.slice(0, 5).map(({ q, prog }) => (
                <li
                  key={q.id}
                  className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs"
                >
                  <div className="font-semibold text-[var(--text)]">{q.title}</div>
                  {prog?.personalNotes?.trim() ? (
                    <p className="mt-1 text-[var(--text-secondary)]">
                      <strong className="text-[var(--text)]">Note:</strong> {prog.personalNotes}
                    </p>
                  ) : null}
                  {prog?.mistakes?.trim() ? (
                    <p className="mt-1 text-[var(--status-revision-fg)]">
                      <strong>Mistake:</strong> {prog.mistakes}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
