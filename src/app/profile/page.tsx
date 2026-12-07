"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useDsa } from "@/context/DsaContext";
import { buildNineMainCurriculumGroups } from "@/domain/curriculumHierarchy";
import {
  calculateAchievements,
  calculateActivitySummary,
  calculatePatternProgressRows,
  calculatePlatformBreakdown,
  calculateProfileOverview,
  type PatternMasteryFilterStatus,
} from "@/domain/profileMetrics";
import { ProgressBar } from "@/components/ui/Badges";
import { DsaEmptyState, DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";

type FilterTab = "all" | PatternMasteryFilterStatus;

export default function ProfilePage() {
  const { user, profile, isConfigured } = useAuth();
  const {
    snapshot,
    loadState,
    loadError,
    retryLoad,
    confirmPatternMastery,
    revokePatternMastery,
  } = useDsa();

  const [patternFilter, setPatternFilter] = useState<FilterTab>("all");

  const localTimeZone = useMemo(
    () =>
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : undefined,
    []
  );

  const overview = useMemo(() => calculateProfileOverview(snapshot), [snapshot]);
  const patternRows = useMemo(() => calculatePatternProgressRows(snapshot), [snapshot]);
  const platformRows = useMemo(() => calculatePlatformBreakdown(snapshot), [snapshot]);
  const nineGroups = useMemo(
    () =>
      buildNineMainCurriculumGroups({
        topics: snapshot.topics,
        patterns: snapshot.patterns,
        topicPatterns: snapshot.topicPatterns,
        assignments: snapshot.assignments,
        questions: snapshot.questions,
        progressByQuestionId: snapshot.progressByQuestionId,
      }),
    [snapshot]
  );
  const activity = useMemo(
    () => calculateActivitySummary(snapshot, { timeZone: localTimeZone }),
    [snapshot, localTimeZone]
  );
  const achievements = useMemo(
    () => calculateAchievements(snapshot, overview),
    [snapshot, overview]
  );

  if (loadState === "loading") {
    return (
      <DsaLoadingState
        label="Synchronising learning progress..."
        variant="cards"
        count={6}
      />
    );
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const filteredPatterns =
    patternFilter === "all"
      ? patternRows
      : patternRows.filter((row) => row.status === patternFilter);

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="font-mono text-xs text-[var(--accent)]">Personal Learning Profile</p>
          <h1 className="mt-1 text-4xl text-[var(--text)]">
            {user ? profile?.displayName ?? user.email : "Guest Lab Profile"}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            {user
              ? "Metrics scoped strictly to your authenticated account."
              : isConfigured
              ? "Sign in to persist mastery confirmations and progress across devices."
              : "Running in Local Demo Mode."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/dashboard" className="btn-3d btn-3d-secondary px-4 py-2 text-xs">
            Overview Dashboard
          </Link>
          <Link href="/topics" className="btn-3d btn-3d-primary px-4 py-2 text-xs">
            Explore Curriculum
          </Link>
        </div>
      </header>

      {/* 6 Core Overview Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="surface-panel rounded-[10px] p-5">
          <div className="text-xs text-[var(--text-secondary)]">Questions Solved</div>
          <div className="mt-1.5 font-serif text-3xl text-[var(--accent)]">
            {overview.totalSolved}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
            of {overview.totalQuestions} distinct
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-5">
          <div className="text-xs text-[var(--text-secondary)]">Questions Attempted</div>
          <div className="mt-1.5 font-serif text-3xl text-[var(--text)]">
            {overview.totalAttempted}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
            distinct engaged
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-5">
          <div className="text-xs text-[var(--text-secondary)]">Patterns Practised</div>
          <div className="mt-1.5 font-serif text-3xl text-[var(--text)]">
            {overview.patternsPractised}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
            unique concepts
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-5">
          <div className="text-xs text-[var(--text-secondary)]">Patterns Mastered</div>
          <div className="mt-1.5 font-serif text-3xl text-[var(--accent)]">
            {overview.patternsMastered}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
            {overview.masteryEligibleCount} awaiting confirm
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-5">
          <div className="text-xs text-[var(--text-secondary)]">Needs Revision</div>
          <div className="mt-1.5 font-serif text-3xl text-[var(--accent-secondary)]">
            {overview.questionsRequiringRevision}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
            queued for review
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-5">
          <div className="text-xs text-[var(--text-secondary)]">Overall Completion</div>
          <div className="mt-1.5 font-serif text-3xl text-[var(--text)]">
            {overview.overallCompletionPercent}%
          </div>
          <div className="mt-2">
            <ProgressBar percent={overview.overallCompletionPercent} />
          </div>
        </div>
      </section>

      {/* Nine Main Learning Areas Topic-Wise Progress */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="flex items-center gap-2 text-2xl text-[var(--text)]">
            <Layers className="h-5 w-5 text-[var(--accent)]" />
            <span>Topic-Wise Progress (9 Main Areas)</span>
          </h2>
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            Distinct question counts
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {nineGroups.map((group) => {
            const memberTopicIds = new Set(group.topics.map((t) => t.id));
            const areaPatterns = patternRows.filter((r) => memberTopicIds.has(r.topicId));
            const areaPractised = areaPatterns.filter(
              (r) => r.stats.solved + r.stats.attempted + r.stats.needsRevision > 0
            ).length;
            const areaMastered = areaPatterns.filter((r) => r.isMastered).length;

            return (
              <div key={group.def.slug} className="surface-panel rounded-[10px] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold text-[var(--text)]">
                    {group.def.numberLabel}. {group.def.name}
                  </div>
                  <span className="font-mono text-xs text-[var(--accent)]">
                    {group.stats.completionPercent}%
                  </span>
                </div>
                <ProgressBar percent={group.stats.completionPercent} />
                <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
                  <span>
                    {group.stats.solved}/{group.stats.total} solved
                  </span>
                  <span>
                    {areaPractised} practised · {areaMastered} mastered
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pattern-Wise Progress & Mastery Confirmation */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-2xl text-[var(--text)]">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
              <span>Pattern-Wise Progress &amp; Mastery</span>
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Mastery eligibility: ≥ 80% solved and ≥ 5 distinct questions solved (or 100% if fewer
              than 5 exist), plus your confirmation.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-1 text-xs">
            {(
              [
                { id: "all", label: "All" },
                { id: "not_started", label: "Not Started" },
                { id: "practicing", label: "Practicing" },
                { id: "mastery_eligible", label: "Mastery Eligible" },
                { id: "mastered", label: "Mastered" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPatternFilter(tab.id)}
                className={`rounded-[6px] px-3 py-1.5 font-medium transition-colors ${
                  patternFilter === tab.id
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredPatterns.length === 0 ? (
          <DsaEmptyState
            title="No patterns in this filter"
            description="Adjust the filter above or start solving questions in a pattern module."
          />
        ) : (
          <div className="surface-panel divide-y divide-[var(--border)] rounded-[10px]">
            {filteredPatterns.map((row) => (
              <div
                key={row.topicPatternId}
                className="flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/patterns/${row.topicSlug}/${row.patternSlug}`}
                      className="font-semibold text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      {row.patternName}
                    </Link>
                    <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      {row.topicName}
                    </span>
                    {row.isMastered ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                        <CheckCircle2 className="h-3 w-3" />
                        Mastered
                      </span>
                    ) : row.isEligible ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-secondary-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-secondary)]">
                        <Sparkles className="h-3 w-3" />
                        Mastery Eligible
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                    Total: {row.stats.total} · Attempted: {row.stats.attempted} · Solved:{" "}
                    {row.stats.solved} ({row.stats.completionPercent}%)
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 lg:w-72 lg:justify-end">
                  <div className="w-36">
                    <ProgressBar percent={row.stats.completionPercent} />
                  </div>
                  {row.isEligible && !row.isMastered ? (
                    <button
                      type="button"
                      onClick={() => confirmPatternMastery(row.topicPatternId)}
                      className="btn-3d btn-3d-primary px-3 py-1.5 text-xs"
                    >
                      Confirm Mastery
                    </button>
                  ) : row.isMastered ? (
                    <button
                      type="button"
                      onClick={() => revokePatternMastery(row.topicPatternId)}
                      className="rounded-[6px] border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text)]"
                    >
                      Confirmed
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Platform Breakdown & Activity */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="surface-panel rounded-[10px] p-6 lg:col-span-5 space-y-4">
          <h2 className="flex items-center gap-2 text-xl text-[var(--text)]">
            <Target className="h-5 w-5 text-[var(--accent)]" />
            <span>Platform Breakdown</span>
          </h2>
          <div className="space-y-4">
            {platformRows.map((p) => (
              <div key={p.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text)]">{p.label}</span>
                  <span className="font-mono text-[var(--text-secondary)]">
                    {p.solved}/{p.total} solved ({p.completionPercent}%)
                  </span>
                </div>
                <ProgressBar percent={p.completionPercent} />
              </div>
            ))}
          </div>
        </section>

        <section className="surface-panel rounded-[10px] p-6 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xl text-[var(--text)]">
              <Flame className="h-5 w-5 text-[var(--accent-secondary)]" />
              <span>Activity &amp; Consistency (28 Days)</span>
            </h2>
            <div className="flex items-center gap-4 font-mono text-xs text-[var(--text-secondary)]">
              <span>This week: {activity.weeklySolvedCount} solved</span>
              <span>Streak: {activity.currentStreakDays}d</span>
            </div>
          </div>

          <div className="grid grid-cols-14 gap-1.5 sm:grid-cols-14">
            {activity.heatmapDays.map((day) => {
              const intensity =
                day.solvedCount === 0
                  ? "bg-[var(--surface-2)]"
                  : day.solvedCount === 1
                  ? "bg-[var(--accent-soft)] border border-[var(--accent)]/40"
                  : "bg-[var(--accent)]";
              return (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.solvedCount} solved`}
                  className={`h-5 rounded-[4px] ${intensity}`}
                />
              );
            })}
          </div>

          <div className="grid gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
                Recent Solved
              </div>
              {activity.recentSolved.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  No solved questions recorded yet.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {activity.recentSolved.slice(0, 5).map(({ question, solvedAt }) => (
                    <li key={question.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[var(--text)]">{question.title}</span>
                      <span className="shrink-0 font-mono text-[11px] text-[var(--text-secondary)]">
                        {solvedAt.slice(0, 10)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                <span>Recent Recognition Attempts</span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <RotateCcw className="h-3 w-3" />
                  {activity.revisionWorkload} due
                </span>
              </div>
              {activity.recentAttempts.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  No recognition attempts yet.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {activity.recentAttempts.slice(0, 5).map(({ attempt, questionTitle }) => (
                    <li key={attempt.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[var(--text)]">{questionTitle}</span>
                      <span
                        className={`shrink-0 font-mono text-[11px] ${
                          attempt.isCorrect
                            ? "text-[var(--accent)]"
                            : "text-[var(--accent-secondary)]"
                        }`}
                      >
                        {attempt.isCorrect ? "Correct" : "Review"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Achievements */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-2xl text-[var(--text)]">
          <Award className="h-5 w-5 text-[var(--accent)]" />
          <span>Achievements</span>
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`surface-panel rounded-[10px] p-4 ${
                ach.unlocked ? "border-[var(--accent)]/50" : "opacity-60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[var(--text)]">{ach.title}</span>
                <span className="font-mono text-[11px] text-[var(--accent)]">
                  {ach.unlocked ? "Unlocked" : "Locked"}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{ach.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
