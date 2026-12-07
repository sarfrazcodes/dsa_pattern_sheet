"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Compass } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateRecognitionStats } from "@/domain/progress";
import { PatternRecognitionQuiz } from "@/components/patterns/PatternRecognitionQuiz";

function PatternRecognitionContent() {
  const { snapshot } = useDsa();
  const searchParams = useSearchParams();
  const initialTopicSlug = searchParams.get("topic") ?? "all";

  const stats = calculateRecognitionStats(
    snapshot.recognitionAttempts,
    snapshot.topicPatterns,
    snapshot.topics,
    snapshot.patterns
  );

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-secondary)]">
            <Compass className="h-3.5 w-3.5" />
            <span>Mode A · Medium &amp; Hard Diagnostic Assessment</span>
          </div>
          <h1 className="text-4xl text-[var(--text)]">Pattern Recognition Practice</h1>
          <p className="mt-1.5 max-w-2xl text-base text-[var(--text-secondary)]">
            Real interview-level Medium &amp; Hard problems with pattern labels hidden. Diagnose
            the underlying pattern from constraints and signals before attempting or revealing the
            full approach.
          </p>
        </div>

        <div className="surface-panel flex items-center gap-6 rounded-[10px] px-5 py-3 text-xs">
          <div>
            <div className="text-[var(--text-secondary)]">Recognition Accuracy</div>
            <div className="font-serif text-2xl text-[var(--text)]">{stats.accuracyPercent}%</div>
          </div>
          <div className="h-8 w-px bg-[var(--border)]" />
          <div>
            <div className="text-[var(--text-secondary)]">Correct / Total</div>
            <div className="font-serif text-2xl text-[var(--accent)]">
              {stats.correctAttempts}/{stats.totalAttempts}
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PatternRecognitionQuiz showFilters initialTopicSlug={initialTopicSlug} />
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="surface-panel rounded-[10px] p-5">
            <h2 className="text-lg text-[var(--text)]">Weak Patterns to Review</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Tracked independently from coding completion.
            </p>
            {stats.weakPatterns.length === 0 ? (
              <p className="mt-4 text-xs text-[var(--text-secondary)]">
                No misidentifications recorded yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border)] text-xs">
                {stats.weakPatterns.map((wp) => (
                  <li key={wp.topicPatternId} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-medium text-[var(--text)]">{wp.patternName}</div>
                      <div className="text-[var(--text-secondary)]">{wp.topicName}</div>
                    </div>
                    <span className="rounded bg-[var(--status-revision-bg)] px-2 py-0.5 font-mono text-[var(--status-revision-fg)]">
                      {wp.mistakes} miss{wp.mistakes > 1 ? "es" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function PatternRecognitionPage() {
  return (
    <Suspense
      fallback={
        <div className="surface-panel rounded-[12px] p-8 text-sm text-[var(--text-secondary)]">
          Loading pattern recognition challenges...
        </div>
      }
    >
      <PatternRecognitionContent />
    </Suspense>
  );
}
