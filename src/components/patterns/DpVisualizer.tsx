"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

interface DpFrame {
  caption: string;
  rows: Array<{ label: string; value: string }>;
  arrayCells?: Array<{ label: string; val: string; active?: boolean; dep?: boolean }>;
  grid?: {
    rowLabels: string[];
    colLabels: string[];
    cells: Array<Array<{ val: string; active?: boolean; dep?: boolean; blocked?: boolean }>>;
  };
}

function build1dFrames(): DpFrame[] {
  const nums = [2, 7, 9, 3, 1];
  const steps = [
    { i: 0, dp: [2, "-", "-", "-", "-"], dep: [], note: "Base case dp[0] = 2 (take index 0)." },
    { i: 1, dp: [2, 7, "-", "-", "-"], dep: [0], note: "Base case dp[1] = max(2, 7) = 7 (take index 1)." },
    { i: 2, dp: [2, 7, 11, "-", "-"], dep: [0, 1], note: "i=2 (val=9): max(skip dp[1]=7, take dp[0]+9=11) = 11." },
    { i: 3, dp: [2, 7, 11, 11, "-"], dep: [1, 2], note: "i=3 (val=3): max(skip dp[2]=11, take dp[1]+3=10) = 11." },
    { i: 4, dp: [2, 7, 11, 11, 12], dep: [2, 3], note: "i=4 (val=1): max(skip dp[3]=11, take dp[2]+1=12) = 12!" },
  ];
  return steps.map((s) => ({
    caption: s.note,
    arrayCells: s.dp.map((v, idx) => ({
      label: `nums[${idx}]=${nums[idx]}`,
      val: String(v),
      active: idx === s.i,
      dep: s.dep.includes(idx),
    })),
    rows: [
      { label: "Recurrence", value: "dp[i] = max(dp[i-1], dp[i-2] + nums[i])" },
      { label: "Best Loot", value: String(s.dp[s.i]) },
    ],
  }));
}

function buildGridFrames(): DpFrame[] {
  const g = [
    [1, 3, 1],
    [1, -1, 1],
    [4, 2, 1],
  ];
  const steps = [
    {
      r: 0, c: 0,
      vals: [["1", "0", "0"], ["0", "X", "0"], ["0", "0", "0"]],
      deps: [] as Array<[number, number]>,
      note: "Start (0,0) = 1. Cell (1,1) is an obstacle (X).",
    },
    {
      r: 0, c: 2,
      vals: [["1", "1", "1"], ["1", "X", "0"], ["1", "0", "0"]],
      deps: [[0, 1]],
      note: "Initialize row 0 and col 0 with 1s along unobstructed borders.",
    },
    {
      r: 1, c: 2,
      vals: [["1", "1", "1"], ["1", "X", "1"], ["1", "1", "0"]],
      deps: [[0, 2], [1, 1]],
      note: "(1,2) = dp[0][2](1) + dp[1][1](X=0) = 1; (2,1) = dp[1][1](0) + dp[2][0](1) = 1.",
    },
    {
      r: 2, c: 2,
      vals: [["1", "1", "1"], ["1", "X", "1"], ["1", "1", "2"]],
      deps: [[1, 2], [2, 1]],
      note: "Final (2,2) = dp[1][2](1) + dp[2][1](1) = 2 unique paths!",
    },
  ];
  return steps.map((s) => ({
    caption: s.note,
    grid: {
      rowLabels: ["r0", "r1", "r2"],
      colLabels: ["c0", "c1", "c2"],
      cells: s.vals.map((row, ri) =>
        row.map((val, ci) => ({
          val,
          blocked: g[ri][ci] === -1,
          active: ri === s.r && ci === s.c,
          dep: s.deps.some(([dr, dc]) => dr === ri && dc === ci),
        }))
      ),
    },
    rows: [
      { label: "Transition", value: "dp[i][j] = dp[i-1][j] + dp[i][j-1]" },
      { label: "Obstacle (1,1)", value: "dp[1][1] = 0" },
    ],
  }));
}

function buildKnapsackFrames(isUnbounded: boolean): DpFrame[] {
  const wt = [2, 3];
  const val = [3, 4];
  if (!isUnbounded) {
    const steps = [
      { w: 0, item: "-", dp: [0, 0, 0, 0, 0, 0], note: "0/1 Knapsack (W=5, items: (w=2,v=3), (w=3,v=4)). Init dp=[0..0]." },
      { w: 2, item: "Item 0 (w=2,v=3)", dp: [0, 0, 3, 3, 3, 3], note: "Item 0: loop w=5 DOWN to 2 -> dp[2..5] become 3 (each uses dp[w-2]=0)." },
      { w: 5, item: "Item 1 (w=3,v=4)", dp: [0, 0, 3, 4, 4, 7], note: "Item 1: loop w=5 DOWN to 3 -> dp[5]=max(3, dp[2]+4)=7, dp[3]=4." },
    ];
    return steps.map((s) => ({
      caption: s.note,
      arrayCells: s.dp.map((v, idx) => ({ label: `w=${idx}`, val: String(v), active: idx === s.w })),
      rows: [
        { label: "Loop Order", value: "w = W down to wt[i] (0/1)" },
        { label: "Active Item", value: s.item },
      ],
    }));
  }
  const steps = [
    { w: 0, item: "-", dp: [0, 0, 0, 0, 0, 0], note: "Unbounded Knapsack (W=5, items: (w=2,v=3), (w=3,v=4))." },
    { w: 4, item: "Item 0 (w=2,v=3)", dp: [0, 0, 3, 3, 6, 6], note: "Item 0: loop w=2 UP to 5 -> dp[2]=3, then dp[4]=dp[2]+3=6 (reused!)." },
    { w: 5, item: "Item 1 (w=3,v=4)", dp: [0, 0, 3, 4, 6, 7], note: "Item 1: loop w=3 UP to 5 -> dp[5]=max(6, dp[2]+4)=7." },
  ];
  return steps.map((s) => ({
    caption: s.note,
    arrayCells: s.dp.map((v, idx) => ({ label: `w=${idx}`, val: String(v), active: idx === s.w })),
    rows: [
      { label: "Loop Order", value: "w = wt[i] up to W (Unbounded)" },
      { label: "Active Item", value: s.item },
    ],
  }));
}

function buildLisFrames(): DpFrame[] {
  const steps = [
    { x: "10", tails: [10], active: 0, note: "x=10: tails empty -> append 10." },
    { x: "9", tails: [9], active: 0, note: "x=9: lower_bound(9) -> index 0 -> replace 10 with 9." },
    { x: "2", tails: [2], active: 0, note: "x=2: lower_bound(2) -> index 0 -> replace 9 with 2." },
    { x: "5", tails: [2, 5], active: 1, note: "x=5 > 2 -> append 5 (len=2)." },
    { x: "3", tails: [2, 3], active: 1, note: "x=3: lower_bound(3) -> index 1 -> replace 5 with 3." },
    { x: "7", tails: [2, 3, 7], active: 2, note: "x=7 > 3 -> append 7. Final LIS length = 3 ([2, 3, 7])." },
  ];
  return steps.map((s) => ({
    caption: s.note,
    arrayCells: s.tails.map((v, idx) => ({ label: `len=${idx + 1}`, val: String(v), active: idx === s.active })),
    rows: [
      { label: "Input", value: "[10, 9, 2, 5, 3, 7]" },
      { label: "Current x", value: s.x },
      { label: "LIS Length", value: String(s.tails.length) },
    ],
  }));
}

function buildLcsFrames(): DpFrame[] {
  const steps = [
    {
      r: 0, c: 0,
      vals: [["0", "0", "0", "0"], ["0", "-", "-", "-"], ["0", "-", "-", "-"], ["0", "-", "-", "-"]],
      deps: [] as Array<[number, number]>,
      note: "LCS(\"abc\", \"ac\"): base row 0 and col 0 are all 0.",
    },
    {
      r: 1, c: 1,
      vals: [["0", "0", "0", "0"], ["0", "1", "1", "-"], ["0", "-", "-", "-"], ["0", "-", "-", "-"]],
      deps: [[0, 0]],
      note: "a[0]=='a' == b[0]=='a': dp[1][1] = 1 + dp[0][0] = 1.",
    },
    {
      r: 2, c: 2,
      vals: [["0", "0", "0", "0"], ["0", "1", "1", "1"], ["0", "1", "1", "1"], ["0", "-", "-", "-"]],
      deps: [[1, 2], [2, 1]],
      note: "Row 2 ('b'): mismatches 'c' -> max(dp[1][2], dp[2][1]) = 1.",
    },
    {
      r: 3, c: 2,
      vals: [["0", "0", "0", "0"], ["0", "1", "1", "1"], ["0", "1", "1", "1"], ["0", "1", "2", "2"]],
      deps: [[2, 1]],
      note: "a[2]=='c' == b[1]=='c': dp[3][2] = 1 + dp[2][1] = 2 -> LCS = \"ac\".",
    },
  ];
  return steps.map((s) => ({
    caption: s.note,
    grid: {
      rowLabels: ["∅", "a", "b", "c"],
      colLabels: ["∅", "a", "c", "·"],
      cells: s.vals.map((row, ri) =>
        row.map((val, ci) => ({
          val,
          active: ri === s.r && ci === s.c,
          dep: s.deps.some(([dr, dc]) => dr === ri && dc === ci),
        }))
      ),
    },
    rows: [
      { label: "Match", value: "1 + dp[i-1][j-1]" },
      { label: "Mismatch", value: "max(dp[i-1][j], dp[i][j-1])" },
    ],
  }));
}

function buildIntervalFrames(): DpFrame[] {
  const steps = [
    {
      r: 0, c: 0,
      vals: [["0", "-", "-"], ["-", "0", "-"], ["-", "-", "0"]],
      deps: [] as Array<[number, number]>,
      note: "len=1: base intervals [0,0], [1,1], [2,2] cost 0.",
    },
    {
      r: 0, c: 1,
      vals: [["0", "6", "-"], ["-", "0", "12"], ["-", "-", "0"]],
      deps: [[0, 0], [1, 1]],
      note: "len=2: compute [0,1] (split k=0) and [1,2] (split k=1).",
    },
    {
      r: 0, c: 2,
      vals: [["0", "6", "18"], ["-", "0", "12"], ["-", "-", "0"]],
      deps: [[0, 0], [1, 2], [0, 1], [2, 2]],
      note: "len=3: [0,2] tests k=0 ([0,0]+[1,2]) vs k=1 ([0,1]+[2,2]), picking min=18.",
    },
  ];
  return steps.map((s) => ({
    caption: s.note,
    grid: {
      rowLabels: ["l=0", "l=1", "l=2"],
      colLabels: ["r=0", "r=1", "r=2"],
      cells: s.vals.map((row, ri) =>
        row.map((val, ci) => ({
          val,
          active: ri === s.r && ci === s.c,
          dep: s.deps.some(([dr, dc]) => dr === ri && dc === ci),
        }))
      ),
    },
    rows: [
      { label: "Order", value: "len = 1 → 2 → 3" },
      { label: "Transition", value: "min_{l <= k < r} dp[l][k] + dp[k+1][r] + cost" },
    ],
  }));
}

function buildTreeDpFrames(): DpFrame[] {
  const steps = [
    {
      vals: ["-", "-", "1", "1"], active: 2,
      note: "DFS 1 (Bottom-up): leaves 2 and 3 have sz=1, downDist=0.",
      rows: [{ label: "Pass", value: "DFS 1 (Post-order)" }, { label: "ans[0]", value: "computing..." }],
    },
    {
      vals: ["3", "2", "1", "1"], active: 0,
      note: "DFS 1 complete at root 0 (edges 0-1, 1-2, 1-3): sz=[4,3,1,1], ans[0]=1+2+2=5.",
      rows: [{ label: "Pass", value: "DFS 1 Complete" }, { label: "ans[0]", value: "5" }],
    },
    {
      vals: ["3", "2", "1", "1"], active: 1,
      note: "DFS 2 (Reroot 0→1): ans[1] = ans[0] - sz[1] + (4 - sz[1]) = 5 - 3 + 1 = 3!",
      rows: [{ label: "Pass", value: "DFS 2 (Rerooting)" }, { label: "ans[1]", value: "3 (in O(1)!)" }],
    },
  ];
  return steps.map((s) => ({
    caption: s.note,
    arrayCells: s.vals.map((v, idx) => ({ label: `node ${idx}`, val: `sz=${v}`, active: idx === s.active })),
    rows: s.rows,
  }));
}

function buildBitmaskFrames(): DpFrame[] {
  const steps = [
    { active: 0, vals: ["0", "∞", "∞", "∞", "∞", "∞", "∞", "∞"], note: "n=3 items: mask 000 = 0 (empty subset)." },
    { active: 1, vals: ["0", "3", "5", "∞", "2", "∞", "∞", "∞"], note: "Transition from 000: set bit 0 (001=3), bit 1 (010=5), bit 2 (100=2)." },
    { active: 3, vals: ["0", "3", "5", "7", "2", "5", "6", "∞"], note: "2-bit masks: 011=7, 101=5, 110=6." },
    { active: 7, vals: ["0", "3", "5", "7", "2", "5", "6", "8"], note: "Full mask 111 = 8 (all 3 elements assigned!)." },
  ];
  return steps.map((s) => ({
    caption: s.note,
    arrayCells: s.vals.map((v, idx) => ({
      label: idx.toString(2).padStart(3, "0"),
      val: v,
      active: idx === s.active,
    })),
    rows: [
      { label: "Total Masks", value: "2^3 = 8" },
      { label: "Transition", value: "nextMask = mask | (1 << i)" },
    ],
  }));
}

function buildDigitFrames(): DpFrame[] {
  const steps = [
    {
      active: 0,
      cells: [{ label: "pos=0", val: "tight=1" }, { label: "pos=1", val: "-" }],
      rows: [
        { label: "Upper Bound", value: "N = \"25\"" },
        { label: "started", value: "0 (leading zero)" },
        { label: "Allowed d", value: "0, 1, 2 (capped by '2')" },
      ],
      note: "pos=0, tight=1: d can only be 0, 1, or 2.",
    },
    {
      active: 1,
      cells: [{ label: "pos=0", val: "d=1" }, { label: "pos=1", val: "tight=0" }],
      rows: [
        { label: "Upper Bound", value: "N = \"25\"" },
        { label: "started", value: "1 (number started)" },
        { label: "Allowed d", value: "0..9 (unrestricted!)" },
      ],
      note: "Branch d=1 (< 2): tight drops to 0, so pos=1 allows all 0..9 (cacheable!).",
    },
    {
      active: 1,
      cells: [{ label: "pos=0", val: "d=2" }, { label: "pos=1", val: "tight=1" }],
      rows: [
        { label: "Upper Bound", value: "N = \"25\"" },
        { label: "started", value: "1" },
        { label: "Allowed d", value: "0..5 (capped by '5')" },
      ],
      note: "Branch d=2 (== '2'): tight stays 1, capping pos=1 at '5'. Range [L, R] = solve(R) - solve(L-1).",
    },
  ];
  return steps.map((s) => ({
    caption: s.note,
    arrayCells: s.cells.map((c, idx) => ({ ...c, active: idx === s.active })),
    rows: s.rows,
  }));
}

export function DpVisualizer({ patternSlug }: { patternSlug: string }) {
  const [step, setStep] = useState(0);
  const [knapsackMode, setKnapsackMode] = useState<"01" | "unbounded">("01");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setStep(0);
  }, [patternSlug, knapsackMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  let title = "Dynamic Programming State Visualiser";
  let frames: DpFrame[];

  if (patternSlug === "dp-1d-linear-state-transitions") {
    title = "1D DP: Take-or-Skip Transitions";
    frames = build1dFrames();
  } else if (patternSlug === "dp-grid-matrix") {
    title = "Grid DP: 2D Table & Obstacles";
    frames = buildGridFrames();
  } else if (patternSlug === "dp-knapsack-subset-sum-coin-change") {
    title = "Knapsack: Backward (0/1) vs Forward (Unbounded)";
    frames = buildKnapsackFrames(knapsackMode === "unbounded");
  } else if (patternSlug === "dp-lis-increasing-subsequence") {
    title = "LIS: O(n log n) Tails & Binary Search";
    frames = buildLisFrames();
  } else if (patternSlug === "dp-lcs-string-dp") {
    title = "LCS: 2D String Matching Matrix";
    frames = buildLcsFrames();
  } else if (patternSlug === "dp-interval-partition") {
    title = "Interval DP: Length-First [l, r] Split";
    frames = buildIntervalFrames();
  } else if (patternSlug === "dp-tree-rerooting") {
    title = "Tree DP: Bottom-Up & Rerooting Pass";
    frames = buildTreeDpFrames();
  } else if (patternSlug === "dp-bitmask") {
    title = "Bitmask DP: Subset Mask Transitions";
    frames = buildBitmaskFrames();
  } else {
    title = "Digit DP: Tight Flag & Prefix State";
    frames = buildDigitFrames();
  }

  const safeStep = Math.min(step, frames.length - 1);
  const frame = frames[safeStep];

  return (
    <div className="surface-panel rounded-[12px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <span className="font-mono text-xs text-[var(--accent)]">
            Interactive DP Visualiser
          </span>
          <h3 className="text-xl text-[var(--text)]">{title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {patternSlug === "dp-knapsack-subset-sum-coin-change" ? (
            <div className="flex rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setKnapsackMode("01")}
                className={`rounded-[6px] px-2.5 py-1 font-medium ${knapsackMode === "01" ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--text-secondary)]"}`}
              >
                0/1 (Backward)
              </button>
              <button
                type="button"
                onClick={() => setKnapsackMode("unbounded")}
                className={`rounded-[6px] px-2.5 py-1 font-medium ${knapsackMode === "unbounded" ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--text-secondary)]"}`}
              >
                Unbounded (Forward)
              </button>
            </div>
          ) : null}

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
              {safeStep + 1} / {frames.length}
            </span>
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(frames.length - 1, s + 1))}
              disabled={safeStep === frames.length - 1}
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
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4 lg:col-span-7">
          {frame.arrayCells ? (
            <div className="flex flex-wrap gap-2.5">
              {frame.arrayCells.map((cell, i) => (
                <div
                  key={i}
                  className={`min-w-[68px] rounded-[8px] border p-2.5 text-center ${
                    reducedMotion ? "" : "transition-colors duration-200"
                  } ${
                    cell.active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : cell.dep
                      ? "border-[var(--accent-secondary)] bg-[var(--surface)] text-[var(--text)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
                >
                  <div className="font-mono text-[10px] opacity-80">{cell.label}</div>
                  <div className="mt-0.5 font-mono text-sm font-bold">{cell.val}</div>
                </div>
              ))}
            </div>
          ) : null}

          {frame.grid ? (
            <div className="overflow-x-auto">
              <table className="mx-auto border-collapse font-mono text-xs">
                <thead>
                  <tr>
                    <th className="p-1.5" />
                    {frame.grid.colLabels.map((c) => (
                      <th key={c} className="p-1.5 text-[var(--text-secondary)]">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {frame.grid.cells.map((row, ri) => (
                    <tr key={ri}>
                      <th className="p-1.5 text-right text-[var(--text-secondary)]">
                        {frame.grid!.rowLabels[ri]}
                      </th>
                      {row.map((cell, ci) => (
                        <td key={ci} className="p-1">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-[6px] border font-bold ${
                              cell.blocked
                                ? "border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]"
                                : cell.active
                                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                                : cell.dep
                                ? "border-[var(--accent-secondary)] bg-[var(--surface)] text-[var(--text)]"
                                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                            }`}
                          >
                            {cell.val}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4">
            <div className="font-mono text-xs font-semibold text-[var(--accent)]">
              Step {safeStep + 1} Explanation
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text)]">{frame.caption}</p>
          </div>

          <div className="space-y-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4">
            <div className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
              DP State &amp; Transition
            </div>
            <dl className="space-y-1.5 text-xs">
              {frame.rows.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-3">
                  <dt className="font-mono text-[var(--text-secondary)]">{r.label}:</dt>
                  <dd className="text-right font-mono font-semibold text-[var(--text)]">{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
