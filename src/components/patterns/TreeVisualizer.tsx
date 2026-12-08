"use client";

import React, { useState } from "react";
import { RotateCcw, SkipBack, SkipForward } from "lucide-react";

type TreeMode = "dfs" | "bfs" | "dp" | "lca" | "bst";

function modeFromSlug(slug: string): TreeMode {
  if (slug.includes("bfs")) return "bfs";
  if (slug.includes("diameter") || slug.includes("recursion")) return "dp";
  if (slug.includes("lca")) return "lca";
  if (slug.includes("binary-search-tree")) return "bst";
  return "dfs";
}

interface TreeNodePos {
  id: string;
  label: string;
  x: number;
  y: number;
  parent?: string;
}

const SAMPLE_TREE: TreeNodePos[] = [
  { id: "1", label: "10", x: 160, y: 28 },
  { id: "2", label: "5", x: 85, y: 92, parent: "1" },
  { id: "3", label: "15", x: 235, y: 92, parent: "1" },
  { id: "4", label: "2", x: 45, y: 156, parent: "2" },
  { id: "5", label: "7", x: 125, y: 156, parent: "2" },
  { id: "6", label: "20", x: 275, y: 156, parent: "3" },
];

export function TreeVisualizer({ patternSlug }: { patternSlug: string }) {
  const mode = modeFromSlug(patternSlug);
  const [step, setStep] = useState(0);
  const [dfsOrder, setDfsOrder] = useState<"preorder" | "inorder" | "postorder">("preorder");

  const dfsSteps = {
    preorder: [
      { active: "1", visited: ["1"], note: "Enter 10 (root) -> visit 10, recurse left." },
      { active: "2", visited: ["1", "2"], note: "Enter 5 -> visit 5, recurse left." },
      { active: "4", visited: ["1", "2", "4"], note: "Leaf 2 -> visit 2, backtrack to 5." },
      { active: "5", visited: ["1", "2", "4", "5"], note: "Enter 7 -> visit 7, backtrack to 10." },
      { active: "3", visited: ["1", "2", "4", "5", "3"], note: "Enter 15 -> visit 15, recurse right." },
      { active: "6", visited: ["1", "2", "4", "5", "3", "6"], note: "Preorder complete: [10, 5, 2, 7, 15, 20]." },
    ],
    inorder: [
      { active: "4", visited: ["4"], note: "Descend left to leaf 2 -> visit 2." },
      { active: "2", visited: ["4", "2"], note: "Backtrack to 5 -> visit 5 (between L and R)." },
      { active: "5", visited: ["4", "2", "5"], note: "Visit right child 7, backtrack to 10." },
      { active: "1", visited: ["4", "2", "5", "1"], note: "Visit root 10, descend right to 15." },
      { active: "3", visited: ["4", "2", "5", "1", "3"], note: "Visit 15 (no left child), descend to 20." },
      { active: "6", visited: ["4", "2", "5", "1", "3", "6"], note: "Inorder sorted BST: [2, 5, 7, 10, 15, 20]." },
    ],
    postorder: [
      { active: "4", visited: ["4"], note: "Leaf 2 finishes -> size(2) = 1." },
      { active: "5", visited: ["4", "5"], note: "Leaf 7 finishes -> size(7) = 1." },
      { active: "2", visited: ["4", "5", "2"], note: "Node 5 aggregates L+R -> size(5) = 3." },
      { active: "6", visited: ["4", "5", "2", "6"], note: "Leaf 20 finishes -> size(20) = 1." },
      { active: "3", visited: ["4", "5", "2", "6", "3"], note: "Node 15 aggregates -> size(15) = 2." },
      { active: "1", visited: ["4", "5", "2", "6", "3", "1"], note: "Postorder complete: [2, 7, 5, 20, 15, 10], size(10) = 6." },
    ],
  };

  const modeFrames: Record<
    Exclude<TreeMode, "dfs">,
    Array<{ active: string; visited: string[]; extra: string; note: string }>
  > = {
    bfs: [
      { active: "1", visited: ["1"], extra: "Queue: [10] | Level 0", note: "Push root 10; snapshot size = 1." },
      { active: "2", visited: ["1", "2", "3"], extra: "Queue: [5, 15] | Level 1", note: "Pop 10 -> enqueue 5, 15." },
      { active: "4", visited: ["1", "2", "3", "4", "5", "6"], extra: "Queue: [2, 7, 20] | Level 2", note: "Pop 5, 15 -> enqueue 2, 7, 20. Level-order complete!" },
    ],
    dp: [
      { active: "4", visited: ["4", "5"], extra: "h(2)=1, h(7)=1", note: "Leaves return height 1 upward." },
      { active: "2", visited: ["4", "5", "2"], extra: "at 5: L+R = 2, return h=2", note: "Node 5 updates diameter=max(0, 1+1)=2, returns 2." },
      { active: "1", visited: ["4", "5", "2", "6", "3", "1"], extra: "at 10: L=2, R=2 -> diameter = 4", note: "Root 10 sees L+R = 2+2 = 4 edges (2->5->10->15->20)!" },
    ],
    lca: [
      { active: "4", visited: ["4", "6"], extra: "depth(2)=2, depth(20)=2", note: "Query LCA(2, 20): both already at depth 2." },
      { active: "2", visited: ["4", "6", "2", "3"], extra: "up[2][0]=5 != up[20][0]=15", note: "Jump 2^0: 2->5 and 20->15 (still distinct)." },
      { active: "1", visited: ["4", "6", "2", "3", "1"], extra: "up[5][0] == up[15][0] == 10", note: "Next parent matches! LCA(2, 20) = 10, dist = 2+2-0 = 4." },
    ],
    bst: [
      { active: "1", visited: ["1"], extra: "Search 7 | bounds (-INF, +INF)", note: "At 10: 7 < 10 -> go left into (-INF, 10)." },
      { active: "2", visited: ["1", "2"], extra: "At 5 | bounds (-INF, 10)", note: "At 5: 7 > 5 -> go right into (5, 10)." },
      { active: "5", visited: ["1", "2", "5"], extra: "Found 7 inside (5, 10)!", note: "7 == 7 -> valid BST hit in O(h) steps!" },
    ],
  };

  const activeList = mode === "dfs" ? dfsSteps[dfsOrder] : modeFrames[mode];
  const current = activeList[Math.min(step, activeList.length - 1)];

  return (
    <section className="surface-panel rounded-[10px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="font-mono text-xs text-[var(--accent)]">Interactive Tree Lab</div>
          <h2 className="mt-0.5 text-lg text-[var(--text)] sm:text-xl">
            {mode === "dfs"
              ? "DFS Traversal & Subtree Stepper"
              : mode === "bfs"
              ? "BFS Level-Order Queue Stepper"
              : mode === "dp"
              ? "Bottom-Up Height & Diameter DP"
              : mode === "lca"
              ? "Binary Lifting LCA & Depth Alignment"
              : "BST Search & Subtree Bound Validation"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {mode === "dfs" && (
            <div className="flex rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-xs">
              {(["preorder", "inorder", "postorder"] as const).map((ord) => (
                <button
                  key={ord}
                  type="button"
                  onClick={() => {
                    setDfsOrder(ord);
                    setStep(0);
                  }}
                  className={`min-h-[36px] rounded-[6px] px-2.5 py-1 capitalize font-medium sm:min-h-0 ${
                    dfsOrder === ord
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  {ord}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              aria-label="Previous step"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text)] disabled:opacity-40 sm:min-h-0 sm:min-w-0"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              Step {Math.min(step, activeList.length - 1) + 1} / {activeList.length}
            </span>
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(activeList.length - 1, s + 1))}
              disabled={step >= activeList.length - 1}
              aria-label="Next step"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text)] disabled:opacity-40 sm:min-h-0 sm:min-w-0"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setStep(0)}
              aria-label="Reset tree animation"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text)] sm:min-h-0 sm:min-w-0"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6">
          <svg
            viewBox="0 0 320 190"
            className="w-full max-w-[340px] rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/50 p-2"
            aria-label="Binary tree algorithm visualization"
          >
            {SAMPLE_TREE.map((node) => {
              if (!node.parent) return null;
              const p = SAMPLE_TREE.find((n) => n.id === node.parent);
              if (!p) return null;
              return (
                <line
                  key={`edge-${node.id}`}
                  x1={p.x}
                  y1={p.y}
                  x2={node.x}
                  y2={node.y}
                  stroke="var(--border)"
                  strokeWidth="2"
                />
              );
            })}
            {SAMPLE_TREE.map((node) => {
              const isActive = current.active === node.id;
              const isVisited = current.visited.includes(node.id);
              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="18"
                    fill={
                      isActive
                        ? "var(--accent)"
                        : isVisited
                        ? "var(--accent-soft)"
                        : "var(--surface)"
                    }
                    stroke={
                      isActive || isVisited ? "var(--accent)" : "var(--border)"
                    }
                    strokeWidth="2"
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontFamily="monospace"
                    fontWeight="600"
                    fill={isActive ? "var(--accent-fg)" : "var(--text)"}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-3 md:col-span-6">
          {"extra" in current && typeof current.extra === "string" ? (
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 font-mono text-xs text-[var(--accent)]">
              {current.extra}
            </div>
          ) : null}
          <p className="text-sm leading-relaxed text-[var(--text)]">{current.note}</p>
        </div>
      </div>
    </section>
  );
}
