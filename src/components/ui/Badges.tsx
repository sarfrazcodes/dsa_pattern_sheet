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
    beginner: "bg-[#F4F3EE] text-[#456454] border-[#E3E1D8]",
    easy: "bg-[#EDF1EC] text-[#263F34] border-[#C7D3C4]",
    medium: "bg-[#F7EDE6] text-[#925634] border-[#E5C9B8]",
    hard: "bg-[#F6E8E6] text-[#843730] border-[#DFBDB9]",
  };

  const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-0.5 text-xs font-medium ${styles[difficulty]}`}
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
    <span className="inline-flex items-center rounded-[4px] border border-[#E3E1D8] bg-[#F4F3EE] px-2 py-0.5 text-xs font-medium text-[#202922]">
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
    not_started: "border-[#E3E1D8] bg-white text-[#68716A]",
    attempted: "border-[#E5C9B8] bg-[#F7EDE6] text-[#925634]",
    solved: "border-[#C7D3C4] bg-[#EDF1EC] text-[#263F34]",
    needs_revision: "border-[#DFBDB9] bg-[#F6E8E6] text-[#843730]",
  };

  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as ProgressStatus)}
      className={`rounded-[6px] border px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#456454]/30 ${ringClass[value]}`}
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
        <div className="mb-1 flex items-center justify-between text-xs text-[#68716A]">
          <span>{label}</span>
          <span className="font-mono text-[#202922]">{clamped}%</span>
        </div>
      ) : null}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3E1D8]">
        <div
          className="h-full rounded-full bg-[#456454] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
