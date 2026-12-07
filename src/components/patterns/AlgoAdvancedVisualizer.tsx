"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

interface AlgoFrame {
  caption: string;
  cells: Array<{ label: string; val: string; active?: boolean; pruned?: boolean }>;
  rows: Array<{ label: string; value: string }>;
}

const VISUALS: Record<string, { title: string; frames: AlgoFrame[] }> = {
  "heaps-priority-queues-k-way": {
    title: "Two-Heap Running Median",
    frames: [
      {
        caption: "Insert 5: push to low (max-heap), balance top to high (min-heap) -> low=[5], high=[].",
        cells: [{ label: "low (max)", val: "[5]", active: true }, { label: "high (min)", val: "[]" }],
        rows: [{ label: "Median", value: "5.0" }],
      },
      {
        caption: "Insert 1, then 3: low=[3, 1], high=[5]. Sizes differ by 1 -> median = low.top() = 3.",
        cells: [{ label: "low (max)", val: "[3, 1]", active: true }, { label: "high (min)", val: "[5]" }],
        rows: [{ label: "Median", value: "3.0" }],
      },
      {
        caption: "Insert 8: low=[3, 1], high=[5, 8]. Equal sizes -> median = (3 + 5) / 2 = 4.0.",
        cells: [{ label: "low (max)", val: "[3, 1]", active: true }, { label: "high (min)", val: "[5, 8]", active: true }],
        rows: [{ label: "Median", value: "4.0" }],
      },
    ],
  },
  "tries-prefix-bitwise": {
    title: "Bitwise Trie Maximum XOR (MSB → LSB)",
    frames: [
      {
        caption: "Inserted 5 (101) and 2 (010). Query x = 3 (011) at bit 2 (0): want opposite bit 1 -> branch 1!",
        cells: [{ label: "bit 2 (want 1)", val: "found 1", active: true }, { label: "bit 1", val: "?" }, { label: "bit 0", val: "?" }],
        rows: [{ label: "Candidate", value: "1xx (5)" }, { label: "Accumulated XOR", value: "100 (4)" }],
      },
      {
        caption: "Bit 1 of x=3 is 1 -> want 0 (present on path to 5=101). Bit 0 of x=3 is 1 -> want 0 (5 has 1, fallback to 1).",
        cells: [{ label: "bit 2", val: "1", active: true }, { label: "bit 1", val: "0", active: true }, { label: "bit 0", val: "1" }],
        rows: [{ label: "Best Partner", value: "5 (101)" }, { label: "Max XOR", value: "3 ^ 5 = 6" }],
      },
    ],
  },
  "segtree-fenwick-lazy-queries": {
    title: "Segment Tree Build, Point Update & Range Query",
    frames: [
      {
        caption: "Build over [2, 5, 1, 4]: leaves sum upward to root [0..3] = 12.",
        cells: [{ label: "[0..3]", val: "12" }, { label: "[0..1]", val: "7" }, { label: "[2..3]", val: "5" }],
        rows: [{ label: "Query [1..3]", value: "5 + 5 = 10" }],
      },
      {
        caption: "Point update idx 2: 1 -> 6 (+5). Propagate up: [2..3] becomes 10, root [0..3] becomes 17.",
        cells: [{ label: "[0..3]", val: "17", active: true }, { label: "[0..1]", val: "7" }, { label: "[2..3]", val: "10", active: true }],
        rows: [{ label: "Query [1..3]", value: "5 + 10 = 15" }],
      },
    ],
  },
  "binary-search-parametric-rotated": {
    title: "Parametric Binary Search on Answer",
    frames: [
      {
        caption: "Search [1..16]: mid = 8 -> check(8) is TRUE (feasible). Record ans = 8, search left [1..7].",
        cells: [{ label: "low", val: "1" }, { label: "mid", val: "8 (OK)", active: true }, { label: "high", val: "16" }],
        rows: [{ label: "Best ans", value: "8" }],
      },
      {
        caption: "Search [1..7]: mid = 4 -> check(4) is FALSE. Discard [1..4], search right [5..7].",
        cells: [{ label: "low", val: "1", pruned: true }, { label: "mid", val: "4 (NO)", pruned: true }, { label: "high", val: "7" }],
        rows: [{ label: "Best ans", value: "8" }],
      },
      {
        caption: "Search [5..7]: mid = 6 -> check(6) is TRUE. Converges to minimum feasible answer 6.",
        cells: [{ label: "low", val: "5" }, { label: "mid", val: "6 (OK)", active: true }, { label: "high", val: "7" }],
        rows: [{ label: "Final Min Feasible", value: "6" }],
      },
    ],
  },
  "backtracking-constraint-pruning": {
    title: "N-Queens Backtracking & Conflict Pruning",
    frames: [
      {
        caption: "Row 0: place Queen at col 0. Block col[0], diag1, diag2.",
        cells: [{ label: "r0", val: "Q @ c0", active: true }, { label: "r1", val: "-" }, { label: "r2", val: "-" }, { label: "r3", val: "-" }],
        rows: [{ label: "Pruned in r1", value: "c0 (col), c1 (diag)" }],
      },
      {
        caption: "Row 1: skip c0, c1 -> place Q @ c2. Row 2 has NO valid cols -> PRUNE & BACKTRACK!",
        cells: [{ label: "r0", val: "c0" }, { label: "r1", val: "c2", active: true }, { label: "r2", val: "DEAD END", pruned: true }, { label: "r3", val: "-" }],
        rows: [{ label: "Action", value: "Backtrack to r0 -> try c1" }],
      },
      {
        caption: "r0=c1 -> r1=c3 -> r2=c0 -> r3=c2: Valid 4-Queens solution found!",
        cells: [{ label: "r0", val: "c1", active: true }, { label: "r1", val: "c3", active: true }, { label: "r2", val: "c0", active: true }, { label: "r3", val: "c2", active: true }],
        rows: [{ label: "Status", value: "Valid Solution [1, 3, 0, 2]" }],
      },
    ],
  },
  "geometry-convex-hull-sweep": {
    title: "Andrew's Monotone Chain Convex Hull",
    frames: [
      {
        caption: "Sort points by (x, y): (0,0), (1,1), (2,0), (2,2), (3,1). Start lower hull: [(0,0), (1,1)].",
        cells: [{ label: "H0", val: "(0,0)", active: true }, { label: "H1", val: "(1,1)", active: true }],
        rows: [{ label: "Next", value: "(2,0)" }],
      },
      {
        caption: "Check cross((0,0),(1,1),(2,0)) = -2 < 0 (Clockwise!) -> POP (1,1)!",
        cells: [{ label: "H0", val: "(0,0)", active: true }, { label: "Popped", val: "(1,1)", pruned: true }, { label: "H1", val: "(2,0)", active: true }],
        rows: [{ label: "Turn", value: "CW -> pop interior point" }],
      },
      {
        caption: "Lower hull: (0,0)->(2,0)->(3,1). Upper hull: (3,1)->(2,2)->(0,0). Perimeter hull complete!",
        cells: [{ label: "V0", val: "(0,0)", active: true }, { label: "V1", val: "(2,0)", active: true }, { label: "V2", val: "(3,1)", active: true }, { label: "V3", val: "(2,2)", active: true }],
        rows: [{ label: "Hull Vertices", value: "4 outer vertices" }],
      },
    ],
  },
  "advanced-range-mo-sparse-persistent": {
    title: "Mo's Offline √N Block Query Processing",
    frames: [
      {
        caption: "Sort queries by (L / B, R). Process Q1=[0, 2]: expand R from -1 -> 2.",
        cells: [{ label: "curL", val: "0", active: true }, { label: "curR", val: "2", active: true }, { label: "freq[1]", val: "2" }, { label: "freq[2]", val: "1" }],
        rows: [{ label: "Query", value: "[0, 2]" }, { label: "sum(f^2 * x)", value: "4*1 + 1*2 = 6" }],
      },
      {
        caption: "Next Q2=[1, 3] in same block: shrink L (0->1) and expand R (2->3) in 2 O(1) pointer moves!",
        cells: [{ label: "curL", val: "1", active: true }, { label: "curR", val: "3", active: true }, { label: "freq[1]", val: "1" }, { label: "freq[2]", val: "2" }],
        rows: [{ label: "Query", value: "[1, 3]" }, { label: "sum(f^2 * x)", value: "1*1 + 4*2 = 9" }],
      },
    ],
  },
};

export function AlgoAdvancedVisualizer({ patternSlug }: { patternSlug: string }) {
  const [step, setStep] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setStep(0);
  }, [patternSlug]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const spec = VISUALS[patternSlug] ?? {
    title: "Algorithm State Progression",
    frames: [
      {
        caption: "Step 1: Initialize data structure / state invariants before main loop.",
        cells: [{ label: "State", val: "Init", active: true }, { label: "Complexity", val: "Optimal" }],
        rows: [{ label: "Invariant", value: "Maintained at every transition" }],
      },
      {
        caption: "Step 2: Apply core transition / query and produce verified result.",
        cells: [{ label: "State", val: "Final", active: true }, { label: "Result", val: "Verified" }],
        rows: [{ label: "Status", value: "Complete" }],
      },
    ],
  };

  const safeStep = Math.min(step, spec.frames.length - 1);
  const frame = spec.frames[safeStep];

  return (
    <div className="surface-panel rounded-[12px] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <span className="font-mono text-xs text-[var(--accent)]">
            Interactive Algorithm Visualiser
          </span>
          <h3 className="text-xl text-[var(--text)]">{spec.title}</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={safeStep === 0}
            className="btn-3d btn-3d-secondary px-2.5 py-1.5 text-xs disabled:opacity-40"
            aria-label="Previous step"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            {safeStep + 1} / {spec.frames.length}
          </span>
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(spec.frames.length - 1, s + 1))}
            disabled={safeStep === spec.frames.length - 1}
            className="btn-3d btn-3d-secondary px-2.5 py-1.5 text-xs disabled:opacity-40"
            aria-label="Next step"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="btn-3d btn-3d-secondary px-2.5 py-1.5 text-xs"
            aria-label="Reset visualisation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4 lg:col-span-7">
          {frame.cells.map((c, i) => (
            <div
              key={i}
              className={`min-w-[84px] rounded-[8px] border p-3 text-center ${
                reducedMotion ? "" : "transition-colors duration-200"
              } ${
                c.pruned
                  ? "border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]"
                  : c.active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              <div className="font-mono text-[10px] opacity-80">{c.label}</div>
              <div className="mt-0.5 font-mono text-sm font-bold">{c.val}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4">
            <div className="font-mono text-xs font-semibold text-[var(--accent)]">
              Step {safeStep + 1} Explanation
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text)]">{frame.caption}</p>
          </div>
          <div className="space-y-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4 text-xs">
            {frame.rows.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-[var(--text-secondary)]">{r.label}:</span>
                <span className="font-mono font-semibold text-[var(--text)]">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
