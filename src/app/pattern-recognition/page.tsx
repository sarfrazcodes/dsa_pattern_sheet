"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Compass, ExternalLink, RefreshCw, XCircle } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateRecognitionStats } from "@/domain/progress";
import { DifficultyBadge, PlatformBadge } from "@/components/ui/Badges";

export default function PatternRecognitionPage() {
  const { snapshot, recordRecognitionAttempt } = useDsa();

  // Build eligible questions that have a primary TopicPattern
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
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      <header className="border-b border-[#E4E1D9] pb-5">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded bg-[#FBF3EC] px-2.5 py-0.5 text-xs font-medium text-[#9A5B3D]">
          <Compass className="h-3.5 w-3.5" />
          <span>Mode A · Spoiler-Free Recognition</span>
        </div>
        <h1 className="text-3xl font-semibold text-[#292D29]">Pattern Recognition Practice</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#777B73]">
          Identify the underlying topic and pattern before opening the problem. Recognition accuracy
          is tracked independently from whether you solved the code.
        </p>
      </header>

      {/* Recognition Accuracy Strip */}
      <div className="grid gap-4 rounded-lg border border-[#E4E1D9] bg-white p-5 sm:grid-cols-3">
        <div>
          <div className="text-xs text-[#777B73]">Recognition Accuracy</div>
          <div className="mt-1 font-serif text-2xl font-semibold text-[#292D29]">
            {stats.accuracyPercent}%
          </div>
        </div>
        <div>
          <div className="text-xs text-[#777B73]">Correct / Total Guesses</div>
          <div className="mt-1 font-serif text-2xl font-semibold text-[#526B55]">
            {stats.correctAttempts} / {stats.totalAttempts}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#777B73]">Weak Patterns Flagged</div>
          <div className="mt-1 font-serif text-2xl font-semibold text-[#B8795B]">
            {stats.weakPatterns.length}
          </div>
        </div>
      </div>

      {/* Active Challenge Card */}
      {currentItem ? (
        <div className="rounded-lg border border-[#E4E1D9] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E1D9] pb-4">
            <div className="flex items-center gap-2">
              <PlatformBadge platform={currentItem.question.platform} />
              <DifficultyBadge
                difficulty={currentItem.question.difficulty}
                codeforcesRating={currentItem.question.codeforcesRating}
              />
              <span className="font-mono text-xs text-[#777B73]">
                Problem {currentIndex + 1} of {deck.length}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-1.5 text-xs font-medium text-[#292D29] hover:bg-[#EFECE4]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Skip / Next Problem</span>
            </button>
          </div>

          <div className="mt-5 space-y-3">
            <h2 className="text-2xl font-semibold text-[#292D29]">{currentItem.question.title}</h2>
            <p className="rounded border border-[#E4E1D9] bg-[#F6F5F0] p-4 text-sm leading-relaxed text-[#292D29]">
              <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#777B73]">
                Problem Objective (Topic & Pattern Hidden)
              </span>
              {currentItem.question.learningObjective}
            </p>
          </div>

          {!revealed ? (
            <form onSubmit={handleGuessSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#292D29]">
                    1. Which Data Structure / Domain applies?
                  </label>
                  <select
                    value={guessedTopicId}
                    onChange={(e) => setGuessedTopicId(e.target.value)}
                    className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm text-[#292D29]"
                  >
                    {snapshot.topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#292D29]">
                    2. Which Problem-Solving Pattern applies?
                  </label>
                  <select
                    value={guessedPatternId}
                    onChange={(e) => setGuessedPatternId(e.target.value)}
                    className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm text-[#292D29]"
                  >
                    {snapshot.patterns.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="rounded-md bg-[#526B55] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#435946]"
              >
                Submit Guess & Reveal Pattern
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4 border-t border-[#E4E1D9] pt-5">
              <div
                className={`flex items-start gap-3 rounded-md border p-4 ${
                  revealed.isCorrect
                    ? "border-[#D5E0D6] bg-[#EEF3EE] text-[#3F5742]"
                    : "border-[#E5CBC6] bg-[#F7ECEA] text-[#8D3F36]"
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
                      ? "Correct identification!"
                      : "Not quite — review the pattern clues below."}
                  </div>
                  <div className="mt-1 text-sm">
                    Expected:{" "}
                    <strong>
                      {revealed.expectedTopicName} → {revealed.expectedPatternName}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="rounded border border-[#E4E1D9] bg-[#F6F5F0] p-4 text-sm">
                <div className="font-medium text-[#292D29]">Why this pattern applies</div>
                <p className="mt-1 text-xs leading-relaxed text-[#777B73]">{revealed.whenToUse}</p>
                {revealed.clues.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-xs text-[#292D29]">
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
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#526B55] px-4 py-2 text-xs font-medium text-white hover:bg-[#435946]"
                >
                  <span>Open Original Problem</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <Link
                  href={`/patterns/${revealed.expectedTopicSlug}/${revealed.expectedPatternSlug}`}
                  className="rounded-md border border-[#E4E1D9] bg-white px-4 py-2 text-xs font-medium text-[#292D29] hover:bg-[#EFECE4]"
                >
                  Read {revealed.expectedPatternName} Guide
                </Link>
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-md border border-[#E4E1D9] bg-[#F6F5F0] px-4 py-2 text-xs font-medium text-[#292D29] hover:bg-[#EFECE4]"
                >
                  Next Problem
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
