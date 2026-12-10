"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type { PatternRecognitionQuestion } from "@/domain/types";
import {
  shuffleChallengeDeck,
  shuffleOptionsForChallenge,
} from "@/domain/recognitionQuiz";
import { DifficultyBadge, PlatformBadge } from "@/components/ui/Badges";
import { ExpandableText } from "@/components/ui/ExpandableText";

interface PatternRecognitionQuizProps {
  /** Lock the quiz to a specific topic/data structure slug (e.g. "arrays"). */
  topicSlug?: string;
  /** Optional initial topic filter when showFilters is true. */
  initialTopicSlug?: string;
  /** Show topic & difficulty filter controls (used on /pattern-recognition). */
  showFilters?: boolean;
  /** Compact heading when embedded inside a topic page. */
  embedded?: boolean;
}

type QuizPhase = "unanswered" | "wrong_choice" | "revealed";

export function PatternRecognitionQuiz({
  topicSlug,
  initialTopicSlug = "all",
  showFilters = false,
  embedded = false,
}: PatternRecognitionQuizProps) {
  const { snapshot, isGuest, openAuthPrompt, recordRecognitionAttempt } = useDsa();

  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string>(
    topicSlug ?? initialTopicSlug
  );
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | "easy" | "medium" | "hard">("all");
  const [shuffleMode, setShuffleMode] = useState<boolean>(true);
  const [shuffleSeed, setShuffleSeed] = useState<number>(2026);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedPatternId, setSelectedPatternId] = useState<string>("");
  const [phase, setPhase] = useState<QuizPhase>("unanswered");
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [wrongPatternName, setWrongPatternName] = useState<string>("");

  useEffect(() => {
    if (topicSlug) {
      setSelectedTopicSlug(topicSlug);
    }
  }, [topicSlug]);

  const availableTopics = useMemo(() => {
    const slugsWithQuestions = new Set(
      snapshot.patternRecognitionQuestions.map((q) => q.topicSlug)
    );
    return snapshot.topics.filter((t) => slugsWithQuestions.has(t.slug));
  }, [snapshot.patternRecognitionQuestions, snapshot.topics]);

  const deck = useMemo<PatternRecognitionQuestion[]>(() => {
    const activeTopic = topicSlug ?? selectedTopicSlug;
    const filtered = snapshot.patternRecognitionQuestions.filter((q) => {
      if (activeTopic && activeTopic !== "all" && q.topicSlug !== activeTopic) return false;
      if (difficultyFilter !== "all" && q.difficulty !== difficultyFilter) return false;
      return true;
    });
    return shuffleMode ? shuffleChallengeDeck(filtered, shuffleSeed) : filtered;
  }, [
    snapshot.patternRecognitionQuestions,
    topicSlug,
    selectedTopicSlug,
    difficultyFilter,
    shuffleMode,
    shuffleSeed,
  ]);

  const safeIndex = deck.length > 0 ? currentIndex % deck.length : 0;
  const current = deck[safeIndex] ?? null;

  const displayOptions = useMemo(() => {
    if (!current) return [];
    return shuffleOptionsForChallenge(
      current.options,
      `${current.id}:${shuffleMode ? shuffleSeed : 1}`
    );
  }, [current, shuffleMode, shuffleSeed]);

  const resetQuestionState = () => {
    setSelectedPatternId("");
    setPhase("unanswered");
    setIsCorrect(false);
    setWrongPatternName("");
  };

  const handleTopicChange = (slug: string) => {
    setSelectedTopicSlug(slug);
    setCurrentIndex(0);
    resetQuestionState();
  };

  const handleDifficultyChange = (diff: "all" | "easy" | "medium" | "hard") => {
    setDifficultyFilter(diff);
    setCurrentIndex(0);
    resetQuestionState();
  };

  const handleReshuffle = () => {
    setShuffleMode(true);
    setShuffleSeed((s) => s + 97);
    setCurrentIndex(0);
    resetQuestionState();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || !selectedPatternId) return;
    if (isGuest) {
      openAuthPrompt("submit pattern recognition answers and track accuracy");
      return;
    }

    const chosenOption = current.options.find((o) => o.patternId === selectedPatternId);
    const matched =
      selectedPatternId === current.correctPatternId ||
      chosenOption?.patternName === current.correctPatternName;

    recordRecognitionAttempt({
      questionId: current.questionId ?? current.id,
      expectedTopicPatternId: current.topicPatternId,
      guessedTopicId: current.topicId,
      guessedPatternId: selectedPatternId,
    });

    if (matched) {
      setIsCorrect(true);
      setPhase("revealed");
    } else {
      setIsCorrect(false);
      setWrongPatternName(chosenOption?.patternName ?? "Selected pattern");
      setPhase("wrong_choice");
    }
  };

  const handleNext = () => {
    resetQuestionState();
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, deck.length));
  };

  const handleTryAgain = () => {
    setSelectedPatternId("");
    setPhase("unanswered");
  };

  if (deck.length === 0) {
    return (
      <div className="surface-panel rounded-[12px] border-dashed p-6 text-sm text-[var(--text-secondary)]">
        No Medium or Hard pattern recognition challenges are available for this filter yet.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {showFilters ? (
        <div className="surface-panel flex flex-col gap-3 rounded-[12px] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleTopicChange("all")}
              className={`rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ${selectedTopicSlug === "all"
                ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                : "bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
            >
              All Topics ({snapshot.patternRecognitionQuestions.length})
            </button>
            {availableTopics
              .filter((t) =>
                [
                  "arrays",
                  "stacks",
                  "queues",
                  "linked-lists",
                  "strings",
                  "trees",
                  "graphs",
                  "dynamic-programming",
                ].includes(t.slug)
              )
              .map((t) => {
                const count = snapshot.patternRecognitionQuestions.filter(
                  (q) => q.topicSlug === t.slug
                ).length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTopicChange(t.slug)}
                    className={`rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ${selectedTopicSlug === t.slug
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                      }`}
                  >
                    {t.name} ({count})
                  </button>
                );
              })}

            <select
              aria-label="Filter by any curriculum topic"
              value={selectedTopicSlug}
              onChange={(e) => handleTopicChange(e.target.value)}
              className="w-full max-w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--text)] sm:w-auto"
            >
              <option value="all">
                All {snapshot.topics.length} Curriculum Topics ({snapshot.patternRecognitionQuestions.length})
              </option>
              {availableTopics.map((t) => {
                const count = snapshot.patternRecognitionQuestions.filter(
                  (q) => q.topicSlug === t.slug
                ).length;
                return (
                  <option key={t.id} value={t.slug}>
                    {t.name} ({count})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <div className="flex shrink-0 flex-wrap items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-1 text-xs">
              {(["all", "easy", "medium", "hard"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleDifficultyChange(d)}
                  className={`rounded-[6px] px-2.5 py-1 font-medium capitalize transition-colors ${difficultyFilter === d
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                    }`}
                >
                  {d === "all" ? `All (${snapshot.patternRecognitionQuestions.length})` : d}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (shuffleMode) {
                  handleReshuffle();
                } else {
                  setShuffleMode(true);
                  setCurrentIndex(0);
                  resetQuestionState();
                }
              }}
              title="Randomize question & option order"
              className="btn-3d btn-3d-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>
      ) : null}

      {current ? (
        <div className="surface-panel overflow-hidden rounded-[12px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 sm:px-6 sm:py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)] sm:text-xs">
                <Compass className="h-3 w-3" />
                {current.topicName}
              </span>
              <PlatformBadge platform={current.platform} />
              <DifficultyBadge
                difficulty={current.difficulty}
                codeforcesRating={current.codeforcesRating}
              />
              <span className="font-mono text-[11px] text-[var(--text-secondary)] sm:text-xs">
                {safeIndex + 1} / {deck.length}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="btn-3d btn-3d-secondary min-h-[38px] px-3 py-1.5 text-xs"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Next</span>
            </button>
          </div>
          <div className="h-1 w-full bg-[var(--surface-2)]">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${Math.round(((safeIndex + 1) / deck.length) * 100)}%` }}
            />
          </div>

          <div className={embedded ? "p-4 sm:p-6" : "p-4 sm:p-6 lg:p-8"}>
            <h3 className="text-xl leading-snug text-[var(--text)] sm:text-3xl">
              {current.title}
            </h3>

            <div className="mt-3 rounded-[8px] border-l-2 border-[var(--accent)] bg-[var(--surface-2)] p-3.5 sm:mt-4 sm:p-4">
              <div className="font-mono text-[11px] text-[var(--text-secondary)] sm:text-xs">
                Blind Problem Statement &amp; Constraints
              </div>
              <ExpandableText
                text={current.promptScenario}
                threshold={200}
                clampClass="line-clamp-4 sm:line-clamp-none"
                className="mt-1 text-sm leading-relaxed text-[var(--text)] sm:mt-1.5 sm:text-base"
              />
            </div>

            {phase === "unanswered" ? (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5 sm:mt-6 sm:space-y-4">
                <div className="text-sm font-semibold text-[var(--text)]">
                  Which pattern is this problem coming from?
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                  {displayOptions.map((opt, idx) => {
                    const isSelected = selectedPatternId === opt.patternId;
                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={opt.patternId}
                        type="button"
                        onClick={() => setSelectedPatternId(opt.patternId)}
                        className={`flex min-h-[52px] items-center gap-3 rounded-[10px] border px-3.5 py-3 text-left transition-all sm:items-start sm:p-4 ${isSelected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--text-secondary)]"
                          }`}
                      >
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold sm:mt-0.5 sm:h-6 sm:w-6 ${isSelected
                            ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                            : "bg-[var(--surface)] text-[var(--text-secondary)]"
                            }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm font-medium text-[var(--text)]">
                          {opt.patternName}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:pt-2">
                  <button
                    type="submit"
                    disabled={!selectedPatternId}
                    className="btn-3d btn-3d-primary min-h-[46px] w-full px-6 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    Check Diagnosis
                  </button>
                  <span className="text-center text-xs text-[var(--text-secondary)] sm:text-left">
                    Select one option to test your pattern recognition
                  </span>
                </div>
              </form>
            ) : null}

            {phase === "wrong_choice" ? (
              <div className="animate-editorial-in mt-6 space-y-4 border-t border-[var(--border)] pt-6">
                <div className="flex items-start gap-3 rounded-[10px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] p-4 text-[var(--status-revision-fg)]">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div className="space-y-1">
                    <div className="text-sm font-semibold">
                      Not quite — &ldquo;{wrongPatternName}&rdquo; is not the primary pattern here.
                    </div>
                    <p className="text-xs opacity-90">
                      Choose your next step: jump straight into attempting the problem yourself, or
                      reveal the answer with the complete solving approach and learning links.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  <a
                    href={current.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d btn-3d-primary min-h-[44px] px-5 py-2.5 text-xs sm:text-sm"
                  >
                    <span>Attempt Question</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setPhase("revealed")}
                    className="btn-3d btn-3d-secondary min-h-[44px] px-5 py-2.5 text-xs sm:text-sm"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Reveal Answer &amp; Approach</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleTryAgain}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[8px] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Another Option</span>
                  </button>
                </div>
              </div>
            ) : null}

            {phase === "revealed" ? (
              <div className="animate-editorial-in mt-6 space-y-5 border-t border-[var(--border)] pt-6">
                <div
                  className={`flex items-start gap-3 rounded-[10px] border p-4 ${isCorrect
                    ? "border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                    : "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--text)]"
                    }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  ) : (
                    <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">
                      {isCorrect
                        ? "Accurate diagnosis!"
                        : "Pattern & Complete Approach Revealed"}
                    </div>
                    <div className="mt-1 text-sm">
                      Pattern:{" "}
                      <strong>
                        {current.topicName} → {current.correctPatternName}
                      </strong>
                    </div>
                    {current.whyCorrect ? (
                      <p className="mt-2 text-xs leading-relaxed opacity-90">
                        {current.whyCorrect}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text)]">
                      <Lightbulb className="h-4 w-4 text-[var(--accent)]" />
                      <span>Complete Approach to Solve This Question</span>
                    </div>
                    <div className="flex flex-wrap gap-2 font-mono text-xs text-[var(--text-secondary)]">
                      <span className="rounded bg-[var(--surface)] px-2 py-0.5">
                        Time: {current.timeComplexity}
                      </span>
                      <span className="rounded bg-[var(--surface)] px-2 py-0.5">
                        Space: {current.spaceComplexity}
                      </span>
                    </div>
                  </div>
                  <ExpandableText
                    text={current.completeApproach}
                    threshold={220}
                    clampClass="line-clamp-5 sm:line-clamp-none"
                    className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text)]"
                  />
                  {current.relatedConcepts && current.relatedConcepts.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {current.relatedConcepts.map((concept) => (
                        <span
                          key={concept}
                          className="rounded-[4px] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                {current.distractorNotes && Object.keys(current.distractorNotes).length > 0 ? (
                  <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Why Other Patterns Fall Short
                    </div>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text)]">
                      {Object.entries(current.distractorNotes).map(([slug, reason]) => {
                        const matchedOpt = current.options.find((o) => o.patternSlug === slug);
                        return (
                          <li key={slug} className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                            <span className="shrink-0 font-semibold text-[var(--accent-secondary)]">
                              {matchedOpt?.patternName ?? slug}:
                            </span>
                            <span className="text-[var(--text-secondary)]">{reason}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                  <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Key Recognition Signals
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text)]">
                      {current.keySignals.map((sig) => (
                        <li key={sig} className="flex gap-2">
                          <span className="text-[var(--accent)]">•</span>
                          <span>{sig}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      <AlertTriangle className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                      <span>Common Trap</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text)]">
                      {current.commonTrap}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={current.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d btn-3d-primary px-4 py-2 text-xs"
                  >
                    <span>Attempt Question</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href={`/patterns/${current.topicSlug}/${current.topicPatternSlug}`}
                    className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Learn {current.correctPatternName}</span>
                  </Link>
                  {!embedded ? (
                    <Link
                      href={`/topics/${current.topicSlug}`}
                      className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
                    >
                      <span>Explore {current.topicName} Topic</span>
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-3d btn-3d-secondary ml-auto px-4 py-2 text-xs"
                  >
                    Next Challenge →
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
