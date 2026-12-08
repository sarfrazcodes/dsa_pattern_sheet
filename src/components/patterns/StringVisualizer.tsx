"use client";

import React, { useState } from "react";
import { RotateCcw, SkipBack, SkipForward } from "lucide-react";

type StringMode = "frequency" | "two_pointers" | "sliding_window" | "kmp_z";

function modeFromSlug(slug: string): StringMode {
  if (slug.includes("two-pointers")) return "two_pointers";
  if (slug.includes("sliding-window")) return "sliding_window";
  if (slug.includes("kmp") || slug.includes("matching")) return "kmp_z";
  return "frequency";
}

export function StringVisualizer({ patternSlug }: { patternSlug: string }) {
  const mode = modeFromSlug(patternSlug);
  const [step, setStep] = useState(0);
  const [matchAlgo, setMatchAlgo] = useState<"kmp" | "z">("kmp");

  if (mode === "frequency") {
    const word = "anagram";
    const clamped = Math.min(step, word.length);
    const counts: Record<string, number> = {};
    for (let i = 0; i < clamped; i++) {
      counts[word[i]] = (counts[word[i]] ?? 0) + 1;
    }

    return (
      <section className="surface-panel rounded-[10px] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <div className="font-mono text-xs text-[var(--accent)]">Interactive String Lab</div>
            <h2 className="mt-0.5 text-xl text-[var(--text)]">
              Frequency Array Traversal (&ldquo;{word}&rdquo;)
            </h2>
          </div>
          <StepControls
            step={clamped}
            max={word.length}
            onPrev={() => setStep((s) => Math.max(0, s - 1))}
            onNext={() => setStep((s) => Math.min(word.length, s + 1))}
            onReset={() => setStep(0)}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {word.split("").map((ch, idx) => (
            <div
              key={idx}
              className={`flex h-11 w-11 items-center justify-center rounded-[8px] border font-mono text-sm font-semibold ${
                idx === clamped - 1
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : idx < clamped
                  ? "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
              }`}
            >
              {ch}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {["a", "g", "m", "n", "r"].map((ch) => (
            <div
              key={ch}
              className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 font-mono text-xs text-[var(--text)]"
            >
              freq[&apos;{ch}&apos;] ={" "}
              <span className="font-semibold text-[var(--accent)]">{counts[ch] ?? 0}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (mode === "two_pointers") {
    const word = "racecar";
    const pairs = [
      { l: 0, r: 6, note: "Compare s[0]='r' and s[6]='r' -> match, move inward." },
      { l: 1, r: 5, note: "Compare s[1]='a' and s[5]='a' -> match, move inward." },
      { l: 2, r: 4, note: "Compare s[2]='c' and s[4]='c' -> match, move inward." },
      { l: 3, r: 3, note: "left == right (index 3) -> valid palindrome!" },
    ];
    const current = pairs[Math.min(step, pairs.length - 1)];

    return (
      <section className="surface-panel rounded-[10px] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <div className="font-mono text-xs text-[var(--accent)]">Interactive String Lab</div>
            <h2 className="mt-0.5 text-xl text-[var(--text)]">
              Opposite-Direction Two Pointers (&ldquo;{word}&rdquo;)
            </h2>
          </div>
          <StepControls
            step={Math.min(step, pairs.length - 1)}
            max={pairs.length - 1}
            onPrev={() => setStep((s) => Math.max(0, s - 1))}
            onNext={() => setStep((s) => Math.min(pairs.length - 1, s + 1))}
            onReset={() => setStep(0)}
          />
        </div>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">{current.note}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {word.split("").map((ch, idx) => {
            const isL = idx === current.l;
            const isR = idx === current.r;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <span className="min-h-[16px] font-mono text-[10px] font-semibold text-[var(--accent)]">
                  {isL && isR ? "L/R" : isL ? "L" : isR ? "R" : ""}
                </span>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-[8px] border-2 font-mono text-sm font-semibold ${
                    isL || isR
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  {ch}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (mode === "sliding_window") {
    const word = "abcabcbb";
    const windows = [
      { l: 0, r: 0, note: "Expand right=0 ('a'): window [a], len = 1." },
      { l: 0, r: 2, note: "Expand right=2 ('c'): window [abc], len = 3 (max = 3)." },
      { l: 1, r: 3, note: "right=3 ('a') duplicates s[0]: shrink left->1, window [bca], len = 3." },
      { l: 3, r: 5, note: "Expand to [abc] at [3..5], len = 3." },
      { l: 7, r: 7, note: "Shrink past duplicate 'b's -> final window [b], best len = 3." },
    ];
    const current = windows[Math.min(step, windows.length - 1)];

    return (
      <section className="surface-panel rounded-[10px] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <div className="font-mono text-xs text-[var(--accent)]">Interactive String Lab</div>
            <h2 className="mt-0.5 text-xl text-[var(--text)]">
              Sliding Window Invariant (&ldquo;{word}&rdquo;)
            </h2>
          </div>
          <StepControls
            step={Math.min(step, windows.length - 1)}
            max={windows.length - 1}
            onPrev={() => setStep((s) => Math.max(0, s - 1))}
            onNext={() => setStep((s) => Math.min(windows.length - 1, s + 1))}
            onReset={() => setStep(0)}
          />
        </div>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">{current.note}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {word.split("").map((ch, idx) => {
            const inWindow = idx >= current.l && idx <= current.r;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <span className="min-h-[16px] font-mono text-[10px] font-semibold text-[var(--accent)]">
                  {idx === current.l && idx === current.r
                    ? "L/R"
                    : idx === current.l
                    ? "L"
                    : idx === current.r
                    ? "R"
                    : ""}
                </span>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-[8px] border-2 font-mono text-sm font-semibold ${
                    inWindow
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  {ch}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // KMP & Z-Algorithm mode
  const str = "ababaca";
  const lps = [0, 0, 1, 2, 3, 0, 1];
  const zArr = [0, 0, 3, 0, 1, 0, 1];
  const idx = Math.min(step, str.length - 1);

  return (
    <section className="surface-panel rounded-[10px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="font-mono text-xs text-[var(--accent)]">Interactive String Lab</div>
          <h2 className="mt-0.5 text-xl text-[var(--text)]">
            {matchAlgo === "kmp" ? "KMP Prefix Function (LPS)" : "Z-Algorithm Z-Box"} (&ldquo;
            {str}&rdquo;)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setMatchAlgo("kmp");
                setStep(0);
              }}
              className={`rounded-[6px] px-2.5 py-1 font-medium ${
                matchAlgo === "kmp"
                  ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              KMP (LPS)
            </button>
            <button
              type="button"
              onClick={() => {
                setMatchAlgo("z");
                setStep(0);
              }}
              className={`rounded-[6px] px-2.5 py-1 font-medium ${
                matchAlgo === "z"
                  ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              Z-Algorithm
            </button>
          </div>

          <StepControls
            step={idx}
            max={str.length - 1}
            onPrev={() => setStep((s) => Math.max(0, s - 1))}
            onNext={() => setStep((s) => Math.min(str.length - 1, s + 1))}
            onReset={() => setStep(0)}
          />
        </div>
      </div>

      <p className="mt-3 text-sm text-[var(--text-secondary)]">
        {matchAlgo === "kmp"
          ? `Index i=${idx} ('${str[idx]}'): lps[${idx}] = ${lps[idx]} (longest proper prefix == suffix).`
          : `Index i=${idx} ('${str[idx]}'): z[${idx}] = ${zArr[idx]} (LCP with prefix starting at 0).`}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {str.split("").map((ch, i) => {
          const val = matchAlgo === "kmp" ? lps[i] : zArr[i];
          const active = i === idx;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-[8px] border-2 font-mono text-sm font-semibold ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {ch}
              </div>
              <span className="font-mono text-xs text-[var(--accent)]">{val}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StepControls({
  step,
  max,
  onPrev,
  onNext,
  onReset,
}: {
  step: number;
  max: number;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onPrev}
        disabled={step === 0}
        aria-label="Previous step"
        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text)] disabled:opacity-40 sm:min-h-0 sm:min-w-0"
      >
        <SkipBack className="h-4 w-4" />
      </button>
      <span className="font-mono text-xs text-[var(--text-secondary)]">
        Step {step + 1} / {max + 1}
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={step === max}
        aria-label="Next step"
        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text)] disabled:opacity-40 sm:min-h-0 sm:min-w-0"
      >
        <SkipForward className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onReset}
        aria-label="Reset animation"
        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text)] sm:min-h-0 sm:min-w-0"
      >
        <RotateCcw className="h-4 w-4" />
      </button>
    </div>
  );
}
