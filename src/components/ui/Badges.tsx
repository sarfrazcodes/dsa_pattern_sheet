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
    beginner: "bg-[#EFECE4] text-[#526B55] border-[#E4E1D9]",
    easy: "bg-[#EEF3EE] text-[#3F5742] border-[#D5E0D6]",
    medium: "bg-[#FBF3EC] text-[#9A5B3D] border-[#EAD7C7]",
    hard: "bg-[#F7ECEA] text-[#8D3F36] border-[#E5CBC6]",
  };

  const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium ${styles[difficulty]}`}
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
    <span className="inline-flex items-center rounded border border-[#E4E1D9] bg-[#F6F5F0] px-2 py-0.5 text-xs font-medium text-[#292D29]">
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
    not_started: "border-[#E4E1D9] bg-white text-[#777B73]",
    attempted: "border-[#EAD7C7] bg-[#FBF3EC] text-[#9A5B3D]",
    solved: "border-[#D5E0D6] bg-[#EEF3EE] text-[#3F5742]",
    needs_revision: "border-[#E5CBC6] bg-[#F7ECEA] text-[#8D3F36]",
  };

  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as ProgressStatus)}
      className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#526B55]/30 ${ringClass[value]}`}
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
        <div className="mb-1 flex items-center justify-between text-xs text-[#777B73]">
          <span>{label}</span>
          <span className="font-mono text-[#292D29]">{clamped}%</span>
        </div>
      ) : null}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E1D9]">
        <div
          className="h-full rounded-full bg-[#526B55] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
