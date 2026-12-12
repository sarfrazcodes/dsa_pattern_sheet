"use client";

import React, { useState } from "react";
import type { WorkedDryRun } from "@/domain/patternContent";

export function PatternDryRunsClient({
  dryRuns,
  rawDryRun,
  stepByStepAlgorithm,
}: {
  dryRuns: WorkedDryRun[];
  rawDryRun: string;
  stepByStepAlgorithm: string[];
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = Math.min(selectedIdx, Math.max(0, dryRuns.length - 1));
  const active = dryRuns[safeIdx];

  if (dryRuns.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-6 lg:col-span-6">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Worked Trace</h2>
          <pre className="mt-3 max-w-full overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-4 font-mono text-xs leading-relaxed text-[var(--text)]">
            {rawDryRun}
          </pre>
        </section>

        <section className="surface-panel min-w-0 rounded-[10px] p-4 sm:p-6 lg:col-span-6">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Algorithm Steps</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--text)]/90">
            {stepByStepAlgorithm.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact Dry Run Example Selector */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Dry run examples">
        {dryRuns.map((dr, idx) => (
          <button
            key={dr.title}
            type="button"
            role="tab"
            aria-selected={idx === safeIdx}
            onClick={() => setSelectedIdx(idx)}
            className={`rounded-[8px] border px-3.5 py-2 text-xs font-medium transition-colors ${
              idx === safeIdx
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]"
            }`}
          >
            {dr.title}
          </button>
        ))}
      </div>

      {/* Single Selected Dry Run Table */}
      {active ? (
        <section className="surface-panel space-y-4 rounded-[12px] p-4 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div>
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">{active.title}</h2>
              <p className="mt-1 font-mono text-xs text-[var(--text-secondary)] sm:text-sm">
                Input: <strong className="text-[var(--text)]">{active.input}</strong>
              </p>
            </div>
            <span className="rounded bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
              Output: {active.output}
            </span>
          </div>

          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                  <th className="py-2.5 pr-4 font-mono">Step</th>
                  <th className="py-2.5 pr-4 font-mono">State</th>
                  <th className="py-2.5 font-mono">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {active.steps.map((s) => (
                  <tr key={s.step}>
                    <td className="py-2.5 pr-4 font-mono font-semibold text-[var(--accent)]">
                      {s.step}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[var(--text)]">{s.state}</td>
                    <td className="py-2.5 text-[var(--text-secondary)]">{s.decision}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
