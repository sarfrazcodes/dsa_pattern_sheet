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
  "hashing-collision-composite-keys": {
    title: "Prefix Frequency Hash & Custom Key Lookup",
    frames: [
      {
        caption: "Subarray Sum Equals K (k=7) on [3, 4, 7, 2]: prefix=0 -> map[0]=1.",
        cells: [{ label: "idx 0 (3)", val: "pref=3", active: true }, { label: "need", val: "3-7=-4" }, { label: "map[3]", val: "1" }],
        rows: [{ label: "Matches", value: "0" }],
      },
      {
        caption: "idx 1 (4): pref=7 -> need 7-7=0! map[0]=1 found -> count += 1. Store map[7]=1.",
        cells: [{ label: "idx 1 (4)", val: "pref=7", active: true }, { label: "need 0", val: "HIT (1)", active: true }, { label: "map[7]", val: "1" }],
        rows: [{ label: "Matches", value: "1 ([3,4])" }],
      },
      {
        caption: "idx 2 (7): pref=14 -> need 14-7=7! map[7]=1 found -> count += 1 ([7]).",
        cells: [{ label: "idx 2 (7)", val: "pref=14", active: true }, { label: "need 7", val: "HIT (1)", active: true }, { label: "map[14]", val: "1" }],
        rows: [{ label: "Matches", value: "2 ([3,4], [7])" }],
      },
    ],
  },
  "bst-ordered-operations-validation": {
    title: "BST Range Validation & Search Pruning",
    frames: [
      {
        caption: "Validate root 10 with bounds (-∞, +∞): valid! Recurse left (5) with (-∞, 10) and right (15) with (10, +∞).",
        cells: [{ label: "node", val: "10", active: true }, { label: "range", val: "(-∞, +∞)" }, { label: "left", val: "5 < 10" }, { label: "right", val: "15 > 10" }],
        rows: [{ label: "Status", value: "Valid root" }],
      },
      {
        caption: "Check right-left child 6 under 15: bounds are (10, 15). Since 6 <= 10 -> INVALID BST!",
        cells: [{ label: "node", val: "6", pruned: true }, { label: "bounds", val: "(10, 15)" }, { label: "6 > 10?", val: "FALSE", pruned: true }],
        rows: [{ label: "Result", value: "Invalid BST (violates ancestor 10)" }],
      },
    ],
  },
  "dsu-connectivity-mst": {
    title: "Disjoint Set Union (Path Compression + Rank)",
    frames: [
      {
        caption: "Initial 4 nodes: parent=[0,1,2,3]. Union(0,1) and Union(2,3) -> 2 components.",
        cells: [{ label: "p[0]", val: "0", active: true }, { label: "p[1]", val: "0" }, { label: "p[2]", val: "2", active: true }, { label: "p[3]", val: "2" }],
        rows: [{ label: "Components", value: "2 ({0,1}, {2,3})" }],
      },
      {
        caption: "Union(1,3): find(1)=0, find(3)=2 -> attach root 2 under 0! find(3) compresses p[3]=0.",
        cells: [{ label: "p[0]", val: "0 (root)", active: true }, { label: "p[1]", val: "0" }, { label: "p[2]", val: "0", active: true }, { label: "p[3]", val: "0 (comp.)", active: true }],
        rows: [{ label: "Components", value: "1 ({0,1,2,3})" }],
      },
    ],
  },
  "sorting-custom-comparators-inversions": {
    title: "Merge Sort & Inversion Counting",
    frames: [
      {
        caption: "Split [5, 2, 6, 1] into sorted halves: Left=[2, 5] and Right=[1, 6].",
        cells: [{ label: "L[0]", val: "2" }, { label: "L[1]", val: "5" }, { label: "R[0]", val: "1", active: true }, { label: "R[1]", val: "6" }],
        rows: [{ label: "Split Inv", value: "2 (from [5,2] and [6,1])" }],
      },
      {
        caption: "Merge: R[0]=1 < L[0]=2 -> all 2 remaining elements in L ([2, 5]) form inversions with 1! (+2 inv).",
        cells: [{ label: "Merged", val: "[1]", active: true }, { label: "Remaining L", val: "[2, 5]", active: true }, { label: "Cross Inv", val: "+2" }],
        rows: [{ label: "Total Inversions", value: "4" }],
      },
      {
        caption: "Finish merge -> [1, 2, 5, 6]. Total inversions = 4 in O(N log N).",
        cells: [{ label: "[0]", val: "1", active: true }, { label: "[1]", val: "2", active: true }, { label: "[2]", val: "5", active: true }, { label: "[3]", val: "6", active: true }],
        rows: [{ label: "Sorted", value: "[1, 2, 5, 6] · Inv = 4" }],
      },
    ],
  },
  "recursion-divide-conquer": {
    title: "Divide & Conquer Recursion Call Tree (pow(2, 5))",
    frames: [
      {
        caption: "pow(2, 5): odd exponent -> split into 2 * pow(2, 2) * pow(2, 2) (halving n).",
        cells: [{ label: "frame 1", val: "pow(2, 5)", active: true }, { label: "frame 2", val: "pow(2, 2)" }, { label: "frame 3", val: "pow(2, 1)" }],
        rows: [{ label: "Depth", value: "O(log N)" }],
      },
      {
        caption: "Base case pow(2, 0)=1 returns up: pow(2,1)=2 -> pow(2,2)=4 -> pow(2,5)=2*4*4 = 32.",
        cells: [{ label: "pow(2,1)", val: "2" }, { label: "pow(2,2)", val: "4", active: true }, { label: "pow(2,5)", val: "32", active: true }],
        rows: [{ label: "Result", value: "32 in 3 multiplications" }],
      },
    ],
  },
  "greedy-exchange-scheduling": {
    title: "Greedy Interval Scheduling (Sort by End Time)",
    frames: [
      {
        caption: "Sort intervals by end: [1,3], [2,4], [3,5], [5,7]. Pick earliest finish [1,3] (lastEnd=3).",
        cells: [{ label: "[1,3]", val: "PICK", active: true }, { label: "[2,4]", val: "wait" }, { label: "[3,5]", val: "wait" }, { label: "[5,7]", val: "wait" }],
        rows: [{ label: "lastEnd", value: "3" }],
      },
      {
        caption: "[2,4] starts 2 < 3 -> OVERLAP (skip). [3,5] starts 3 >= 3 -> PICK! Then [5,7] -> PICK!",
        cells: [{ label: "[1,3]", val: "PICK", active: true }, { label: "[2,4]", val: "SKIP", pruned: true }, { label: "[3,5]", val: "PICK", active: true }, { label: "[5,7]", val: "PICK", active: true }],
        rows: [{ label: "Max Non-Overlapping", value: "3 intervals" }],
      },
    ],
  },
  "bit-manipulation-xor-basis": {
    title: "XOR Cancellation & Linear XOR Basis",
    frames: [
      {
        caption: "Find unique element in [4, 1, 2, 1, 2]: x ^ x = 0. Start acc = 0 -> 0 ^ 4 = 4.",
        cells: [{ label: "4", val: "100", active: true }, { label: "1", val: "001" }, { label: "2", val: "010" }, { label: "acc", val: "100 (4)", active: true }],
        rows: [{ label: "Invariant", value: "Duplicate pairs cancel to 0" }],
      },
      {
        caption: "After XORing 1, 2, 1, 2: (1^1)=0 and (2^2)=0 -> acc = 4 ^ 0 ^ 0 = 4!",
        cells: [{ label: "1^1", val: "000", pruned: true }, { label: "2^2", val: "000", pruned: true }, { label: "acc", val: "100 (4)", active: true }],
        rows: [{ label: "Unique Element", value: "4 in O(N) time, O(1) space" }],
      },
    ],
  },
  "math-combinatorics-matrix-exp": {
    title: "Fast Modular Exponentiation (3^13 mod 1000)",
    frames: [
      {
        caption: "13 in binary = 1101 (8 + 4 + 1). Start res=1, base=3.",
        cells: [{ label: "bit 0 (1)", val: "res=3", active: true }, { label: "base^2", val: "9" }, { label: "bit 1 (0)", val: "skip" }],
        rows: [{ label: "exp", value: "13 -> 6 -> 3" }],
      },
      {
        caption: "bit 2 (1): res = 3 * 81 = 243. bit 3 (1): res = 243 * 561 mod 1000 = 323!",
        cells: [{ label: "bit 2 (1)", val: "res=243", active: true }, { label: "bit 3 (1)", val: "res=323", active: true }],
        rows: [{ label: "3^13 mod 1000", value: "323 in 4 steps" }],
      },
    ],
  },
  "number-theory-sieves-gcd-crt": {
    title: "Sieve of Eratosthenes & Euclidean GCD",
    frames: [
      {
        caption: "Sieve up to 10: start p=2 (prime). Cross out multiples 4, 6, 8, 10.",
        cells: [{ label: "2", val: "PRIME", active: true }, { label: "3", val: "prime" }, { label: "4", val: "X", pruned: true }, { label: "6", val: "X", pruned: true }, { label: "8", val: "X", pruned: true }],
        rows: [{ label: "Next Prime", value: "p = 3" }],
      },
      {
        caption: "p=3 (prime): cross out 9 (starts at p*p=9). Remaining primes: [2, 3, 5, 7].",
        cells: [{ label: "2", val: "PRIME", active: true }, { label: "3", val: "PRIME", active: true }, { label: "5", val: "PRIME", active: true }, { label: "7", val: "PRIME", active: true }, { label: "9", val: "X", pruned: true }],
        rows: [{ label: "Primes <= 10", value: "[2, 3, 5, 7]" }],
      },
    ],
  },
  "string-matching-kmp-z-aho-suffix": {
    title: "KMP Prefix Function (LPS Table) & Match",
    frames: [
      {
        caption: "Build LPS for pattern 'ABABC': lps = [0, 0, 1, 2, 0]. Prefix 'AB' matches suffix 'AB' at idx 3.",
        cells: [{ label: "A", val: "0" }, { label: "B", val: "0" }, { label: "A", val: "1", active: true }, { label: "B", val: "2", active: true }, { label: "C", val: "0" }],
        rows: [{ label: "Pattern", value: "ABABC" }],
      },
      {
        caption: "Mismatch at j=4 in text 'ABABABC': fallback j = lps[3] = 2 (no text backtrack!) -> Match at idx 2!",
        cells: [{ label: "j before", val: "4" }, { label: "lps[3]", val: "2", active: true }, { label: "Match", val: "text[2..6]", active: true }],
        rows: [{ label: "Time", value: "O(N + M) linear" }],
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
