"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";

interface StepFrame {
  caption: string;
  invariant?: string;
  render: React.ReactNode;
}

type TwoPointersPreset = "pair_sum" | "remove_dups" | "container";

function buildDynamicTwoPointersFrames(
  preset: TwoPointersPreset,
  customNums: number[],
  target: number
): StepFrame[] {
  const nums =
    customNums.length >= 2
      ? customNums.slice(0, 8)
      : preset === "remove_dups"
      ? [1, 1, 2, 2, 3, 4]
      : preset === "container"
      ? [1, 8, 6, 2, 5, 4, 8, 3]
      : [2, 4, 7, 11, 15];

  if (preset === "remove_dups") {
    const arr = [...nums].sort((a, b) => a - b);
    const frames: StepFrame[] = [];
    let write = 1;
    frames.push({
      invariant: "Elements in [0..write-1] are unique.",
      caption: `Start with write = 1, read = 1. First element ${arr[0]} is already unique.`,
      render: renderArrayFrame(arr, 0, 1, "write", "read", `Unique prefix length: ${write}`),
    });
    for (let read = 1; read < arr.length; read += 1) {
      if (arr[read] !== arr[write - 1]) {
        arr[write] = arr[read];
        const curWrite = write;
        write += 1;
        frames.push({
          invariant: `Unique prefix [0..${write - 1}] has ${write} distinct values.`,
          caption: `arr[${read}] (${arr[read]}) != arr[${curWrite - 1}] (${arr[curWrite - 1]}): copy to index ${curWrite} and advance write to ${write}.`,
          render: renderArrayFrame(arr, write - 1, read, "write", "read", `Unique prefix length: ${write}`),
        });
      } else {
        frames.push({
          invariant: `Unique prefix [0..${write - 1}] stays unchanged.`,
          caption: `arr[${read}] (${arr[read]}) == arr[${write - 1}] (${arr[write - 1]}): duplicate skipped, only read advances.`,
          render: renderArrayFrame(arr, write - 1, read, "write", "read", `Unique prefix length: ${write}`),
        });
      }
    }
    return frames;
  }

  if (preset === "container") {
    let l = 0;
    let r = nums.length - 1;
    let best = 0;
    const frames: StepFrame[] = [];
    while (l < r) {
      const h = Math.min(nums[l], nums[r]);
      const area = h * (r - l);
      best = Math.max(best, area);
      const moveLeft = nums[l] <= nums[r];
      frames.push({
        invariant: `Best water area seen so far = ${best}.`,
        caption: `L=${l} (h=${nums[l]}), R=${r} (h=${nums[r]}): area = ${h} × ${r - l} = ${area}. ${
          moveLeft
            ? `Left wall is shorter/equal, so move L right to ${l + 1}.`
            : `Right wall is shorter, so move R left to ${r - 1}.`
        }`,
        render: renderArrayFrame(nums, l, r, "L", "R", `area = ${area} · best = ${best}`),
      });
      if (moveLeft) l += 1;
      else r -= 1;
    }
    return frames;
  }

  // pair_sum
  const sorted = [...nums].sort((a, b) => a - b);
  let l = 0;
  let r = sorted.length - 1;
  const frames: StepFrame[] = [];
  while (l < r) {
    const sum = sorted[l] + sorted[r];
    if (sum === target) {
      frames.push({
        invariant: `Found exact pair at [${l}, ${r}].`,
        caption: `L=${l} (${sorted[l]}), R=${r} (${sorted[r]}): sum = ${sum} == target (${target}). Match found!`,
        render: renderArrayFrame(sorted, l, r, "L", "R", `target = ${target} · sum = ${sum}`),
      });
      break;
    }
    if (sum < target) {
      frames.push({
        invariant: `Every pair with L=${l} and index > R is already ruled out.`,
        caption: `L=${l} (${sorted[l]}), R=${r} (${sorted[r]}): sum = ${sum} < ${target}, so move L right to ${l + 1} to increase the sum.`,
        render: renderArrayFrame(sorted, l, r, "L", "R", `target = ${target} · sum = ${sum}`),
      });
      l += 1;
    } else {
      frames.push({
        invariant: `Every pair with index < L and R=${r} is already ruled out.`,
        caption: `L=${l} (${sorted[l]}), R=${r} (${sorted[r]}): sum = ${sum} > ${target}, so move R left to ${r - 1} to decrease the sum.`,
        render: renderArrayFrame(sorted, l, r, "L", "R", `target = ${target} · sum = ${sum}`),
      });
      r -= 1;
    }
  }
  if (frames.length === 0 || (l >= r && sorted[l] + sorted[r] !== target)) {
    frames.push({
      invariant: "Pointers met without finding target.",
      caption: `L and R met — no pair sums to ${target}.`,
      render: renderArrayFrame(sorted, l, r, "L", "R", `target = ${target}`),
    });
  }
  return frames;
}

function renderArrayFrame(
  nums: number[],
  p1: number,
  p2: number,
  p1Label: string,
  p2Label: string,
  meta: string
) {
  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div className="font-mono text-xs text-[var(--text-secondary)]">{meta}</div>
      <div className="flex flex-wrap justify-center gap-2.5">
        {nums.map((val, idx) => {
          const isP1 = idx === p1;
          const isP2 = idx === p2;
          return (
            <div key={idx} className="flex flex-col items-center gap-1.5">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold transition-colors ${
                  isP1 || isP2
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {val}
              </div>
              <span className="h-4 font-mono text-xs font-semibold text-[var(--accent-secondary)]">
                {isP1 && isP2 ? `${p1Label},${p2Label}` : isP1 ? p1Label : isP2 ? p2Label : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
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
      <div className="grid grid-cols-1 gap-4 py-3 sm:grid-cols-2">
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

function buildPrefixSumFrames(): StepFrame[] {
  const nums = [3, 1, 4, 2, 5];
  const steps = [
    { pref: [0, 3, 4, 8, 10, 15], hi: 2, query: "Build pref[i+1] = pref[i] + nums[i].", l: 0, r: 2 },
    { pref: [0, 3, 4, 8, 10, 15], hi: 4, query: "Query sum(1..3) = pref[4] - pref[1] = 10 - 3 = 7 in O(1)!", l: 1, r: 4 },
  ];
  return steps.map((s) => ({
    caption: s.query,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex flex-wrap justify-center gap-2">
          {nums.map((v, i) => (
            <div key={i} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--text)]">
              a[{i}]={v}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {s.pref.map((v, i) => (
            <div
              key={i}
              className={`rounded-[8px] border px-3 py-1.5 font-mono text-xs font-semibold ${
                i === s.l || i === s.r
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
              }`}
            >
              p[{i}]={v}
            </div>
          ))}
        </div>
      </div>
    ),
  }));
}

function buildHashingFrames(): StepFrame[] {
  const nums = [2, 11, 7, 15];
  const steps = [
    { idx: 0, map: "{2: 0}", need: 7, found: false, note: "i=0 (val=2): need 9-2=7. Not in map -> store map[2]=0." },
    { idx: 1, map: "{2: 0, 11: 1}", need: -2, found: false, note: "i=1 (val=11): need 9-11=-2. Not in map -> store map[11]=1." },
    { idx: 2, map: "{2: 0, 11: 1}", need: 2, found: true, note: "i=2 (val=7): need 9-7=2. HIT at map[2]=0 -> return [0, 2]!" },
  ];
  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex flex-wrap justify-center gap-2">
          {nums.map((v, i) => (
            <div
              key={i}
              className={`flex h-11 w-11 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold ${
                i === s.idx
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {v}
            </div>
          ))}
        </div>
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs text-[var(--text)]">
          map = {s.map} · need = <strong>{s.need}</strong> {s.found ? "✓ FOUND" : ""}
        </div>
      </div>
    ),
  }));
}

function buildKadaneFrames(): StepFrame[] {
  const nums = [-2, 1, -3, 4, -1, 2, 1];
  const steps = [
    { idx: 2, cur: -2, best: 1, note: "i=2 (-3): cur = max(-3, 1-3) = -2, best = 1." },
    { idx: 3, cur: 4, best: 4, note: "i=3 (4): cur = max(4, -2+4) = 4 (start fresh!), best = 4." },
    { idx: 6, cur: 6, best: 6, note: "i=6 (1): subarray [4, -1, 2, 1] reaches cur = 6 -> best = 6!" },
  ];
  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex gap-4 font-mono text-xs text-[var(--text-secondary)]">
          <span>curSum = <strong className="text-[var(--text)]">{s.cur}</strong></span>
          <span>bestSum = <strong className="text-[var(--accent)]">{s.best}</strong></span>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {nums.map((v, i) => (
            <div
              key={i}
              className={`flex h-11 w-11 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold ${
                i === s.idx
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {v}
            </div>
          ))}
        </div>
      </div>
    ),
  }));
}

function buildSortingPartitionFrames(): StepFrame[] {
  const steps = [
    { arr: [2, 0, 2, 1, 1, 0], lo: 0, mid: 0, hi: 5, note: "Dutch National Flag: arr[mid]=2 -> swap with arr[hi], decrement hi." },
    { arr: [0, 0, 2, 1, 1, 2], lo: 0, mid: 0, hi: 4, note: "arr[mid]=0 -> swap with arr[lo], advance lo & mid." },
    { arr: [0, 0, 1, 1, 2, 2], lo: 2, mid: 4, hi: 3, note: "mid > hi -> Partition complete: [0, 0, 1, 1, 2, 2] in O(N) time, O(1) space!" },
  ];
  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex flex-wrap justify-center gap-2">
          {s.arr.map((v, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold ${
                  i === s.mid
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {v}
              </div>
              <span className="h-4 font-mono text-[10px] text-[var(--accent-secondary)]">
                {i === s.lo ? "L" : i === s.mid ? "M" : i === s.hi ? "H" : ""}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
  }));
}

function buildBracketStackFrames(): StepFrame[] {
  const steps = [
    { input: "({[]})", stack: ["(", "{", "["], idx: 2, note: "Push opening brackets '(', '{', '[' onto LIFO stack." },
    { input: "({[]})", stack: ["(", "{"], idx: 3, note: "See ']': matches stack.top() '[' -> pop '['." },
    { input: "({[]})", stack: [], idx: 5, note: "See '}' then ')': stack is empty at end -> Valid!" },
  ];
  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex gap-1.5 font-mono text-sm">
          {s.input.split("").map((ch, i) => (
            <span
              key={i}
              className={`flex h-9 w-9 items-center justify-center rounded border ${
                i === s.idx
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-bold"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {ch}
            </span>
          ))}
        </div>
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs text-[var(--text)]">
          stack = [{s.stack.join(", ") || "empty"}]
        </div>
      </div>
    ),
  }));
}

function buildRpnStackFrames(): StepFrame[] {
  const steps = [
    { tokens: ["2", "1", "+", "3", "*"], idx: 1, stack: [2, 1], note: "Push operands 2 and 1 onto stack." },
    { tokens: ["2", "1", "+", "3", "*"], idx: 2, stack: [3], note: "Operator '+': pop 1 and 2 -> push (2 + 1) = 3." },
    { tokens: ["2", "1", "+", "3", "*"], idx: 4, stack: [9], note: "Push 3, then '*': pop 3 and 3 -> push (3 * 3) = 9!" },
  ];
  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex gap-1.5 font-mono text-xs">
          {s.tokens.map((t, i) => (
            <span
              key={i}
              className={`rounded border px-3 py-1.5 ${
                i === s.idx
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-bold"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs text-[var(--text)]">
          eval stack = [{s.stack.join(", ")}]
        </div>
      </div>
    ),
  }));
}

function buildCircularQueueFrames(): StepFrame[] {
  const steps = [
    { slots: ["10", "20", "_", "_"], f: 0, r: 2, sz: 2, note: "enqueue(10), enqueue(20): front=0, rear=2, size=2." },
    { slots: ["_", "20", "30", "40"], f: 1, r: 0, sz: 3, note: "dequeue() -> 10 (front=1); enqueue(30), enqueue(40): rear wraps (4 % 4 = 0)!" },
    { slots: ["50", "20", "30", "40"], f: 1, r: 1, sz: 4, note: "enqueue(50) writes at slot 0 -> queue is FULL (size == capacity 4) in O(1)!" },
  ];
  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex gap-4 font-mono text-xs text-[var(--text-secondary)]">
          <span>front = <strong className="text-[var(--text)]">{s.f}</strong></span>
          <span>rear = <strong className="text-[var(--accent)]">{s.r}</strong></span>
          <span>size = <strong className="text-[var(--text)]">{s.sz}/4</strong></span>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {s.slots.map((val, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div
                className={`flex h-11 w-12 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold ${
                  val !== "_"
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "border-dashed border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                }`}
              >
                {val}
              </div>
              <span className="font-mono text-[10px] text-[var(--accent-secondary)]">
                {idx === s.f && idx === s.r ? "F,R" : idx === s.f ? "F" : idx === s.r ? "R" : `[${idx}]`}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
  }));
}

function buildMonotonicDequeFrames(): StepFrame[] {
  const nums = [1, 3, -1, -3, 5, 3];
  const steps = [
    { win: [0, 2], dq: [3, -1], max: 3, note: "Window [1, 3, -1]: pop 1 (<3) from back, keep decreasing deque [3, -1] -> max = 3." },
    { win: [1, 3], dq: [3, -1, -3], max: 3, note: "Window [3, -1, -3]: 3 still in window -> push -3 -> max = 3." },
    { win: [2, 4], dq: [5], max: 5, note: "Window [-1, -3, 5]: 3 expired at front, 5 pops -1 and -3 from back -> deque [5] -> max = 5!" },
  ];
  return steps.map((s) => ({
    caption: s.note,
    render: (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex flex-wrap justify-center gap-2">
          {nums.map((v, i) => {
            const inWin = i >= s.win[0] && i <= s.win[1];
            return (
              <div
                key={i}
                className={`flex h-11 w-11 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold ${
                  inWin
                    ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                }`}
              >
                {v}
              </div>
            );
          })}
        </div>
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs text-[var(--text)]">
          monotonic deque = [{s.dq.join(", ")}] · window max = <strong className="text-[var(--accent)]">{s.max}</strong>
        </div>
      </div>
    ),
  }));
}

export function PatternVisualizer({
  patternId,
  patternSlug,
}: {
  patternId: string;
  patternSlug?: string;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [preset, setPreset] = useState<TwoPointersPreset>("pair_sum");
  const [customInput, setCustomInput] = useState("2, 4, 7, 11, 15");
  const [customTarget, setCustomTarget] = useState("15");

  const key = patternSlug ?? patternId;
  const isTwoPointers = key === "two-pointers" || key === "p-two-pointers";

  const parsedCustomNums = customInput
    .split(/[\s,]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  const parsedTarget = Number.isFinite(Number(customTarget)) ? Number(customTarget) : 15;

  const frames: StepFrame[] = (() => {
    switch (key) {
      case "two-pointers":
      case "p-two-pointers":
        return buildDynamicTwoPointersFrames(preset, parsedCustomNums, parsedTarget);
      case "sliding-window":
      case "p-sliding-window":
        return buildSlidingWindowFrames();
      case "prefix-sum-difference-array":
        return buildPrefixSumFrames();
      case "hashing-frequency-counting":
        return buildHashingFrames();
      case "kadanes-algorithm-maximum-subarray":
        return buildKadaneFrames();
      case "sorting-and-partitioning":
        return buildSortingPartitionFrames();
      case "stack-fundamentals-bracket-processing":
        return buildBracketStackFrames();
      case "stack-simulation-expression-evaluation":
        return buildRpnStackFrames();
      case "monotonic-stack":
      case "p-monotonic-stack":
        return buildMonotonicStackFrames();
      case "queue-fundamentals-implementation-simulation":
        return buildCircularQueueFrames();
      case "deque-monotonic-queue":
        return buildMonotonicDequeFrames();
      case "fast-and-slow-pointers":
      case "p-fast-slow":
        return buildFastSlowFrames();
      case "depth-first-search":
      case "tree-dfs-traversals-subtree-processing":
      case "graph-dfs-connected-components":
      case "p-dfs":
        return buildTraversalFrames("dfs");
      case "breadth-first-search":
      case "bfs-level-order-traversal":
      case "tree-bfs-level-order-traversal":
      case "graph-bfs-multisource-shortest-path":
      case "p-bfs":
        return buildTraversalFrames("bfs");
      case "binary-search-on-arrays":
      case "binary-search-classic":
      case "binary-search-bounds":
      case "binary-search-rotated":
      case "binary-search-on-answer":
      case "p-bs-classic":
      case "p-bs-bounds":
      case "p-bs-rotated":
      case "p-bs-answer":
        return buildBinarySearchAnswerFrames();
      case "1d-dynamic-programming":
      case "p-1d-dp":
        return buildDp1dFrames();
      default:
        return buildTwoPointersFrames();
    }
  })();

  const safeStep = Math.min(stepIndex, frames.length - 1);
  const current = frames[safeStep];

  useEffect(() => {
    if (!isPlaying) return;
    if (safeStep >= frames.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((i) => Math.min(frames.length - 1, i + 1));
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStep, frames.length]);

  return (
    <div className="surface-panel rounded-[12px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
        <div>
          <div className="font-mono text-xs font-medium text-[var(--accent)]">
            Interactive Algorithm Visualisation
          </div>
          <div className="text-xs text-[var(--text-secondary)]">
            Step {safeStep + 1} of {frames.length}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((i) => Math.max(0, i - 1));
            }}
            disabled={safeStep === 0}
            aria-label="Previous step"
            className="btn-3d btn-3d-secondary min-h-[40px] px-3 py-1.5 text-xs sm:min-h-0"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (safeStep >= frames.length - 1) setStepIndex(0);
              setIsPlaying((p) => !p);
            }}
            aria-label={isPlaying ? "Pause animation" : "Play animation"}
            className="btn-3d btn-3d-secondary min-h-[40px] px-3 py-1.5 text-xs sm:min-h-0"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((i) => Math.min(frames.length - 1, i + 1));
            }}
            disabled={safeStep === frames.length - 1}
            aria-label="Next step"
            className="btn-3d btn-3d-primary min-h-[40px] px-3 py-1.5 text-xs sm:min-h-0"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex(0);
            }}
            aria-label="Reset visualisation"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] sm:min-h-0 sm:min-w-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {isTwoPointers ? (
        <div className="mt-3 flex flex-col gap-2.5 border-b border-[var(--border)] pb-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "pair_sum", label: "Sorted Pair Sum", def: "2, 4, 7, 11, 15" },
                { id: "remove_dups", label: "Remove Duplicates", def: "1, 1, 2, 2, 3, 4" },
                { id: "container", label: "Container With Most Water", def: "1, 8, 6, 2, 5, 4, 8, 3" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setPreset(p.id);
                  setCustomInput(p.def);
                  setStepIndex(0);
                }}
                className={`rounded-[6px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                  preset === p.id
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span>Input:</span>
              <input
                type="text"
                value={customInput}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCustomInput(e.target.value);
                  setStepIndex(0);
                }}
                aria-label="Custom array input"
                className="w-36 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-xs text-[var(--text)]"
              />
            </label>
            {preset === "pair_sum" ? (
              <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span>Target:</span>
                <input
                  type="number"
                  value={customTarget}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setCustomTarget(e.target.value);
                    setStepIndex(0);
                  }}
                  aria-label="Target sum"
                  className="w-16 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-xs text-[var(--text)]"
                />
              </label>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="min-h-[155px] max-w-full overflow-x-auto">{current.render}</div>

      <div className="mt-2 space-y-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-sm text-[var(--text)]">
        {current.invariant ? (
          <div className="font-mono text-xs text-[var(--accent)]">
            Invariant: {current.invariant}
          </div>
        ) : null}
        <div>{current.caption}</div>
      </div>
    </div>
  );
}
