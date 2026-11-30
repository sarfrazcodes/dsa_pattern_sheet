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

    setRevealed({
      isCorrect: attempt.isCorrect,
      expectedTopicName: expectedTopic?.name ?? "Unknown",
      expectedPatternName: expectedPattern?.name ?? "Unknown",
      expectedTopicSlug: expectedTopic?.slug ?? "",
      expectedPatternSlug: currentItem.expectedTp.slug,
      whenToUse: currentItem.expectedTp.whenToUse,
      clues: currentItem.expectedTp.recognitionClues,
    });
  };

  const handleNext = () => {
    setRevealed(null);
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, deck.length));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDCD4] pb-5">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#B8795B]">
            <Compass className="h-3.5 w-3.5" />
            <span>Mode A · Diagnostic Assessment</span>
          </div>
          <h1 className="text-3xl font-semibold text-[#141B27]">Pattern Recognition Practice</h1>
          <p className="mt-1 text-sm text-[#5E6875]">
            Topic and pattern labels are hidden. Commit to your diagnosis before opening the problem.
          </p>
        </div>

        <div className="flex items-center gap-5 rounded-[8px] border border-[#DEDCD4] bg-white px-4 py-2.5 text-xs">
          <div>
            <div className="font-mono text-[10px] uppercase text-[#5E6875]">Accuracy</div>
            <div className="font-serif text-lg font-semibold text-[#141B27]">
              {stats.accuracyPercent}%
            </div>
          </div>
          <div className="h-7 w-px bg-[#DEDCD4]" />
          <div>
            <div className="font-mono text-[10px] uppercase text-[#5E6875]">Score</div>
            <div className="font-serif text-lg font-semibold text-[#54718B]">
              {stats.correctAttempts}/{stats.totalAttempts}
            </div>
          </div>
        </div>
      </header>

      {currentItem ? (
        <div className="overflow-hidden rounded-[10px] border border-[#DEDCD4] bg-white shadow-[0_2px_6px_rgba(20,27,39,0.06)]">
          {/* Assessment Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDCD4] bg-[#141B27] px-6 py-3 text-[#F2EFE7]">
            <div className="flex items-center gap-2.5">
              <PlatformBadge platform={currentItem.question.platform} />
              <DifficultyBadge
                difficulty={currentItem.question.difficulty}
                codeforcesRating={currentItem.question.codeforcesRating}
              />
              <span className="font-mono text-xs text-[#A5B2A0]">
                Case {currentIndex + 1} / {deck.length}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#54718B]/50 bg-[#222D3B] px-3 py-1 text-xs font-medium text-[#F2EFE7] hover:bg-[#54718B]/30"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Next Case</span>
            </button>
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-[#141B27]">{currentItem.question.title}</h2>
            <div className="mt-4 rounded-[6px] border-l-2 border-[#54718B] bg-[#F2EFE7] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">
                Problem Prompt Summary
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#141B27]">
                {currentItem.question.learningObjective}
              </p>
            </div>

            {!revealed ? (
              <form onSubmit={handleGuessSubmit} className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#5E6875]">
                      1. Data Structure / Domain
                    </label>
                    <select
                      value={guessedTopicId}
                      onChange={(e) => setGuessedTopicId(e.target.value)}
                      className="w-full rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-2.5 text-sm text-[#141B27]"
                    >
                      {snapshot.topics.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#5E6875]">
                      2. Underlying Pattern
                    </label>
                    <select
                      value={guessedPatternId}
                      onChange={(e) => setGuessedPatternId(e.target.value)}
                      className="w-full rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-2.5 text-sm text-[#141B27]"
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
                  <button
                    type="submit"
                    className="rounded-[6px] bg-[#141B27] px-5 py-2.5 text-sm font-medium text-[#F2EFE7] transition-colors hover:bg-[#222D3B]"
                  >
                    Submit Diagnosis &amp; Reveal
                  </button>
                  <a
                    href={currentItem.question.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#54718B] hover:underline"
                  >
                    <span>View Original Problem</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </form>
            ) : (
              <div className="animate-editorial-in mt-6 space-y-4 border-t border-[#DEDCD4] pt-6">
                <div
                  className={`flex items-start gap-3 rounded-[6px] border p-4 ${
                    revealed.isCorrect
                      ? "border-[#C8D4C4] bg-[#EEF2EC] text-[#3B5238]"
                      : "border-[#DFBDB8] bg-[#F6E9E7] text-[#873A32]"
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

                <div className="rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] p-4 text-sm">
                  <div className="font-medium text-[#141B27]">Recognition Clues</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E6875]">{revealed.whenToUse}</p>
                  {revealed.clues.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-xs text-[#141B27]">
                      {revealed.clues.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={currentItem.question.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#54718B] px-4 py-2 text-xs font-medium text-white hover:bg-[#425B72]"
                  >
                    <span>Attempt Problem</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href={`/patterns/${revealed.expectedTopicSlug}/${revealed.expectedPatternSlug}`}
                    className="rounded-[6px] border border-[#DEDCD4] bg-white px-4 py-2 text-xs font-medium text-[#141B27] hover:bg-[#F2EFE7]"
                  >
                    Read {revealed.expectedPatternName} Guide
                  </Link>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] px-4 py-2 text-xs font-medium text-[#141B27] hover:bg-[#E9E5DB]"
                  >
                    Next Problem →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
