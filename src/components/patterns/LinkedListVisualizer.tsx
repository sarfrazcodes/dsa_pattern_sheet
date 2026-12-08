"use client";

import React, { useState } from "react";
import { RotateCcw, SkipBack, SkipForward } from "lucide-react";

type ModeKey = "dummy" | "fast_slow" | "reversal" | "doubly";

interface StepFrame {
  label: string;
  nodes: Array<{ val: string; highlight?: "accent" | "secondary" | "muted" }>;
  pointers: Record<number, string[]>;
  isDoubly?: boolean;
  hasDummy?: boolean;
  isCycle?: boolean;
}

const FRAMES_BY_MODE: Record<ModeKey, { title: string; frames: StepFrame[] }> = {
  dummy: {
    title: "Dummy Node Deletion (Remove 6)",
    frames: [
      {
        label: "Attach Dummy before HEAD so prev starts at Dummy.",
        hasDummy: true,
        nodes: [{ val: "D" }, { val: "1" }, { val: "6", highlight: "secondary" }, { val: "3" }],
        pointers: { 0: ["prev"], 1: ["HEAD / curr"] },
      },
      {
        label: "1 != 6 -> advance prev and curr forward.",
        hasDummy: true,
        nodes: [{ val: "D" }, { val: "1" }, { val: "6", highlight: "secondary" }, { val: "3" }],
        pointers: { 1: ["prev"], 2: ["curr"] },
      },
      {
        label: "curr == 6 -> rewire prev->next = curr->next (bypass 6).",
        hasDummy: true,
        nodes: [{ val: "D" }, { val: "1", highlight: "accent" }, { val: "3", highlight: "accent" }],
        pointers: { 1: ["prev"], 2: ["curr"] },
      },
    ],
  },
  fast_slow: {
    title: "Fast & Slow Pointers (Middle / Cycle)",
    frames: [
      {
        label: "Initialize slow = HEAD, fast = HEAD.",
        nodes: [{ val: "1" }, { val: "2" }, { val: "3" }, { val: "4" }, { val: "5" }],
        pointers: { 0: ["slow", "fast"] },
      },
      {
        label: "Step 1: slow moves +1 (2), fast moves +2 (3).",
        nodes: [{ val: "1" }, { val: "2", highlight: "accent" }, { val: "3", highlight: "secondary" }, { val: "4" }, { val: "5" }],
        pointers: { 1: ["slow"], 2: ["fast"] },
      },
      {
        label: "Step 2: slow moves +1 (3), fast moves +2 (5). fast->next is NULL -> slow is middle!",
        nodes: [{ val: "1" }, { val: "2" }, { val: "3", highlight: "accent" }, { val: "4" }, { val: "5", highlight: "secondary" }],
        pointers: { 2: ["slow (MID)"], 4: ["fast"] },
      },
    ],
  },
  reversal: {
    title: "Iterative 4-Step Pointer Reversal",
    frames: [
      {
        label: "Initial: prev = NULL, curr = HEAD (1).",
        nodes: [{ val: "1" }, { val: "2" }, { val: "3" }],
        pointers: { 0: ["curr"] },
      },
      {
        label: "Save nextNode=2, flip 1->NULL, advance prev=1, curr=2.",
        nodes: [{ val: "1", highlight: "accent" }, { val: "2" }, { val: "3" }],
        pointers: { 0: ["prev"], 1: ["curr"] },
      },
      {
        label: "Save nextNode=3, flip 2->1, advance prev=2, curr=3.",
        nodes: [{ val: "2", highlight: "accent" }, { val: "1" }, { val: "3" }],
        pointers: { 0: ["prev"], 2: ["curr"] },
      },
      {
        label: "Flip 3->2, curr=NULL. Return prev as new HEAD: 3 -> 2 -> 1 -> NULL.",
        nodes: [{ val: "3", highlight: "accent" }, { val: "2" }, { val: "1" }],
        pointers: { 0: ["HEAD (prev)"] },
      },
    ],
  },
  doubly: {
    title: "Doubly Linked Sentinel Splice (LRU Move-to-Front)",
    frames: [
      {
        label: "Sentinel HEAD <-> [A] <-> [B] <-> TAIL. Access [B].",
        isDoubly: true,
        hasDummy: true,
        nodes: [{ val: "H" }, { val: "A" }, { val: "B", highlight: "secondary" }, { val: "T" }],
        pointers: { 0: ["HEAD"], 2: ["target"], 3: ["TAIL"] },
      },
      {
        label: "Unlink [B] in O(1): A->next = TAIL, TAIL->prev = A.",
        isDoubly: true,
        hasDummy: true,
        nodes: [{ val: "H" }, { val: "A" }, { val: "T" }],
        pointers: { 0: ["HEAD"], 2: ["TAIL"] },
      },
      {
        label: "Insert [B] right after HEAD: HEAD <-> [B] <-> [A] <-> TAIL.",
        isDoubly: true,
        hasDummy: true,
        nodes: [{ val: "H" }, { val: "B", highlight: "accent" }, { val: "A" }, { val: "T" }],
        pointers: { 0: ["HEAD"], 1: ["MRU"], 3: ["TAIL"] },
      },
    ],
  },
};

function modeFromSlug(slug: string): ModeKey {
  if (slug.includes("fast-slow")) return "fast_slow";
  if (slug.includes("reversal")) return "reversal";
  if (slug.includes("merge-doubly")) return "doubly";
  return "dummy";
}

export function LinkedListVisualizer({ patternSlug }: { patternSlug: string }) {
  const mode = modeFromSlug(patternSlug);
  const { title, frames } = FRAMES_BY_MODE[mode];
  const [step, setStep] = useState(0);
  const frame = frames[step];

  return (
    <section className="surface-panel rounded-[10px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="font-mono text-xs text-[var(--accent)]">Interactive Linked-List Lab</div>
          <h2 className="mt-0.5 text-lg text-[var(--text)] sm:text-xl">{title}</h2>
        </div>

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
            Step {step + 1} / {frames.length}
          </span>
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(frames.length - 1, s + 1))}
            disabled={step === frames.length - 1}
            aria-label="Next step"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text)] disabled:opacity-40 sm:min-h-0 sm:min-w-0"
          >
            <SkipForward className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            aria-label="Reset animation"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text)] sm:min-h-0 sm:min-w-0"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--text-secondary)] sm:mt-4 sm:text-sm">{frame.label}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/60 p-3 sm:mt-5 sm:p-5">
        {frame.nodes.map((node, idx) => {
          const ptrs = frame.pointers[idx] ?? [];
          const borderClass =
            node.highlight === "accent"
              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
              : node.highlight === "secondary"
                ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]";

          return (
            <React.Fragment key={`${idx}-${node.val}`}>
              <div className="flex flex-col items-center gap-1.5">
                <div className="min-h-[18px] font-mono text-[10px] font-semibold text-[var(--accent)]">
                  {ptrs.join(" · ")}
                </div>
                <div
                  className={`flex h-12 min-w-[56px] items-center justify-center rounded-[8px] border-2 px-3 font-mono text-sm font-semibold transition-colors ${borderClass}`}
                >
                  {node.val}
                </div>
              </div>
              <span className="mt-5 font-mono text-sm text-[var(--text-secondary)]">
                {frame.isDoubly ? "⇄" : "→"}
              </span>
            </React.Fragment>
          );
        })}
        <div className="mt-5 rounded-[6px] border border-dashed border-[var(--border)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)]">
          NULL
        </div>
      </div>
    </section>
  );
}
