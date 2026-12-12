"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Cpu } from "lucide-react";
import { CopyCodeButton } from "@/components/ui/CopyCodeButton";

export interface TemplateVariationItem {
  id: string;
  name: string;
  whenToUse: string;
  invariant: string;
  timeComplexity: string;
  spaceComplexity: string;
  cppTemplate: string;
  diagramNote?: string;
}

export function PatternTemplatesClient({
  variations,
  extendedVariations,
  requiredStl,
  stepByStepAlgorithm,
}: {
  variations: TemplateVariationItem[];
  extendedVariations?: Array<{ name: string; summary: string }>;
  requiredStl?: string[];
  stepByStepAlgorithm?: string[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(0, variations.length - 1));
  const active = variations[safeIndex];

  if (!active) return null;

  return (
    <div className="space-y-6">
      {/* Compact Variation Switcher */}
      {variations.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto pb-1">
            {variations.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`shrink-0 rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                  idx === safeIndex
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                }`}
              >
                {idx + 1}. {v.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className="btn-3d btn-3d-secondary min-h-[36px] px-3 py-1 text-xs disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous Variation</span>
            </button>
            <button
              type="button"
              disabled={safeIndex >= variations.length - 1}
              onClick={() => setActiveIndex((i) => Math.min(variations.length - 1, i + 1))}
              className="btn-3d btn-3d-secondary min-h-[36px] px-3 py-1 text-xs disabled:opacity-45"
            >
              <span>Next Variation</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Active Template Card */}
      <section className="surface-panel space-y-4 rounded-[12px] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl text-[var(--text)] sm:text-2xl">{active.name}</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{active.whenToUse}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[var(--accent)]">
              <Clock className="h-3.5 w-3.5" />
              <span>Time: {active.timeComplexity}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--accent-secondary-soft)] px-2.5 py-1 font-mono text-[var(--accent-secondary)]">
              <Cpu className="h-3.5 w-3.5" />
              <span>Space: {active.spaceComplexity}</span>
            </span>
            <CopyCodeButton code={active.cppTemplate} />
          </div>
        </div>

        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--text)]">
          <div>
            <span className="font-semibold text-[var(--accent)]">Invariant: </span>
            {active.invariant}
          </div>
          {active.diagramNote ? (
            <div className="mt-1 text-[var(--text-secondary)]">{active.diagramNote}</div>
          ) : null}
        </div>

        <pre className="max-w-full overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--code-bg)] p-4 font-mono text-xs leading-relaxed text-[var(--code-fg)] sm:p-5 sm:text-[13px]">
          <code>{active.cppTemplate}</code>
        </pre>
      </section>

      {extendedVariations && extendedVariations.length > 0 ? (
        <section className="surface-panel space-y-3 rounded-[10px] p-5">
          <h3 className="text-lg text-[var(--text)]">Pattern Variations</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {extendedVariations.map((ev) => (
              <div
                key={ev.name}
                className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5"
              >
                <div className="text-sm font-semibold text-[var(--text)]">{ev.name}</div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {ev.summary}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Algorithm Steps & Required C++ STL */}
      {(stepByStepAlgorithm && stepByStepAlgorithm.length > 0) ||
      (requiredStl && requiredStl.length > 0) ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {stepByStepAlgorithm && stepByStepAlgorithm.length > 0 ? (
            <section className="surface-panel rounded-[10px] p-5">
              <h3 className="text-lg text-[var(--text)]">Algorithm Steps</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--text)]/90">
                {stepByStepAlgorithm.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          ) : null}

          {requiredStl && requiredStl.length > 0 ? (
            <section className="surface-panel rounded-[10px] p-5">
              <h3 className="text-lg text-[var(--text)]">Required C++ STL</h3>
              <ul className="mt-3 space-y-1.5 font-mono text-xs text-[var(--text)]">
                {requiredStl.map((stl) => (
                  <li key={stl}>• {stl}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
