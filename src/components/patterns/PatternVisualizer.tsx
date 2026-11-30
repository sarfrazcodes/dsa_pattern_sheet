"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

interface StepFrame {
  caption: string;
  render: React.ReactNode;
}

function buildTwoPointersFrames(): StepFrame[] {
  const nums = [2, 7, 11, 15];
  const target = 9;
  const steps = [
    { l: 0, r: 3, note: "Initialize L=0 (2), R=3 (15). Sum = 17 > 9 → move R left." },
    { l: 0, r: 2, note: "L=0 (2), R=2 (11). Sum = 13 > 9 → move R left." },
    { l: 0, r: 1, note: "L=0 (2), R=1 (7). Sum = 9 == target → Match found at [0, 1]!" },
  ];

  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="font-mono text-xs text-[var(--text-secondary)]">
          target = <strong className="text-[var(--text)]">{target}</strong> · nums[L] + nums[R] ={" "}
          <strong
            className={
              nums[s.l] + nums[s.r] === target
                ? "text-[var(--accent)]"
                : "text-[var(--accent-secondary)]"
            }
          >
            {nums[s.l] + nums[s.r]}
          </strong>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          {nums.map((val, idx) => {
            const isL = idx === s.l;
            const isR = idx === s.r;
            return (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold transition-colors ${
                    isL || isR
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
                >
                  {val}
                </div>
                <span className="h-4 font-mono text-[11px] font-semibold text-[var(--accent-secondary)]">
                  {isL && isR ? "L,R" : isL ? "L" : isR ? "R" : ""}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    ),
  }));
}

function buildSlidingWindowFrames(): StepFrame[] {
  const nums = [2, 3, 1, 2, 4, 3];
  const steps = [
    { l: 0, r: 3, sum: 8, best: 4, note: "Expand R to 3: [2,3,1,2] sum=8 ≥ 7 → best=4. Shrink L." },
    { l: 1, r: 3, sum: 6, best: 4, note: "After shrinking L=1: [3,1,2] sum=6 < 7. Expand R." },
    { l: 1, r: 4, sum: 10, best: 3, note: "Expand R=4: [3,1,2,4] sum=10 ≥ 7 → shrink L to 2: [1,2,4] sum=7 (best=3)." },
    { l: 4, r: 5, sum: 7, best: 2, note: "Expand R=5 and shrink L=4: [4,3] sum=7 ≥ 7 → best=2!" },
  ];

  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex gap-4 font-mono text-xs text-[var(--text-secondary)]">
          <span>
            window sum = <strong className="text-[var(--text)]">{s.sum}</strong>
          </span>
          <span>
            min length = <strong className="text-[var(--accent)]">{s.best}</strong>
          </span>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {nums.map((val, idx) => {
            const inWin = idx >= s.l && idx <= s.r;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold transition-colors ${
                    inWin
                      ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  {val}
                </div>
                <span className="h-4 font-mono text-[10px] text-[var(--accent)]">
                  {idx === s.l && idx === s.r ? "L,R" : idx === s.l ? "L" : idx === s.r ? "R" : ""}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    ),
  }));
}

function buildMonotonicStackFrames(): StepFrame[] {
  const temps = [73, 74, 75, 71, 69, 72];
  const steps = [
    { i: 0, stack: [0], ans: [0, 0, 0, 0, 0, 0], note: "Push idx 0 (73°)." },
    { i: 1, stack: [1], ans: [1, 0, 0, 0, 0, 0], note: "74° > 73° → pop 0 (wait=1), push 1." },
    { i: 2, stack: [2], ans: [1, 1, 0, 0, 0, 0], note: "75° > 74° → pop 1 (wait=1), push 2." },
    { i: 4, stack: [2, 3, 4], ans: [1, 1, 0, 0, 0, 0], note: "71° and 69° are smaller → push 3, 4." },
    { i: 5, stack: [2, 5], ans: [1, 1, 0, 2, 1, 0], note: "72° pops 4 (wait=1) and 3 (wait=2), push 5." },
  ];

  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="grid gap-4 py-3 sm:grid-cols-2">
        <div>
          <div className="mb-2 font-mono text-xs text-[var(--text-secondary)]">
            Input &amp; Resolved Wait Days
          </div>
          <div className="flex flex-wrap gap-1.5">
            {temps.map((t, idx) => (
              <div
                key={idx}
                className={`rounded-[6px] border px-2.5 py-1.5 text-center font-mono text-xs ${
                  idx === s.i
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                <div>{t}°</div>
                <div className="text-[10px] opacity-75">ans:{s.ans[idx]}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 font-mono text-xs text-[var(--text-secondary)]">
            Decreasing Stack (top → right)
          </div>
          <div className="flex min-h-[52px] items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-2">
            {s.stack.map((idx) => (
              <span
                key={idx}
                className="rounded bg-[var(--accent)] px-2.5 py-1 font-mono text-xs text-[var(--accent-fg)]"
              >
                {temps[idx]}° (#{idx})
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
  }));
}

function buildFastSlowFrames(): StepFrame[] {
  const nodes = [1, 2, 3, 4, 5];
  const steps = [
    { slow: 0, fast: 0, note: "Start: Slow=1, Fast=1." },
    { slow: 1, fast: 2, note: "Step 1: Slow moves 1x to 2; Fast moves 2x to 3." },
    { slow: 2, fast: 4, note: "Step 2: Slow=3; Fast=5 (about to follow cycle 5→3)." },
    { slow: 3, fast: 3, note: "Step 3: Slow=4, Fast=4 → Pointers collide! Cycle confirmed." },
  ];

  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-3 py-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {nodes.map((val, idx) => {
            const isS = idx === s.slow;
            const isF = idx === s.fast;
            return (
              <React.Fragment key={val}>
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border font-mono text-sm font-semibold ${
                      isS && isF
                        ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white"
                        : isS || isF
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                  >
                    {val}
                  </div>
                  <span className="h-4 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                    {isS && isF ? "S=F" : isS ? "Slow" : isF ? "Fast" : ""}
                  </span>
                </div>
                {idx < nodes.length - 1 ? (
                  <span className="text-[var(--text-secondary)]">→</span>
                ) : null}
              </React.Fragment>
            );
          })}
          <span className="rounded bg-[var(--accent-secondary-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-secondary)]">
            ↩ 3
          </span>
        </div>
      </div>
    ),
  }));
}

function buildTraversalFrames(mode: "dfs" | "bfs"): StepFrame[] {
  const steps =
    mode === "bfs"
      ? [
          { visited: [0], frontier: "Queue: [0]", note: "Level 0: Enqueue source node 0." },
          { visited: [0, 1, 2], frontier: "Queue: [1, 2]", note: "Level 1: Visit neighbors 1 and 2." },
          { visited: [0, 1, 2, 3, 4], frontier: "Queue: [3, 4]", note: "Level 2: Visit 3 and 4 — shortest distances complete." },
        ]
      : [
          { visited: [0], frontier: "Stack: [0]", note: "Start DFS at root/source 0." },
          { visited: [0, 1, 3], frontier: "Path: 0 → 1 → 3", note: "Dive deep down left branch (0 → 1 → 3)." },
          { visited: [0, 1, 3, 4, 2], frontier: "Complete", note: "Backtrack to 1 (visit 4), then backtrack to 0 (visit 2)." },
        ];

  const coords: Record<number, { x: number; y: number }> = {
    0: { x: 160, y: 24 },
    1: { x: 90, y: 80 },
    2: { x: 230, y: 80 },
    3: { x: 50, y: 136 },
    4: { x: 130, y: 136 },
  };
  const edges: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
  ];

  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-2 py-2">
        <div className="font-mono text-xs text-[var(--accent)]">{s.frontier}</div>
        <svg viewBox="0 0 320 165" className="h-40 w-full max-w-xs">
          {edges.map(([u, v]) => (
            <line
              key={`${u}-${v}`}
              x1={coords[u].x}
              y1={coords[u].y}
              x2={coords[v].x}
              y2={coords[v].y}
              stroke="var(--border)"
              strokeWidth={2}
            />
          ))}
          {Object.entries(coords).map(([idStr, pos]) => {
            const id = Number(idStr);
            const vis = s.visited.includes(id);
            return (
              <g key={id}>
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={16}
                  fill={vis ? "var(--accent)" : "var(--surface)"}
                  stroke={vis ? "var(--accent)" : "var(--border)"}
                  strokeWidth={2}
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fontSize={12}
                  fontFamily="var(--font-code)"
                  fill={vis ? "var(--accent-fg)" : "var(--text)"}
                >
                  {id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    ),
  }));
}

function buildBinarySearchAnswerFrames(): StepFrame[] {
  const steps = [
    { low: 1, mid: 6, high: 11, feasible: true, note: "mid=6: total hours = 6 ≤ 8 (feasible). Search left half [1..6]." },
    { low: 1, mid: 3, high: 6, feasible: false, note: "mid=3: total hours = 10 > 8 (too slow). Search right [4..6]." },
    { low: 4, mid: 4, high: 4, feasible: true, note: "Converged at low=high=4 → minimum feasible speed is 4!" },
  ];

  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-3 py-4">
        <div className="flex gap-4 font-mono text-xs">
          <span>low={s.low}</span>
          <span className={s.feasible ? "text-[var(--accent)]" : "text-[var(--status-revision-fg)]"}>
            mid={s.mid} ({s.feasible ? "feasible" : "infeasible"})
          </span>
          <span>high={s.high}</span>
        </div>
        <div className="flex flex-wrap justify-center gap-1">
          {Array.from({ length: 11 }, (_, idx) => idx + 1).map((v) => {
            const inRange = v >= s.low && v <= s.high;
            const isMid = v === s.mid;
            return (
              <div
                key={v}
                className={`flex h-9 w-8 items-center justify-center rounded-[6px] border font-mono text-xs ${
                  isMid
                    ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary)] font-semibold text-white"
                    : inRange
                    ? "border-[var(--accent)] bg-[var(--surface)] text-[var(--text)]"
                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] opacity-45"
                }`}
              >
                {v}
              </div>
            );
          })}
        </div>
      </div>
    ),
  }));
}

function buildDp1dFrames(): StepFrame[] {
  const nums = [2, 7, 9, 3, 1];
  const steps = [
    { idx: 1, dp: [2, 7, null, null, null], note: "Base cases: dp[0]=2, dp[1]=max(2,7)=7." },
    { idx: 2, dp: [2, 7, 11, null, null], note: "i=2 (val 9): max(dp[1]=7, dp[0]+9=11) = 11." },
    { idx: 3, dp: [2, 7, 11, 11, null], note: "i=3 (val 3): max(dp[2]=11, dp[1]+3=10) = 11." },
    { idx: 4, dp: [2, 7, 11, 11, 12], note: "i=4 (val 1): max(dp[3]=11, dp[2]+1=12) = 12 (Answer)." },
  ];

  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-3 py-4">
        <div className="flex flex-wrap justify-center gap-2">
          {nums.map((val, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                nums[{idx}]={val}
              </div>
              <div
                className={`flex h-11 w-14 items-center justify-center rounded-[6px] border font-mono text-sm font-semibold ${
                  idx === s.idx
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : s.dp[idx] !== null
                    ? "border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                }`}
              >
                {s.dp[idx] ?? "—"}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  }));
}

export function PatternVisualizer({ patternId }: { patternId: string }) {
  const [stepIndex, setStepIndex] = useState(0);

  const frames: StepFrame[] = (() => {
    switch (patternId) {
      case "p-two-pointers":
        return buildTwoPointersFrames();
      case "p-sliding-window":
        return buildSlidingWindowFrames();
      case "p-monotonic-stack":
        return buildMonotonicStackFrames();
      case "p-fast-slow":
        return buildFastSlowFrames();
      case "p-dfs":
        return buildTraversalFrames("dfs");
      case "p-bfs":
        return buildTraversalFrames("bfs");
      case "p-bs-answer":
        return buildBinarySearchAnswerFrames();
      case "p-1d-dp":
        return buildDp1dFrames();
      default:
        return buildTwoPointersFrames();
    }
  })();

  const current = frames[Math.min(stepIndex, frames.length - 1)];

  return (
    <div className="surface-panel rounded-[12px] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
        <div>
          <div className="font-mono text-xs font-medium text-[var(--accent)]">
            Interactive Algorithm Visualisation
          </div>
          <div className="text-xs text-[var(--text-secondary)]">
            Step {stepIndex + 1} of {frames.length}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
            aria-label="Previous step"
            className="btn-3d btn-3d-secondary px-3 py-1.5 text-xs"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.min(frames.length - 1, i + 1))}
            disabled={stepIndex === frames.length - 1}
            aria-label="Next step"
            className="btn-3d btn-3d-primary px-3 py-1.5 text-xs"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStepIndex(0)}
            aria-label="Reset visualisation"
            className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="min-h-[155px]">{current.render}</div>

      <div className="mt-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-sm text-[var(--text)]">
        {current.caption}
      </div>
    </div>
  );
}
