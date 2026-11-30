"use client";

import React from "react";
import type { Difficulty, Platform, ProgressStatus } from "@/domain/types";

export function DifficultyBadge({
  difficulty,
  codeforcesRating,
}: {
  difficulty: Difficulty;
  codeforcesRating?: number | null;
}) {
  const styles: Record<Difficulty, string> = {
    beginner: "bg-[#F2EFE7] text-[#4A5F47] border-[#DEDCD4]",
    easy: "bg-[#EEF2EC] text-[#3B5238] border-[#C8D4C4]",
    medium: "bg-[#F7ECE6] text-[#94563A] border-[#E5C8B9]",
    hard: "bg-[#F6E9E7] text-[#873A32] border-[#DFBDB8]",
  };

  const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-0.5 text-xs font-medium ${styles[difficulty]}`}
    >
      <span>{label}</span>
      {codeforcesRating ? <span className="font-mono text-[11px] opacity-80">{codeforcesRating}</span> : null}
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
    <span className="inline-flex items-center rounded-[4px] border border-[#DEDCD4] bg-[#F2EFE7] px-2 py-0.5 text-xs font-medium text-[#141B27]">
      {labels[platform]}
    </span>
  );
}

export function StatusSelect({
  value,
  onChange,
  ariaLabel = "Question completion status",
}: {
  value: ProgressStatus;
  onChange: (next: ProgressStatus) => void;
  ariaLabel?: string;
}) {
  const ringClass: Record<ProgressStatus, string> = {
    not_started: "border-[#DEDCD4] bg-white text-[#5E6875]",
    attempted: "border-[#E5C8B9] bg-[#F7ECE6] text-[#94563A]",
    solved: "border-[#C8D4C4] bg-[#EEF2EC] text-[#3B5238]",
    needs_revision: "border-[#DFBDB8] bg-[#F6E9E7] text-[#873A32]",
  };

  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as ProgressStatus)}
      className={`rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#54718B]/30 ${ringClass[value]}`}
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
        <div className="mb-1 flex items-center justify-between text-xs text-[#5E6875]">
          <span>{label}</span>
          <span className="font-mono text-[#141B27]">{clamped}%</span>
        </div>
      ) : null}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DEDCD4]">
        <div
          className="h-full rounded-full bg-[#54718B] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
