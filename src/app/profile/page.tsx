"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useDsa } from "@/context/DsaContext";
import {
  calculateAchievements,
  calculateActivitySummary,
  calculatePatternProgressRows,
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
        label="Synchronising profile..."
        variant="cards"
        count={4}
      />
    );
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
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
            Personal Profile
          </p>
          <h1 className="mt-1 truncate text-2xl text-[var(--text)] sm:text-4xl">
            {user ? profile?.displayName ?? user.email : "Guest Lab Profile"}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:mt-1.5 sm:text-sm">
            {user
              ? "Your account milestones, pattern mastery confirmations, and badges."
              : isConfigured
              ? "Sign in to persist mastery confirmations and progress across devices."
              : "Running in Local Demo Mode."}
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5">
          <Link
            href="/dashboard"
            className="btn-3d btn-3d-primary min-h-[42px] px-3 py-2 text-xs sm:px-4"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>View Dashboard</span>
          </Link>
          <Link
            href="/settings"
            className="btn-3d btn-3d-secondary min-h-[42px] px-3 py-2 text-xs sm:px-4"
          >
            Settings
          </Link>
        </div>
      </header>

      {/* Compact Profile Highlights */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="surface-panel rounded-[10px] p-4 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Current Streak</div>
          <div className="mt-1 font-serif text-2xl text-[var(--accent-secondary)] sm:text-3xl">
            {activity.currentStreakDays}d
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {activity.weeklySolvedCount} solved this week
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-4 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Patterns Mastered</div>
          <div className="mt-1 font-serif text-2xl text-[var(--accent)] sm:text-3xl">
            {overview.patternsMastered}
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {overview.masteryEligibleCount} awaiting confirmation
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-4 sm:p-5">
          <div className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Achievements</div>
          <div className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">
            {unlockedCount}/{achievements.length}
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            milestones unlocked
          </div>
        </div>
      </section>

      {/* Dashboard Analytics Callout */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)]/60 px-4 py-3 text-xs sm:text-sm">
        <span className="text-[var(--text-secondary)]">
          Question totals, topic progress, platform breakdown, and your 28-day contribution graph live on the Dashboard.
        </span>
        <Link
          href="/dashboard"
          className="font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
        >
          Open Dashboard →
        </Link>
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
                <span className="text-sm font-semibold text-[var(--text)]">{ach.title}</span>
                <span className="font-mono text-[11px] text-[var(--accent)]">
                  {ach.unlocked ? "Unlocked" : "Locked"}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{ach.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pattern Mastery Confirmations */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-2xl text-[var(--text)]">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
              <span>Pattern Mastery Confirmations</span>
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
    </div>
  );
}
