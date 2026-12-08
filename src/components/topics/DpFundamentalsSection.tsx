"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Code2, Layers } from "lucide-react";
import {
  DP_FUNDAMENTAL_CONCEPTS,
  FIBONACCI_IMPLEMENTATIONS,
  FIVE_STEP_DP_METHOD,
} from "@/lib/curriculum/dpFundamentals";

export function DpFundamentalsSection() {
  const [selectedImpl, setSelectedImpl] = useState(1);
  const [showAllConcepts, setShowAllConcepts] = useState(false);

  const visibleConcepts = showAllConcepts
    ? DP_FUNDAMENTAL_CONCEPTS
    : DP_FUNDAMENTAL_CONCEPTS.slice(0, 9);

  const activeImpl = FIBONACCI_IMPLEMENTATIONS[selectedImpl];

  return (
    <section className="min-w-0 space-y-5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:space-y-6 sm:p-8">
      <div className="border-b border-[var(--border)] pb-4 sm:pb-5">
        <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
          <Layers className="h-3.5 w-3.5" />
          <span>Part 1 · Dynamic Programming Foundations</span>
        </div>
        <h2 className="text-xl text-[var(--text)] sm:text-3xl">
          How to Think in Dynamic Programming
        </h2>
        <p className="mt-1 max-w-3xl text-xs text-[var(--text-secondary)] sm:text-sm">
          Master overlapping subproblems, optimal substructure, the 5-step DP thinking method, and
          how to transform exponential recursion into memoization, tabulation, and O(1) space.
        </p>
      </div>

      {/* 5-Step DP Thinking Method */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5 sm:gap-3">
        {FIVE_STEP_DP_METHOD.map((s) => (
          <div
            key={s.step}
            className="min-w-0 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:p-4"
          >
            <div className="font-mono text-xs font-semibold text-[var(--accent)]">
              Step 0{s.step}
            </div>
            <div className="mt-1 text-sm font-semibold text-[var(--text)]">{s.title}</div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{s.detail}</p>
          </div>
        ))}
      </div>

      {/* Fibonacci Evolution: Recursion -> Memoization -> Tabulation -> O(1) */}
      <div className="min-w-0 space-y-3.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:space-y-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--text)]">
            <Code2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Fibonacci Evolution: F(n) = F(n − 1) + F(n − 2)</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {FIBONACCI_IMPLEMENTATIONS.map((impl, idx) => (
              <button
                key={impl.name}
                type="button"
                onClick={() => setSelectedImpl(idx)}
                className={`rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors ${
                  selectedImpl === idx
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {impl.name}
              </button>
            ))}
          </div>
        </div>

        <pre className="overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs leading-relaxed text-[var(--text)]">
          {activeImpl.code}
        </pre>

        <div className="font-mono text-xs text-[var(--accent)]">{activeImpl.complexity}</div>
      </div>

      {/* 30 Essential DP Concepts */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg text-[var(--text)]">30 Essential DP Concepts</h3>
          <button
            type="button"
            onClick={() => setShowAllConcepts((v) => !v)}
            className="btn-3d btn-3d-secondary px-3 py-1.5 text-xs"
          >
            {showAllConcepts ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show Less</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>View All 30 Concepts</span>
              </>
            )}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleConcepts.map((c) => (
            <div
              key={c.num}
              className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5"
            >
              <div className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                {String(c.num).padStart(2, "0")}. {c.term}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {c.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
