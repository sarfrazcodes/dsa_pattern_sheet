"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw, StepForward } from "lucide-react";
import type { RecognitionVisualSpec } from "@/domain/recognitionVisuals";

interface RecognitionProblemVisualProps {
  spec: RecognitionVisualSpec;
  challengeId: string;
}

const SAMPLE_ARRAY = [2, -1, 4, 3, -2, 5];
const SAMPLE_SORTED = [1, 3, 5, 8, 12, 16];
const SAMPLE_CHARS = ["a", "b", "c", "b", "a", "c"];

export function RecognitionProblemVisual({
  spec,
  challengeId,
}: RecognitionProblemVisualProps) {
  const [step, setStep] = useState(0);
  const [stackItems, setStackItems] = useState<number[]>([3, 7, 2]);
  const [queueItems, setQueueItems] = useState<number[]>([4, 9, 1]);
  const [bits, setBits] = useState<number[]>([0, 0, 1, 0, 1, 1, 0, 1]);

  // Reset interactive state whenever the user moves to a new challenge
  useEffect(() => {
    setStep(0);
    setStackItems([3, 7, 2]);
    setQueueItems([4, 9, 1]);
    setBits([0, 0, 1, 0, 1, 1, 0, 1]);
  }, [challengeId]);

  return (
    <div className="flex h-full flex-col justify-between rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:p-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[11px] font-semibold text-[var(--accent)]">
            {spec.title}
          </div>
          <div className="truncate text-[11px] text-[var(--text-secondary)]">
            {spec.subtitle}
          </div>
        </div>
        <VisualControls
          spec={spec}
          step={step}
          setStep={setStep}
          setStackItems={setStackItems}
          setQueueItems={setQueueItems}
          setBits={setBits}
        />
      </div>

      <div className="flex min-h-[128px] items-center justify-center overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-3">
        {renderVisualBody({
          spec,
          step,
          setStep,
          stackItems,
          queueItems,
          bits,
          setBits,
        })}
      </div>
    </div>
  );
}

function VisualControls({
  spec,
  step,
  setStep,
  setStackItems,
  setQueueItems,
  setBits,
}: {
  spec: RecognitionVisualSpec;
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  setStackItems: React.Dispatch<React.SetStateAction<number[]>>;
  setQueueItems: React.Dispatch<React.SetStateAction<number[]>>;
  setBits: React.Dispatch<React.SetStateAction<number[]>>;
}) {
  if (spec.kind === "stack") {
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() =>
            setStackItems((prev) =>
              prev.length >= 5 ? prev : [...prev, ((prev.length * 3 + 5) % 9) + 1]
            )
          }
          className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          Push
        </button>
        <button
          type="button"
          onClick={() => setStackItems((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev))}
          className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          Pop
        </button>
      </div>
    );
  }

  if (spec.kind === "queue") {
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() =>
            setQueueItems((prev) =>
              prev.length >= 5 ? prev : [...prev, ((prev.length * 4 + 3) % 9) + 1]
            )
          }
          className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          Enq
        </button>
        <button
          type="button"
          onClick={() => setQueueItems((prev) => (prev.length > 1 ? prev.slice(1) : prev))}
          className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          Deq
        </button>
      </div>
    );
  }

  if (spec.kind === "bit_register") {
    return (
      <button
        type="button"
        onClick={() => setBits([0, 0, 1, 0, 1, 1, 0, 1])}
        className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
      >
        <RotateCcw className="h-2.5 w-2.5" />
        Reset
      </button>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={() => setStep((s) => (s + 1) % 6)}
        className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
      >
        <StepForward className="h-2.5 w-2.5 text-[var(--accent)]" />
        <span>Step</span>
      </button>
      {step > 0 ? (
        <button
          type="button"
          onClick={() => setStep(0)}
          aria-label="Reset visual step"
          className="inline-flex items-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--text-secondary)] hover:text-[var(--text)]"
        >
          <RotateCcw className="h-2.5 w-2.5" />
        </button>
      ) : null}
    </div>
  );
}

function renderVisualBody({
  spec,
  step,
  setStep,
  stackItems,
  queueItems,
  bits,
  setBits,
}: {
  spec: RecognitionVisualSpec;
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  stackItems: number[];
  queueItems: number[];
  bits: number[];
  setBits: React.Dispatch<React.SetStateAction<number[]>>;
}) {
  switch (spec.kind) {
    case "array":
    case "array_sorted":
    case "array_subarray": {
      const data = spec.kind === "array_sorted" ? SAMPLE_SORTED : SAMPLE_ARRAY;
      const left = spec.kind === "array_subarray" ? step % 4 : step % 3;
      const right = spec.kind === "array_subarray" ? Math.min(5, left + 2) : 5 - (step % 3);
      const lo = Math.min(left, right);
      const hi = Math.max(left, right);
      const rangeSum = data.slice(lo, hi + 1).reduce((a, b) => a + b, 0);

      return (
        <div className="w-full space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5">
            {data.map((val, idx) => {
              const inRange =
                spec.kind === "array_subarray"
                  ? idx >= lo && idx <= hi
                  : idx === lo || idx === hi;
              const isEdge = idx === lo || idx === hi;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  className={`flex flex-col items-center rounded-[6px] border py-1.5 font-mono transition-colors ${
                    inRange
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                      : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)]"
                  }`}
                >
                  <span className="text-xs font-semibold sm:text-sm">{val}</span>
                  <span className="text-[9px] opacity-75">[{idx}]</span>
                  <span className="mt-0.5 h-3 text-[9px] font-bold text-[var(--accent)]">
                    {isEdge ? (idx === lo && idx === hi ? "L,R" : idx === lo ? "L" : "R") : ""}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-secondary)]">
            <span>
              Range [{lo}..{hi}]
            </span>
            {spec.kind === "array_subarray" ? (
              <span>Subarray sum = {rangeSum}</span>
            ) : (
              <span>
                vals: ({data[lo]}, {data[hi]})
              </span>
            )}
          </div>
        </div>
      );
    }

    case "string": {
      const lo = step % 4;
      const hi = Math.min(5, lo + 2);
      return (
        <div className="w-full space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5">
            {SAMPLE_CHARS.map((ch, idx) => {
              const active = idx >= lo && idx <= hi;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  className={`flex flex-col items-center rounded-[6px] border py-1.5 font-mono transition-colors ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                      : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)]"
                  }`}
                >
                  <span className="text-sm font-semibold">&apos;{ch}&apos;</span>
                  <span className="text-[9px] opacity-75">{idx}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-secondary)]">
            <span>Slice s[{lo}..{hi}]</span>
            <span>&quot;{SAMPLE_CHARS.slice(lo, hi + 1).join("")}&quot;</span>
          </div>
        </div>
      );
    }

    case "matrix": {
      const activeR = Math.floor(step / 3) % 3;
      const activeC = step % 3;
      const grid = [
        [1, 3, 5],
        [2, 4, 8],
        [6, 7, 9],
      ];
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="grid grid-cols-3 gap-1.5">
            {grid.map((row, r) =>
              row.map((val, c) => {
                const active = r === activeR && c === activeC;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => setStep(r * 3 + c)}
                    className={`flex h-9 w-11 items-center justify-center rounded-[6px] border font-mono text-xs font-semibold transition-colors ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                    }`}
                  >
                    {val}
                  </button>
                );
              })
            )}
          </div>
          <div className="font-mono text-[10px] text-[var(--text-secondary)]">
            Cell ({activeR}, {activeC}) = {grid[activeR][activeC]}
          </div>
        </div>
      );
    }

    case "stack": {
      return (
        <div className="flex w-full items-end justify-center gap-4">
          <div className="flex w-28 flex-col-reverse gap-1 rounded-b-[8px] border-x-2 border-b-2 border-[var(--border)] px-2 pb-2 pt-1">
            {stackItems.map((val, idx) => {
              const isTop = idx === stackItems.length - 1;
              return (
                <div
                  key={`${idx}-${val}`}
                  className={`flex items-center justify-between rounded-[4px] border px-2.5 py-1 font-mono text-xs font-semibold ${
                    isTop
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                  }`}
                >
                  <span>{val}</span>
                  {isTop ? <span className="text-[9px]">TOP</span> : null}
                </div>
              );
            })}
          </div>
          <div className="font-mono text-[10px] text-[var(--text-secondary)]">
            <div>size: {stackItems.length}</div>
            <div>top: {stackItems[stackItems.length - 1]}</div>
          </div>
        </div>
      );
    }

    case "queue": {
      return (
        <div className="w-full space-y-2">
          <div className="flex items-center justify-center gap-1.5 overflow-hidden">
            {queueItems.map((val, idx) => {
              const isFront = idx === 0;
              const isRear = idx === queueItems.length - 1;
              return (
                <div
                  key={`${idx}-${val}`}
                  className={`flex min-w-[40px] flex-col items-center rounded-[6px] border px-2 py-1.5 font-mono ${
                    isFront
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : isRear
                      ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
                      : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                  }`}
                >
                  <span className="text-xs font-semibold">{val}</span>
                  <span className="text-[8px] font-bold">
                    {isFront && isRear ? "F/R" : isFront ? "FRONT" : isRear ? "REAR" : "·"}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="text-center font-mono text-[10px] text-[var(--text-secondary)]">
            FIFO: dequeue from front · enqueue at rear
          </div>
        </div>
      );
    }

    case "linked_list": {
      const nodes = [10, 20, 30, 40];
      const curr = step % nodes.length;
      return (
        <div className="w-full space-y-2.5">
          <div className="flex items-center justify-center gap-1 sm:gap-2">
            {nodes.map((val, idx) => {
              const isCurr = idx === curr;
              const isNext = idx === curr + 1;
              return (
                <React.Fragment key={val}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-9 w-10 items-center justify-center rounded-[6px] border font-mono text-xs font-semibold ${
                        isCurr
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : isNext
                          ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
                          : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                      }`}
                    >
                      {val}
                    </div>
                    <span className="mt-0.5 h-3 font-mono text-[9px] font-bold text-[var(--accent)]">
                      {isCurr ? "curr" : isNext ? "next" : ""}
                    </span>
                  </div>
                  <span className="mb-3 font-mono text-xs text-[var(--text-secondary)]">→</span>
                </React.Fragment>
              );
            })}
            <span className="mb-3 font-mono text-[11px] text-[var(--text-secondary)]">null</span>
          </div>
        </div>
      );
    }

    case "tree":
    case "heap":
    case "recursion_tree": {
      const nodes =
        spec.kind === "heap"
          ? [
              { id: 0, label: "2", x: 140, y: 20 },
              { id: 1, label: "5", x: 80, y: 60 },
              { id: 2, label: "7", x: 200, y: 60 },
              { id: 3, label: "9", x: 45, y: 102 },
              { id: 4, label: "8", x: 115, y: 102 },
              { id: 5, label: "11", x: 170, y: 102 },
            ]
          : [
              { id: 0, label: "8", x: 140, y: 20 },
              { id: 1, label: "4", x: 80, y: 60 },
              { id: 2, label: "12", x: 200, y: 60 },
              { id: 3, label: "2", x: 45, y: 102 },
              { id: 4, label: "6", x: 115, y: 102 },
              { id: 5, label: "14", x: 235, y: 102 },
            ];
      const edges =
        spec.kind === "heap"
          ? [
              [0, 1],
              [0, 2],
              [1, 3],
              [1, 4],
              [2, 5],
            ]
          : [
              [0, 1],
              [0, 2],
              [1, 3],
              [1, 4],
              [2, 5],
            ];
      const active = step % nodes.length;
      return (
        <svg viewBox="0 0 280 124" className="h-[118px] w-full max-w-[280px]">
          {edges.map(([u, v]) => (
            <line
              key={`${u}-${v}`}
              x1={nodes[u].x}
              y1={nodes[u].y}
              x2={nodes[v].x}
              y2={nodes[v].y}
              stroke="var(--border)"
              strokeWidth="1.75"
            />
          ))}
          {nodes.map((n) => {
            const isActive = n.id === active;
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="14"
                  fill={isActive ? "var(--accent-soft)" : "var(--surface-2)"}
                  stroke={isActive ? "var(--accent)" : "var(--border)"}
                  strokeWidth={isActive ? "2" : "1.5"}
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className="fill-[var(--text)] font-mono text-[10px] font-semibold"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case "graph":
    case "dsu": {
      const nodes = [
        { id: 0, label: "0", x: 52, y: 32 },
        { id: 1, label: "1", x: 140, y: 24 },
        { id: 2, label: "2", x: 228, y: 36 },
        { id: 3, label: "3", x: 92, y: 94 },
        { id: 4, label: "4", x: 188, y: 94 },
      ];
      const edges = [
        { u: 0, v: 1, w: 2 },
        { u: 1, v: 2, w: 4 },
        { u: 0, v: 3, w: 1 },
        { u: 1, v: 3, w: 3 },
        { u: 3, v: 4, w: 5 },
        { u: 2, v: 4, w: 2 },
      ];
      const active = step % nodes.length;
      return (
        <svg viewBox="0 0 280 120" className="h-[116px] w-full max-w-[280px]">
          {spec.directed ? (
            <defs>
              <marker
                id="pr-arrow"
                markerWidth="6"
                markerHeight="6"
                refX="14"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L6,3 L0,6 Z" fill="var(--text-secondary)" />
              </marker>
            </defs>
          ) : null}
          {edges.map(({ u, v, w }) => {
            const mx = (nodes[u].x + nodes[v].x) / 2;
            const my = (nodes[u].y + nodes[v].y) / 2;
            return (
              <g key={`${u}-${v}`}>
                <line
                  x1={nodes[u].x}
                  y1={nodes[u].y}
                  x2={nodes[v].x}
                  y2={nodes[v].y}
                  stroke="var(--border)"
                  strokeWidth="1.75"
                  markerEnd={spec.directed ? "url(#pr-arrow)" : undefined}
                />
                {spec.weighted ? (
                  <text
                    x={mx}
                    y={my - 3}
                    textAnchor="middle"
                    className="fill-[var(--accent-secondary)] font-mono text-[9px] font-semibold"
                  >
                    {w}
                  </text>
                ) : null}
              </g>
            );
          })}
          {nodes.map((n) => {
            const isActive = n.id === active;
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="13"
                  fill={isActive ? "var(--accent-soft)" : "var(--surface-2)"}
                  stroke={isActive ? "var(--accent)" : "var(--border)"}
                  strokeWidth={isActive ? "2" : "1.5"}
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className="fill-[var(--text)] font-mono text-[10px] font-semibold"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case "dp_table": {
      if (spec.is2D) {
        const activeR = (Math.floor(step / 3) % 2) + 1;
        const activeC = (step % 3) + 1;
        const cells = [
          [0, 0, 0, 0],
          [0, 1, 1, 2],
          [0, 1, 2, 3],
        ];
        return (
          <div className="flex flex-col items-center gap-2">
            <div className="grid grid-cols-4 gap-1">
              {cells.map((row, r) =>
                row.map((val, c) => {
                  const isTarget = r === activeR && c === activeC;
                  const isDep =
                    (r === activeR - 1 && c === activeC) ||
                    (r === activeR && c === activeC - 1);
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`flex h-8 w-10 items-center justify-center rounded-[5px] border font-mono text-xs font-semibold ${
                        isTarget
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : isDep
                          ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
                          : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {val}
                    </div>
                  );
                })
              )}
            </div>
            <div className="font-mono text-[10px] text-[var(--text-secondary)]">
              dp[{activeR}][{activeC}] depends on top &amp; left states
            </div>
          </div>
        );
      }

      const dp = [1, 1, 2, 3, 5, 8];
      const idx = Math.max(2, step % dp.length);
      return (
        <div className="w-full space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5">
            {dp.map((val, i) => {
              const isTarget = i === idx;
              const isDep = i === idx - 1 || i === idx - 2;
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center rounded-[6px] border py-1.5 font-mono ${
                    isTarget
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : isDep
                      ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
                      : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)]"
                  }`}
                >
                  <span className="text-xs font-semibold">{val}</span>
                  <span className="text-[9px]">dp[{i}]</span>
                </div>
              );
            })}
          </div>
          <div className="text-center font-mono text-[10px] text-[var(--text-secondary)]">
            dp[{idx}] ← transitions from previous states
          </div>
        </div>
      );
    }

    case "trie": {
      const activeIdx = step % 3;
      return (
        <svg viewBox="0 0 260 120" className="h-[114px] w-full max-w-[260px]">
          <line x1="130" y1="20" x2="78" y2="60" stroke="var(--accent)" strokeWidth="1.75" />
          <line x1="130" y1="20" x2="182" y2="60" stroke="var(--border)" strokeWidth="1.5" />
          <line x1="78" y1="60" x2="54" y2="100" stroke="var(--accent)" strokeWidth="1.75" />
          <line x1="78" y1="60" x2="106" y2="100" stroke="var(--border)" strokeWidth="1.5" />
          {[
            { x: 130, y: 20, label: "*", active: activeIdx === 0 },
            { x: 78, y: 60, label: "c", active: activeIdx === 1 },
            { x: 182, y: 60, label: "d", active: false },
            { x: 54, y: 100, label: "a", active: activeIdx === 2 },
            { x: 106, y: 100, label: "o", active: false },
          ].map((n, i) => (
            <g key={i}>
              <circle
                cx={n.x}
                cy={n.y}
                r="13"
                fill={n.active ? "var(--accent-soft)" : "var(--surface-2)"}
                stroke={n.active ? "var(--accent)" : "var(--border)"}
                strokeWidth="1.75"
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                className="fill-[var(--text)] font-mono text-[10px] font-semibold"
              >
                {n.label}
              </text>
            </g>
          ))}
        </svg>
      );
    }

    case "segment_tree": {
      const highlightLeft = step % 2 === 0;
      return (
        <svg viewBox="0 0 280 116" className="h-[112px] w-full max-w-[280px]">
          <line x1="140" y1="24" x2="76" y2="66" stroke="var(--border)" strokeWidth="1.5" />
          <line x1="140" y1="24" x2="204" y2="66" stroke="var(--border)" strokeWidth="1.5" />
          <line x1="76" y1="66" x2="44" y2="98" stroke="var(--border)" strokeWidth="1.5" />
          <line x1="76" y1="66" x2="108" y2="98" stroke="var(--border)" strokeWidth="1.5" />
          {[
            { x: 140, y: 24, w: 68, label: "[0..7]", active: false },
            { x: 76, y: 66, w: 58, label: "[0..3]", active: highlightLeft },
            { x: 204, y: 66, w: 58, label: "[4..7]", active: !highlightLeft },
            { x: 44, y: 98, w: 48, label: "[0..1]", active: highlightLeft },
            { x: 108, y: 98, w: 48, label: "[2..3]", active: false },
          ].map((n) => (
            <g key={n.label}>
              <rect
                x={n.x - n.w / 2}
                y={n.y - 11}
                width={n.w}
                height="22"
                rx="5"
                fill={n.active ? "var(--accent-soft)" : "var(--surface-2)"}
                stroke={n.active ? "var(--accent)" : "var(--border)"}
                strokeWidth="1.5"
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                className="fill-[var(--text)] font-mono text-[10px] font-semibold"
              >
                {n.label}
              </text>
            </g>
          ))}
        </svg>
      );
    }

    case "bit_register": {
      const value = bits.reduce((acc, b, idx) => acc + (b << (bits.length - 1 - idx)), 0);
      return (
        <div className="w-full space-y-2.5">
          <div className="grid grid-cols-8 gap-1">
            {bits.map((b, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setBits((prev) => prev.map((v, i) => (i === idx ? (v ? 0 : 1) : v)))
                }
                className={`flex flex-col items-center rounded-[5px] border py-1 font-mono ${
                  b === 1
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)]"
                }`}
              >
                <span className="text-xs font-bold">{b}</span>
                <span className="text-[8px]">b{7 - idx}</span>
              </button>
            ))}
          </div>
          <div className="text-center font-mono text-[10px] text-[var(--text-secondary)]">
            Decimal: {value} · Click any bit to toggle
          </div>
        </div>
      );
    }

    case "geometry": {
      const pts = [
        { x: 40, y: 92 },
        { x: 105, y: 34 },
        { x: 185, y: 74 },
        { x: 232, y: 28 },
      ];
      const active = step % pts.length;
      return (
        <svg viewBox="0 0 260 116" className="h-[112px] w-full max-w-[260px]">
          <line x1="20" y1="100" x2="248" y2="100" stroke="var(--border)" strokeWidth="1" />
          <line x1="20" y1="12" x2="20" y2="100" stroke="var(--border)" strokeWidth="1" />
          <polyline
            points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="var(--accent-secondary)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          {pts.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={i === active ? "6" : "4"}
              fill={i === active ? "var(--accent)" : "var(--surface-2)"}
              stroke="var(--accent)"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      );
    }
  }
}
