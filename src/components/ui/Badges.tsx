"use client";

import React from "react";
import { Lock } from "lucide-react";
import type { Difficulty, Platform, ProgressStatus } from "@/domain/types";

export function DifficultyBadge({
  difficulty,
  codeforcesRating,
}: {
  difficulty: Difficulty;
  codeforcesRating?: number | null;
}) {
  const styles: Record<Difficulty, string> = {
    beginner: "bg-[var(--surface-2)] text-[var(--accent)] border-[var(--border)]",
    easy: "bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)] border-[var(--status-solved-border)]",
    medium: "bg-[var(--status-attempted-bg)] text-[var(--status-attempted-fg)] border-[var(--status-attempted-border)]",
    hard: "bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)] border-[var(--status-revision-border)]",
  };

  const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-0.5 text-xs font-medium ${styles[difficulty]}`}
    >
      <span>{label}</span>
      {codeforcesRating ? <span className="font-mono text-[11px] opacity-85">{codeforcesRating}</span> : null}
    </span>
  );
}

export function PlatformBadge({ platform }: { platform: Platform }) {
  const labels: Record<Platform, string> = {
    leetcode: "LeetCode",
    codeforces: "Codeforces",
    codechef: "CodeChef",
    geeksforgeeks: "GeeksforGeeks",
  };
  return (
    <span className="inline-flex items-center rounded-[5px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-xs font-medium text-[var(--text)]">
      {labels[platform]}
    </span>
  );
}

export function StatusSelect({
  value,
  onChange,
  ariaLabel = "Question completion status",
  locked = false,
  onLockedClick,
}: {
  value: ProgressStatus;
  onChange: (next: ProgressStatus) => void;
  ariaLabel?: string;
  locked?: boolean;
  onLockedClick?: () => void;
}) {
  const ringClass: Record<ProgressStatus, string> = {
    not_started: "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]",
    attempted:
      "border-[var(--status-attempted-border)] bg-[var(--status-attempted-bg)] text-[var(--status-attempted-fg)]",
    solved:
      "border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]",
    needs_revision:
      "border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]",
  };

  const labelMap: Record<ProgressStatus, string> = {
    not_started: "Not Started",
    attempted: "Attempted",
    solved: "Solved",
    needs_revision: "Needs Revision",
  };

  if (locked) {
    return (
      <button
        type="button"
        aria-label={`${ariaLabel} (sign in required)`}
        title="Sign in to track problem status"
        onClick={onLockedClick}
        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs font-medium opacity-85 transition-colors hover:border-[var(--accent)] hover:text-[var(--text)] md:min-h-[30px] ${ringClass[value]}`}
      >
        <Lock className="h-3 w-3 shrink-0" />
        <span>{labelMap[value]}</span>
      </button>
    );
  }

  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as ProgressStatus)}
      className={`min-h-[38px] rounded-[6px] border px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 md:min-h-[30px] ${ringClass[value]}`}
    >
      <option value="not_started">Not Started</option>
      <option value="attempted">Attempted</option>
      <option value="solved">Solved</option>
      <option value="needs_revision">Needs Revision</option>
    </select>
  );
}

export function ProgressBar({
  percent,
  label,
}: {
  percent: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="w-full">
      {label ? (
        <div className="mb-1 flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>{label}</span>
          <span className="font-mono text-[var(--text)]">{clamped}%</span>
        </div>
      ) : null}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
