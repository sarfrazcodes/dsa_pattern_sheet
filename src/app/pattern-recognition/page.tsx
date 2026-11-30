"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Compass, ExternalLink, RefreshCw, XCircle } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateRecognitionStats } from "@/domain/progress";
import { DifficultyBadge, PlatformBadge } from "@/components/ui/Badges";

export default function PatternRecognitionPage() {
  const { snapshot, recordRecognitionAttempt } = useDsa();

  const deck = useMemo(() => {
    return snapshot.questions
      .map((q) => {
        const primary = snapshot.assignments.find((a) => a.questionId === q.id && a.isPrimary);
        if (!primary) return null;
        const tp = snapshot.topicPatterns.find((item) => item.id === primary.topicPatternId);
        if (!tp) return null;
        return { question: q, expectedTp: tp };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [snapshot.questions, snapshot.assignments, snapshot.topicPatterns]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [guessedTopicId, setGuessedTopicId] = useState(snapshot.topics[0]?.id ?? "");
  const [guessedPatternId, setGuessedPatternId] = useState(snapshot.patterns[0]?.id ?? "");
  const [revealed, setRevealed] = useState<{
    isCorrect: boolean;
    expectedTopicName: string;
    expectedPatternName: string;
    expectedTopicSlug: string;
    expectedPatternSlug: string;
    whenToUse: string;
    clues: string[];
    alternativeNote: string;
  } | null>(null);

  const currentItem = deck[currentIndex % Math.max(1, deck.length)];
  const stats = calculateRecognitionStats(
    snapshot.recognitionAttempts,
    snapshot.topicPatterns,
    snapshot.topics,
    snapshot.patterns
  );

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem) return;

    const attempt = recordRecognitionAttempt({
      questionId: currentItem.question.id,
      expectedTopicPatternId: currentItem.expectedTp.id,
      guessedTopicId,
      guessedPatternId,
    });

    const expectedTopic = snapshot.topics.find((t) => t.id === currentItem.expectedTp.topicId);
    const expectedPattern = snapshot.patterns.find(
      (p) => p.id === currentItem.expectedTp.patternId
    );

    const alternativeNote =
      currentItem.expectedTp.commonMistakes[0] ||
      `A naive nested scan or unguided recursion would exceed time/space bounds compared to ${
        expectedPattern?.name ?? "this pattern"
      } (${currentItem.expectedTp.timeComplexity}).`;

    setRevealed({
      isCorrect: attempt.isCorrect,
      expectedTopicName: expectedTopic?.name ?? "Unknown",
      expectedPatternName: expectedPattern?.name ?? "Unknown",
      expectedTopicSlug: expectedTopic?.slug ?? "",
      expectedPatternSlug: currentItem.expectedTp.slug,
      whenToUse: currentItem.expectedTp.whenToUse,
      clues: currentItem.expectedTp.recognitionClues,
      alternativeNote,
    });
  };

  const handleNext = () => {
    setRevealed(null);
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, deck.length));
  };

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-secondary)]">
            <Compass className="h-3.5 w-3.5" />
            <span>Mode A · Diagnostic Assessment</span>
          </div>
          <h1 className="text-4xl text-[var(--text)]">Pattern Recognition Practice</h1>
          <p className="mt-1.5 max-w-2xl text-base text-[var(--text-secondary)]">
            Topic and pattern labels are hidden. Commit to your diagnosis before opening the problem.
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

      {currentItem ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="surface-panel overflow-hidden rounded-[12px] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-2)] px-6 py-3.5">
              <div className="flex items-center gap-2.5">
                <PlatformBadge platform={currentItem.question.platform} />
                <DifficultyBadge
                  difficulty={currentItem.question.difficulty}
                  codeforcesRating={currentItem.question.codeforcesRating}
                />
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  Case {currentIndex + 1} / {deck.length}
                </span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="btn-3d btn-3d-secondary px-3 py-1.5 text-xs"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Next Case</span>
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="text-3xl text-[var(--text)]">{currentItem.question.title}</h2>
              <div className="mt-4 rounded-[8px] border-l-2 border-[var(--accent)] bg-[var(--surface-2)] p-4">
                <div className="font-mono text-xs text-[var(--text-secondary)]">
                  Problem Summary
                </div>
                <p className="mt-1 text-base leading-relaxed text-[var(--text)]">
                  {currentItem.question.learningObjective}
                </p>
              </div>

              {!revealed ? (
                <form onSubmit={handleGuessSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--text)]">
                        1. Data Structure / Domain
                      </label>
                      <select
                        value={guessedTopicId}
                        onChange={(e) => setGuessedTopicId(e.target.value)}
                        className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-sm text-[var(--text)]"
                      >
                        {snapshot.topics.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--text)]">
                        2. Underlying Pattern
                      </label>
                      <select
                        value={guessedPatternId}
                        onChange={(e) => setGuessedPatternId(e.target.value)}
                        className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-sm text-[var(--text)]"
                      >
                        {snapshot.patterns.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button type="submit" className="btn-3d btn-3d-primary px-6 py-2.5 text-sm">
                      Submit Diagnosis &amp; Reveal
                    </button>
                    <a
                      href={currentItem.question.canonicalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      <span>Open External Problem</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </form>
              ) : (
                <div className="animate-editorial-in mt-6 space-y-4 border-t border-[var(--border)] pt-6">
                  <div
                    className={`flex items-start gap-3 rounded-[8px] border p-4 ${
                      revealed.isCorrect
                        ? "border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                        : "border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]"
                    }`}
                  >
                    {revealed.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-semibold">
                        {revealed.isCorrect
                          ? "Accurate diagnosis."
                          : "Mismatch — inspect the recognition clues below."}
                      </div>
                      <div className="mt-1 text-sm">
                        Expected:{" "}
                        <strong>
                          {revealed.expectedTopicName} → {revealed.expectedPatternName}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-4 text-sm">
                      <div className="font-semibold text-[var(--text)]">Recognition Clues</div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {revealed.whenToUse}
                      </p>
                      {revealed.clues.length > 0 ? (
                        <ul className="mt-2 space-y-1 text-xs text-[var(--text)]">
                          {revealed.clues.map((c) => (
                            <li key={c}>• {c}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-4 text-sm">
                      <div className="font-semibold text-[var(--text)]">
                        Why Alternatives Are Less Suitable
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {revealed.alternativeNote}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={currentItem.question.canonicalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-3d btn-3d-primary px-4 py-2 text-xs"
                    >
                      <span>Attempt Problem</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <Link
                      href={`/patterns/${revealed.expectedTopicSlug}/${revealed.expectedPatternSlug}`}
                      className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
                    >
                      Read {revealed.expectedPatternName} Guide
                    </Link>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
                    >
                      Next Problem →
                    </button>
                  </div>
                </div>
              )}
            </div>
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
      ) : null}
    </div>
  );
}
