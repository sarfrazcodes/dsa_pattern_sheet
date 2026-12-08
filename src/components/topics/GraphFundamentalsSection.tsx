"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Code2, Network } from "lucide-react";
import {
  GRAPH_FUNDAMENTAL_CONCEPTS,
  GRAPH_REPRESENTATIONS,
} from "@/lib/curriculum/graphFundamentals";

export function GraphFundamentalsSection() {
  const [showAllConcepts, setShowAllConcepts] = useState(false);
  const [selectedRep, setSelectedRep] = useState(1); // Default: Adjacency List
  const [directedMode, setDirectedMode] = useState(false);
  const [weightedMode, setWeightedMode] = useState(false);

  const visibleConcepts = showAllConcepts
    ? GRAPH_FUNDAMENTAL_CONCEPTS
    : GRAPH_FUNDAMENTAL_CONCEPTS.slice(0, 9);

  const activeRep = GRAPH_REPRESENTATIONS[selectedRep];

  return (
    <section className="min-w-0 space-y-5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:space-y-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-4 sm:gap-4 sm:pb-5">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
            <Network className="h-3.5 w-3.5" />
            <span>Part 1 · Graph Fundamentals &amp; C++ Representations</span>
          </div>
          <h2 className="text-xl text-[var(--text)] sm:text-3xl">
            Core Graph Theory &amp; Representation Primer
          </h2>
          <p className="mt-1 max-w-3xl text-xs text-[var(--text-secondary)] sm:text-sm">
            Master the 25 essential graph terms, compare Adjacency Matrix vs Adjacency List memory
            and traversal costs, and understand 0-based (LeetCode) vs 1-based (Codeforces)
            indexing before diving into the 6 patterns.
          </p>
        </div>
      </div>

      {/* Interactive Representation & Graph Type Explorer */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-[var(--text)]">
              Interactive Graph Modes
            </span>
            <div className="flex gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setDirectedMode((v) => !v)}
                className={`rounded-[6px] border px-2.5 py-1 font-medium transition-colors ${
                  directedMode
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                }`}
              >
                {directedMode ? "Directed" : "Undirected"}
              </button>
              <button
                type="button"
                onClick={() => setWeightedMode((v) => !v)}
                className={`rounded-[6px] border px-2.5 py-1 font-medium transition-colors ${
                  weightedMode
                    ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                }`}
              >
                {weightedMode ? "Weighted" : "Unweighted"}
              </button>
            </div>
          </div>

          <svg viewBox="0 0 320 155" className="h-auto w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)]">
            <defs>
              <marker
                id="fund-arrow"
                viewBox="0 0 10 10"
                refX="22"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
              </marker>
            </defs>
            {[
              { x1: 60, y1: 80, x2: 155, y2: 35, w: 4 },
              { x1: 60, y1: 80, x2: 155, y2: 120, w: 2 },
              { x1: 155, y1: 35, x2: 255, y2: 80, w: 7 },
              { x1: 155, y1: 120, x2: 255, y2: 80, w: 3 },
            ].map((e, i) => (
              <g key={i}>
                <line
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke="var(--accent)"
                  strokeWidth={2}
                  markerEnd={directedMode ? "url(#fund-arrow)" : undefined}
                />
                {weightedMode ? (
                  <g>
                    <circle cx={(e.x1 + e.x2) / 2} cy={(e.y1 + e.y2) / 2} r={9} fill="var(--surface)" stroke="var(--border)" />
                    <text
                      x={(e.x1 + e.x2) / 2}
                      y={(e.y1 + e.y2) / 2 + 3.5}
                      textAnchor="middle"
                      className="fill-[var(--text)] font-mono text-[9px] font-bold"
                    >
                      {e.w}
                    </text>
                  </g>
                ) : null}
              </g>
            ))}
            {[
              { id: 0, x: 60, y: 80 },
              { id: 1, x: 155, y: 35 },
              { id: 2, x: 155, y: 120 },
              { id: 3, x: 255, y: 80 },
            ].map((n) => (
              <g key={n.id}>
                <circle cx={n.x} cy={n.y} r={15} fill="var(--surface-2)" stroke="var(--accent)" strokeWidth={2} />
                <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-[var(--text)] font-mono text-xs font-bold">
                  {n.id}
                </text>
              </g>
            ))}
          </svg>

          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            <div className="rounded bg-[var(--surface)] p-2.5">
              <div className="font-mono text-[var(--text-secondary)]">0-based (LeetCode)</div>
              <div className="mt-0.5 font-semibold text-[var(--text)]">Vertices 0 .. n − 1</div>
            </div>
            <div className="rounded bg-[var(--surface)] p-2.5">
              <div className="font-mono text-[var(--text-secondary)]">1-based (Codeforces)</div>
              <div className="mt-0.5 font-semibold text-[var(--text)]">Allocate adj(n + 1)</div>
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--text)]">
              <Code2 className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>C++ Graph Representation</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {GRAPH_REPRESENTATIONS.map((rep, idx) => (
                <button
                  key={rep.name}
                  type="button"
                  onClick={() => setSelectedRep(idx)}
                  className={`rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedRep === idx
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  {rep.name}
                </button>
              ))}
            </div>
          </div>

          <pre className="max-w-full overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text)] sm:p-4">
            {activeRep.cpp}
          </pre>

          <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3 sm:gap-3">
            <div className="rounded-[8px] bg-[var(--surface)] p-3">
              <div className="text-[var(--text-secondary)]">Memory</div>
              <div className="mt-0.5 font-mono font-semibold text-[var(--text)]">{activeRep.memory}</div>
            </div>
            <div className="rounded-[8px] bg-[var(--surface)] p-3">
              <div className="text-[var(--text-secondary)]">Edge Check (u, v)</div>
              <div className="mt-0.5 font-mono font-semibold text-[var(--text)]">{activeRep.edgeCheck}</div>
            </div>
            <div className="rounded-[8px] bg-[var(--surface)] p-3">
              <div className="text-[var(--text-secondary)]">Iterate Neighbors</div>
              <div className="mt-0.5 font-mono font-semibold text-[var(--text)]">{activeRep.iterateNeighbors}</div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text)]">When to use:</strong> {activeRep.whenToUse}
          </p>
        </div>
      </div>

      {/* 25 Essential Graph Concepts */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg text-[var(--text)]">
            25 Essential Graph Concepts
          </h3>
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
                <span>View All 25 Concepts</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
