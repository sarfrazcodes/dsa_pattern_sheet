"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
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
  const [selectedDayDate, setSelectedDayDate] = useState<string | null>(null);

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
    <div className="space-y-6 pb-8 sm:space-y-10 sm:pb-12">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-4 sm:gap-4 sm:pb-6">
        <div className="min-w-0">
          <p className="font-mono text-[11px] text-[var(--accent)] sm:text-xs">
            Personal Learning Profile
          </p>
          <h1 className="mt-1 truncate text-2xl text-[var(--text)] sm:text-4xl">
            {user ? profile?.displayName ?? user.email : "Guest Lab Profile"}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:mt-1.5 sm:text-sm">
            {user
              ? "Metrics scoped strictly to your authenticated account."
              : isConfigured
              ? "Sign in to persist mastery confirmations and progress across devices."
              : "Running in Local Demo Mode."}
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5">
          <Link
            href="/dashboard"
            className="btn-3d btn-3d-secondary min-h-[42px] px-3 py-2 text-xs sm:px-4"
          >
            Dashboard
          </Link>
          <Link
            href="/topics"
            className="btn-3d btn-3d-primary min-h-[42px] px-3 py-2 text-xs sm:px-4"
          >
            Explore Topics
          </Link>
        </div>
      </header>

      {/* 6 Core Overview Metrics */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <div className="surface-panel rounded-[10px] p-3.5 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Questions Solved</div>
          <div className="mt-1 font-serif text-2xl text-[var(--accent)] sm:mt-1.5 sm:text-3xl">
            {overview.totalSolved}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--text-secondary)] sm:mt-1 sm:text-[11px]">
            of {overview.totalQuestions} distinct
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Attempted</div>
          <div className="mt-1 font-serif text-2xl text-[var(--text)] sm:mt-1.5 sm:text-3xl">
            {overview.totalAttempted}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--text-secondary)] sm:mt-1 sm:text-[11px]">
            distinct engaged
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Patterns Practised</div>
          <div className="mt-1 font-serif text-2xl text-[var(--text)] sm:mt-1.5 sm:text-3xl">
            {overview.patternsPractised}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--text-secondary)] sm:mt-1 sm:text-[11px]">
            unique concepts
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Patterns Mastered</div>
          <div className="mt-1 font-serif text-2xl text-[var(--accent)] sm:mt-1.5 sm:text-3xl">
            {overview.patternsMastered}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--text-secondary)] sm:mt-1 sm:text-[11px]">
            {overview.masteryEligibleCount} awaiting confirm
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Needs Revision</div>
          <div className="mt-1 font-serif text-2xl text-[var(--accent-secondary)] sm:mt-1.5 sm:text-3xl">
            {overview.questionsRequiringRevision}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--text-secondary)] sm:mt-1 sm:text-[11px]">
            queued for review
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Overall Completion</div>
          <div className="mt-1 font-serif text-2xl text-[var(--text)] sm:mt-1.5 sm:text-3xl">
            {overview.overallCompletionPercent}%
          </div>
          <div className="mt-1.5 sm:mt-2">
            <ProgressBar percent={overview.overallCompletionPercent} />
          </div>
        </div>
      </section>

      {/* Nine Main Learning Areas Topic-Wise Progress */}
      <section className="space-y-3 sm:space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg text-[var(--text)] sm:text-2xl">
            <Layers className="h-4 w-4 text-[var(--accent)] sm:h-5 sm:w-5" />
            <span>Topic-Wise Progress (9 Main Areas)</span>
          </h2>
          <span className="font-mono text-[11px] text-[var(--text-secondary)] sm:text-xs">
            Distinct counts
          </span>
        </div>

        <div className="grid gap-2.5 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {nineGroups.map((group) => {
            const memberTopicIds = new Set(group.topics.map((t) => t.id));
            const areaPatterns = patternRows.filter((r) => memberTopicIds.has(r.topicId));
            const areaPractised = areaPatterns.filter(
              (r) => r.stats.solved + r.stats.attempted + r.stats.needsRevision > 0
            ).length;
            const areaMastered = areaPatterns.filter((r) => r.isMastered).length;

            return (
              <div key={group.def.slug} className="surface-panel space-y-2 rounded-[10px] p-3.5 sm:space-y-3 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-sm font-semibold text-[var(--text)] sm:text-base">
                    {group.def.numberLabel}. {group.def.name}
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[var(--accent)]">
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
      <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-12">
        <section className="surface-panel min-w-0 space-y-4 rounded-[10px] p-4 sm:p-6 lg:col-span-5">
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

        <section className="surface-panel min-w-0 space-y-4 rounded-[10px] p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg text-[var(--text)] sm:text-xl">
              <Flame className="h-5 w-5 text-[var(--accent-secondary)]" />
              <span>Activity &amp; Consistency (28 Days)</span>
            </h2>
            <div className="flex items-center gap-3 font-mono text-xs text-[var(--text-secondary)] sm:gap-4">
              <span>This week: {activity.weeklySolvedCount} solved</span>
              <span>Streak: {activity.currentStreakDays}d</span>
            </div>
          </div>

          <div className="grid grid-cols-14 gap-1 sm:gap-1.5">
            {activity.heatmapDays.map((day, idx) => {
              const isToday = idx === activity.heatmapDays.length - 1;
              const activeDay =
                selectedDayDate !== null
                  ? activity.heatmapDays.find((d) => d.date === selectedDayDate)
                  : activity.heatmapDays[activity.heatmapDays.length - 1];
              const isSelected = activeDay?.date === day.date;
              const intensity =
                day.totalActivity === 0
                  ? "bg-[var(--surface-2)] border border-[var(--border)]/50"
                  : day.totalActivity === 1
                  ? "bg-[var(--accent-soft)] border border-[var(--accent)]/40"
                  : day.totalActivity <= 3
                  ? "bg-[var(--accent)]/70 border border-[var(--accent)]"
                  : "bg-[var(--accent)] border border-[var(--accent)]";
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDayDate(day.date)}
                  aria-label={`${day.date}${isToday ? " (Today)" : ""}: ${day.solvedCount} solved, ${day.recognitionCount} recognition`}
                  aria-pressed={isSelected}
                  title={`${day.date}${isToday ? " (Today)" : ""}: ${day.solvedCount} solved · ${day.recognitionCount} recognition`}
                  className={`h-6 w-full rounded-[4px] transition-transform focus-visible:outline-none sm:h-6 ${intensity} ${
                    isSelected
                      ? "ring-2 ring-[var(--accent-secondary)] ring-offset-1 ring-offset-[var(--surface)]"
                      : isToday
                      ? "ring-1 ring-[var(--text-secondary)]/40"
                      : ""
                  }`}
                />
              );
            })}
          </div>

          {(() => {
            const todayKey = activity.heatmapDays[activity.heatmapDays.length - 1]?.date;
            const inspected =
              (selectedDayDate
                ? activity.heatmapDays.find((d) => d.date === selectedDayDate)
                : null) ?? activity.heatmapDays[activity.heatmapDays.length - 1];
            return (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                <div className="font-mono">
                  {inspected ? (
                    <span>
                      <strong className="text-[var(--text)]">
                        {inspected.date}
                        {inspected.date === todayKey ? " (Today)" : ""}
                      </strong>
                      {`: ${inspected.solvedCount} solved · ${inspected.recognitionCount} recognition`}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1.5 font-mono">
                  <span>Less</span>
                  <span className="h-3 w-3 rounded-[2px] border border-[var(--border)]/50 bg-[var(--surface-2)]" />
                  <span className="h-3 w-3 rounded-[2px] border border-[var(--accent)]/40 bg-[var(--accent-soft)]" />
                  <span className="h-3 w-3 rounded-[2px] bg-[var(--accent)]/70" />
                  <span className="h-3 w-3 rounded-[2px] bg-[var(--accent)]" />
                  <span>More</span>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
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
