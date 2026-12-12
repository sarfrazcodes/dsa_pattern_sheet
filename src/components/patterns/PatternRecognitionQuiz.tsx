"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeftRight,
  Binary,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Eye,
  FilterX,
  GitBranch,
  Hash,
  Layers,
  Lightbulb,
  Lock,
  Network,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Table2,
  XCircle,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type { PatternRecognitionQuestion, RecognitionStatusFilter } from "@/domain/types";
import { NINE_MAIN_CURRICULUM_GROUPS } from "@/domain/curriculumHierarchy";
import {
  buildChallengeStatusMap,
  calculateRecognitionStatusCounts,
  filterRecognitionChallenges,
  matchesRecognitionTopicFilter,
  pickResumeDeckIndex,
  shuffleChallengeDeck,
  shuffleOptionsForChallenge,
} from "@/domain/recognitionQuiz";
import {
  buildCompactPrompt,
  extractChallengeConstraints,
  selectChallengeVisual,
} from "@/domain/recognitionVisuals";
import { DifficultyBadge, PlatformBadge } from "@/components/ui/Badges";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";
import { RecognitionHistoryList } from "@/components/patterns/RecognitionHistoryList";
import { RecognitionProblemVisual } from "@/components/patterns/RecognitionProblemVisual";

interface PatternRecognitionQuizProps {
  /** Lock the quiz to a specific topic/data structure slug (e.g. "arrays"). */
  topicSlug?: string;
  /** Optional initial topic filter when showFilters is true. */
  initialTopicSlug?: string;
  /** Show topic, pattern, status & history controls (used on /pattern-recognition). */
  showFilters?: boolean;
  /** Compact heading when embedded inside a topic page. */
  embedded?: boolean;
}

type QuizPhase = "unanswered" | "wrong_choice" | "revealed";

const STATUS_LABELS: Array<{ id: RecognitionStatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "unattempted", label: "Unattempted" },
  { id: "attempted", label: "Attempted" },
  { id: "correct", label: "Correct" },
  { id: "incorrect", label: "Incorrect" },
  { id: "solved", label: "Solved" },
];

function getPatternOptionIcon(patternSlug: string) {
  const s = patternSlug.toLowerCase();
  if (s.includes("two-pointer")) return ArrowLeftRight;
  if (s.includes("sliding-window")) return SlidersHorizontal;
  if (s.includes("binary-search") || s.includes("search")) return Search;
  if (s.includes("hash") || s.includes("frequency")) return Hash;
  if (s.includes("bfs") || s.includes("dfs") || s.includes("graph") || s.includes("shortest") || s.includes("dsu") || s.includes("topo") || s.includes("cycle")) {
    return Network;
  }
  if (s.includes("tree") || s.includes("trie") || s.includes("backtrack") || s.includes("recursion")) {
    return GitBranch;
  }
  if (s.includes("prefix") || s.includes("dp") || s.includes("knapsack") || s.includes("subsequence")) {
    return Table2;
  }
  if (s.includes("bit")) return Binary;
  return Layers;
}

export function PatternRecognitionQuiz({
  topicSlug,
  initialTopicSlug = "all",
  showFilters = false,
  embedded = false,
}: PatternRecognitionQuizProps) {
  const {
    snapshot,
    isGuest,
    loadState,
    loadError,
    retryLoad,
    openAuthPrompt,
    recordRecognitionAttemptAsync,
    toggleRecognitionSolved,
    saveRecognitionSession,
  } = useDsa();

  const scopeKey = embedded && topicSlug ? `topic:${topicSlug}` : "main";
  const progressByChallengeId = useMemo(
    () => snapshot.recognitionProgressByChallengeId ?? {},
    [snapshot.recognitionProgressByChallengeId]
  );
  const sessionsByScope = useMemo(
    () => snapshot.recognitionSessionsByScope ?? {},
    [snapshot.recognitionSessionsByScope]
  );
  const patternNameById = useMemo(
    () => new Map(snapshot.patterns.map((p) => [p.id, p.name])),
    [snapshot.patterns]
  );

  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string>(
    topicSlug ?? initialTopicSlug
  );
  const [selectedPatternId, setSelectedPatternId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<RecognitionStatusFilter>(
    isGuest ? "all" : "unattempted"
  );
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | "easy" | "medium" | "hard">(
    "all"
  );
  const [includeAttempted, setIncludeAttempted] = useState<boolean>(false);
  const [shuffleMode, setShuffleMode] = useState<boolean>(true);
  const [shuffleSeed, setShuffleSeed] = useState<number>(2026);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [pinnedChallengeId, setPinnedChallengeId] = useState<string | null>(null);

  const [selectedPatternIdAnswer, setSelectedPatternIdAnswer] = useState<string>("");
  const [phase, setPhase] = useState<QuizPhase>("unanswered");
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [wrongPatternName, setWrongPatternName] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [persistError, setPersistError] = useState<string | null>(null);
  const [pendingRetryPayload, setPendingRetryPayload] = useState<{
    questionId: string;
    challengeId: string;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride: boolean;
    sessionId: string;
    clientRequestId: string;
  } | null>(null);
  const [solvedFeedback, setSolvedFeedback] = useState<string | null>(null);
  const [showFullQuestion, setShowFullQuestion] = useState<boolean>(false);
  const [showDeepDive, setShowDeepDive] = useState<boolean>(false);
  const [showVisual, setShowVisual] = useState<boolean>(false);

  const hydratedRestoreRef = useRef<string | null>(null);
  const sessionIdRef = useRef<string>(
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : "00000000-0000-4000-8000-000000000001"
  );
  const activeClientRequestIdRef = useRef<string | null>(null);
  const quizTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (topicSlug) {
      setSelectedTopicSlug(topicSlug);
    }
  }, [topicSlug]);

  const statusMap = useMemo(
    () =>
      buildChallengeStatusMap(
        snapshot.patternRecognitionQuestions,
        snapshot.recognitionAttempts,
        progressByChallengeId
      ),
    [snapshot.patternRecognitionQuestions, snapshot.recognitionAttempts, progressByChallengeId]
  );

  // One-time session restoration once Supabase hydration finishes for the active user/guest
  useEffect(() => {
    if (loadState !== "success") return;
    const restoreKey = `${scopeKey}:${isGuest ? "guest" : "auth"}`;
    if (hydratedRestoreRef.current === restoreKey) return;
    hydratedRestoreRef.current = restoreKey;

    if (isGuest) {
      setStatusFilter("all");
      setIncludeAttempted(true);
      setCurrentIndex(0);
      setActiveChallengeId(null);
      setPinnedChallengeId(null);
      return;
    }

    const saved = sessionsByScope[scopeKey];
    const effectiveTopic =
      topicSlug ??
      (initialTopicSlug && initialTopicSlug !== "all"
        ? initialTopicSlug
        : saved?.selectedTopicSlug ?? "all");
    const effectivePattern =
      saved && effectiveTopic === saved.selectedTopicSlug ? saved.selectedPatternId : "all";
    const effectiveStatus: RecognitionStatusFilter = saved?.statusFilter ?? "unattempted";
    const effectiveDifficulty = saved?.difficultyFilter ?? "all";
    const effectiveShuffle = saved ? saved.shuffleMode : true;
    const effectiveSeed = saved ? saved.shuffleSeed : 2026;
    const effectiveInclude =
      saved ? saved.includeAttempted || effectiveStatus !== "unattempted" : false;

    if (saved?.id) {
      sessionIdRef.current = saved.id;
    }

    setSelectedTopicSlug(effectiveTopic);
    setSelectedPatternId(effectivePattern);
    setStatusFilter(effectiveStatus);
    setDifficultyFilter(effectiveDifficulty);
    setShuffleMode(effectiveShuffle);
    setShuffleSeed(effectiveSeed);
    setIncludeAttempted(effectiveInclude);
    setPinnedChallengeId(null);

    const restoredFiltered = filterRecognitionChallenges({
      challenges: snapshot.patternRecognitionQuestions,
      statusMap,
      topicFilter: effectiveTopic,
      patternId: effectivePattern,
      difficulty: effectiveDifficulty,
      statusFilter: effectiveInclude && effectiveStatus === "unattempted" ? "all" : effectiveStatus,
    });
    const restoredDeck = effectiveShuffle
      ? shuffleChallengeDeck(restoredFiltered, effectiveSeed)
      : restoredFiltered;

    const resumeIdx = pickResumeDeckIndex(
      restoredDeck,
      saved?.currentChallengeId,
      saved?.currentPosition ?? 0
    );
    setCurrentIndex(resumeIdx);
    setActiveChallengeId(restoredDeck[resumeIdx]?.id ?? null);
  }, [
    loadState,
    scopeKey,
    isGuest,
    topicSlug,
    initialTopicSlug,
    sessionsByScope,
    snapshot.patternRecognitionQuestions,
    statusMap,
  ]);

  const effectiveStatusFilter: RecognitionStatusFilter =
    includeAttempted && statusFilter === "unattempted" ? "all" : statusFilter;

  const availableTopics = useMemo(() => {
    const countsByGroup = new Map<string, number>();
    for (const c of snapshot.patternRecognitionQuestions) {
      for (const grp of NINE_MAIN_CURRICULUM_GROUPS) {
        if (matchesRecognitionTopicFilter(c, grp.slug)) {
          countsByGroup.set(grp.slug, (countsByGroup.get(grp.slug) ?? 0) + 1);
        }
      }
    }
    return NINE_MAIN_CURRICULUM_GROUPS.map((grp) => ({
      slug: grp.slug,
      name: grp.name,
      count: countsByGroup.get(grp.slug) ?? 0,
    })).filter((g) => g.count > 0);
  }, [snapshot.patternRecognitionQuestions]);

  // Subtopics (e.g., Binary Search, Heaps, Tries) that are grouped under Algorithms & Advanced DSA
  const specificSubTopics = useMemo(() => {
    const coreSet = new Set(
      NINE_MAIN_CURRICULUM_GROUPS.filter((g) => g.isCoreTopic).map((g) => g.slug)
    );
    return snapshot.topics
      .filter(
        (t) =>
          !coreSet.has(t.slug) &&
          snapshot.patternRecognitionQuestions.some((q) => q.topicSlug === t.slug)
      )
      .map((t) => ({
        slug: t.slug,
        name: t.name,
        count: snapshot.patternRecognitionQuestions.filter((q) => q.topicSlug === t.slug).length,
      }));
  }, [snapshot.topics, snapshot.patternRecognitionQuestions]);

  // Pattern options dynamically scoped to the currently active topic filter
  const scopedPatternOptions = useMemo(() => {
    const activeTopic = topicSlug ?? selectedTopicSlug;
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const c of snapshot.patternRecognitionQuestions) {
      if (!matchesRecognitionTopicFilter(c, activeTopic)) continue;
      const prev = map.get(c.correctPatternId);
      if (prev) {
        prev.count += 1;
      } else {
        map.set(c.correctPatternId, {
          id: c.correctPatternId,
          name: c.correctPatternName,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [snapshot.patternRecognitionQuestions, topicSlug, selectedTopicSlug]);

  useEffect(() => {
    if (
      selectedPatternId !== "all" &&
      !scopedPatternOptions.some((p) => p.id === selectedPatternId)
    ) {
      setSelectedPatternId("all");
    }
  }, [selectedPatternId, scopedPatternOptions]);

  const statusCounts = useMemo(
    () =>
      calculateRecognitionStatusCounts({
        challenges: snapshot.patternRecognitionQuestions,
        statusMap,
        topicFilter: topicSlug ?? selectedTopicSlug,
        patternId: selectedPatternId,
        difficulty: difficultyFilter,
      }),
    [
      snapshot.patternRecognitionQuestions,
      statusMap,
      topicSlug,
      selectedTopicSlug,
      selectedPatternId,
      difficultyFilter,
    ]
  );

  const deck = useMemo<PatternRecognitionQuestion[]>(() => {
    const activeTopic = topicSlug ?? selectedTopicSlug;
    const filtered = filterRecognitionChallenges({
      challenges: snapshot.patternRecognitionQuestions,
      statusMap,
      topicFilter: activeTopic,
      patternId: selectedPatternId,
      difficulty: difficultyFilter,
      statusFilter: effectiveStatusFilter,
    });
    return shuffleMode ? shuffleChallengeDeck(filtered, shuffleSeed) : filtered;
  }, [
    snapshot.patternRecognitionQuestions,
    statusMap,
    topicSlug,
    selectedTopicSlug,
    selectedPatternId,
    difficultyFilter,
    effectiveStatusFilter,
    shuffleMode,
    shuffleSeed,
  ]);

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;

  // Resolve active challenge: pinned challenge (stays visible while reviewing answer after submission) ->
  // explicit activeChallengeId if in current deck -> current index in deck
  const current = useMemo<PatternRecognitionQuestion | null>(() => {
    if (pinnedChallengeId) {
      const pinned = snapshot.patternRecognitionQuestions.find((q) => q.id === pinnedChallengeId);
      if (pinned) return pinned;
    }
    if (activeChallengeId) {
      const found = deck.find((q) => q.id === activeChallengeId);
      if (found) return found;
    }
    return deck[safeIndex] ?? null;
  }, [pinnedChallengeId, activeChallengeId, deck, safeIndex, snapshot.patternRecognitionQuestions]);

  const currentStatusRecord = useMemo(
    () => (current ? statusMap.get(current.id) : undefined),
    [current, statusMap]
  );

  const displayOptions = useMemo(() => {
    if (!current) return [];
    return shuffleOptionsForChallenge(
      current.options,
      `${current.id}:${shuffleMode ? shuffleSeed : 1}`
    );
  }, [current, shuffleMode, shuffleSeed]);

  const persistSession = useCallback(
    (overrides?: {
      topicSlug?: string;
      patternId?: string;
      statusFilter?: RecognitionStatusFilter;
      difficulty?: "all" | "easy" | "medium" | "hard";
      shuffleMode?: boolean;
      shuffleSeed?: number;
      includeAttempted?: boolean;
      currentChallengeId?: string | null;
      currentPosition?: number;
      sequenceIds?: string[];
      isCompleted?: boolean;
    }) => {
      if (isGuest || loadState !== "success") return;
      void saveRecognitionSession({
        id: sessionIdRef.current,
        scopeKey,
        selectedTopicSlug: overrides?.topicSlug ?? (topicSlug ?? selectedTopicSlug),
        selectedPatternId: overrides?.patternId ?? selectedPatternId,
        statusFilter: overrides?.statusFilter ?? statusFilter,
        difficultyFilter: overrides?.difficulty ?? difficultyFilter,
        shuffleMode: overrides?.shuffleMode ?? shuffleMode,
        shuffleSeed: overrides?.shuffleSeed ?? shuffleSeed,
        includeAttempted: overrides?.includeAttempted ?? includeAttempted,
        questionSequence: overrides?.sequenceIds ?? deck.slice(0, 600).map((d) => d.id),
        currentChallengeId: overrides?.currentChallengeId ?? current?.id ?? null,
        currentPosition: overrides?.currentPosition ?? safeIndex,
        isCompleted: overrides?.isCompleted ?? (deck.length === 0 && statusCounts.unattempted === 0),
      });
    },
    [
      isGuest,
      loadState,
      saveRecognitionSession,
      scopeKey,
      topicSlug,
      selectedTopicSlug,
      selectedPatternId,
      statusFilter,
      difficultyFilter,
      shuffleMode,
      shuffleSeed,
      includeAttempted,
      deck,
      current?.id,
      safeIndex,
      statusCounts.unattempted,
    ]
  );

  const resetQuestionState = () => {
    setSelectedPatternIdAnswer("");
    setPhase("unanswered");
    setIsCorrect(false);
    setWrongPatternName("");
    setPersistError(null);
    setPendingRetryPayload(null);
    setSolvedFeedback(null);
    setShowFullQuestion(false);
    setShowDeepDive(false);
    setShowVisual(false);
    activeClientRequestIdRef.current = null;
  };

  const visualSpec = useMemo(
    () => (current ? selectChallengeVisual(current) : null),
    [current]
  );
  const challengeConstraints = useMemo(
    () => (current ? extractChallengeConstraints(current) : []),
    [current]
  );
  const compactPrompt = useMemo(
    () =>
      current
        ? buildCompactPrompt(current.promptScenario)
        : { shortPrompt: "", isTruncated: false },
    [current]
  );
  const useSingleColumnOptions = useMemo(
    () => displayOptions.some((o) => o.patternName.length > 30),
    [displayOptions]
  );

  const handleTopicChange = (slug: string) => {
    setSelectedTopicSlug(slug);
    setSelectedPatternId("all");
    setCurrentIndex(0);
    setActiveChallengeId(null);
    setPinnedChallengeId(null);
    resetQuestionState();
    persistSession({ topicSlug: slug, patternId: "all", currentChallengeId: null, currentPosition: 0 });
  };

  const handlePatternChange = (pid: string) => {
    setSelectedPatternId(pid);
    setCurrentIndex(0);
    setActiveChallengeId(null);
    setPinnedChallengeId(null);
    resetQuestionState();
    persistSession({ patternId: pid, currentChallengeId: null, currentPosition: 0 });
  };

  const handleStatusFilterChange = (nextStatus: RecognitionStatusFilter) => {
    const nextInclude = nextStatus === "unattempted" ? false : includeAttempted;
    if (nextStatus === "unattempted") {
      setIncludeAttempted(false);
    }
    setStatusFilter(nextStatus);
    setCurrentIndex(0);
    setActiveChallengeId(null);
    setPinnedChallengeId(null);
    resetQuestionState();
    persistSession({
      statusFilter: nextStatus,
      includeAttempted: nextInclude,
      currentChallengeId: null,
      currentPosition: 0,
    });
  };

  const handleToggleIncludeAttempted = (checked: boolean) => {
    setIncludeAttempted(checked);
    const nextStatus: RecognitionStatusFilter = checked
      ? "all"
      : statusFilter === "all"
        ? "unattempted"
        : statusFilter;
    setStatusFilter(nextStatus);
    setCurrentIndex(0);
    setActiveChallengeId(null);
    setPinnedChallengeId(null);
    resetQuestionState();
    persistSession({
      includeAttempted: checked,
      statusFilter: nextStatus,
      currentChallengeId: null,
      currentPosition: 0,
    });
  };

  const handleDifficultyChange = (diff: "all" | "easy" | "medium" | "hard") => {
    setDifficultyFilter(diff);
    setCurrentIndex(0);
    setActiveChallengeId(null);
    setPinnedChallengeId(null);
    resetQuestionState();
    persistSession({ difficulty: diff, currentChallengeId: null, currentPosition: 0 });
  };

  const handleReshuffle = () => {
    const nextSeed = shuffleSeed + 97;
    setShuffleMode(true);
    setShuffleSeed(nextSeed);
    setCurrentIndex(0);
    setActiveChallengeId(null);
    setPinnedChallengeId(null);
    resetQuestionState();
    persistSession({ shuffleMode: true, shuffleSeed: nextSeed, currentChallengeId: null, currentPosition: 0 });
  };

  const handleClearFilters = () => {
    const baseTopic = topicSlug ?? "all";
    const baseStatus: RecognitionStatusFilter = isGuest ? "all" : "unattempted";
    setSelectedTopicSlug(baseTopic);
    setSelectedPatternId("all");
    setDifficultyFilter("all");
    setIncludeAttempted(false);
    setStatusFilter(baseStatus);
    setCurrentIndex(0);
    setActiveChallengeId(null);
    setPinnedChallengeId(null);
    resetQuestionState();
    persistSession({
      topicSlug: baseTopic,
      patternId: "all",
      difficulty: "all",
      includeAttempted: false,
      statusFilter: baseStatus,
      currentChallengeId: null,
      currentPosition: 0,
    });
  };

  const handleContinuePractising = () => {
    if (isGuest) {
      openAuthPrompt("resume unattempted recognition challenges");
      return;
    }
    setIncludeAttempted(false);
    setStatusFilter("unattempted");
    setPinnedChallengeId(null);
    resetQuestionState();
    const unattemptedList = filterRecognitionChallenges({
      challenges: snapshot.patternRecognitionQuestions,
      statusMap,
      topicFilter: topicSlug ?? selectedTopicSlug,
      patternId: selectedPatternId,
      difficulty: difficultyFilter,
      statusFilter: "unattempted",
    });
    const ordered = shuffleMode
      ? shuffleChallengeDeck(unattemptedList, shuffleSeed)
      : unattemptedList;
    const first = ordered[0] ?? null;
    setCurrentIndex(0);
    setActiveChallengeId(first?.id ?? null);
    persistSession({
      statusFilter: "unattempted",
      includeAttempted: false,
      currentChallengeId: first?.id ?? null,
      currentPosition: 0,
    });
  };

  const handleSelectChallengeFromHistory = (challengeId: string) => {
    setPinnedChallengeId(challengeId);
    setActiveChallengeId(challengeId);
    resetQuestionState();
    persistSession({ currentChallengeId: challengeId });
    quizTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const executeAttemptSave = async (payload: {
    questionId: string;
    challengeId: string;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride: boolean;
    sessionId: string;
    clientRequestId: string;
  }) => {
    setIsSubmitting(true);
    setPersistError(null);
    try {
      const res = await recordRecognitionAttemptAsync(payload);
      if (!res.ok) {
        setPendingRetryPayload(payload);
        setPersistError(res.error ?? "Failed to save attempt to database. Please retry.");
      } else {
        setPendingRetryPayload(null);
      }
      return res;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || !selectedPatternIdAnswer || isSubmitting) return;
    if (isGuest) {
      openAuthPrompt("submit pattern recognition answers and save attempt history");
      return;
    }

    const chosenOption = current.options.find((o) => o.patternId === selectedPatternIdAnswer);
    const matched =
      selectedPatternIdAnswer === current.correctPatternId ||
      chosenOption?.patternName === current.correctPatternName;

    if (!activeClientRequestIdRef.current) {
      activeClientRequestIdRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    const payload = {
      questionId: current.questionId ?? current.id,
      challengeId: current.id,
      expectedTopicPatternId: current.topicPatternId,
      guessedTopicId: current.topicId,
      guessedPatternId: selectedPatternIdAnswer,
      isCorrectOverride: matched,
      sessionId: sessionIdRef.current,
      clientRequestId: activeClientRequestIdRef.current,
    };

    // Pin current challenge so the user sees explanation, Attempt History, and Mark Solved cleanly
    setPinnedChallengeId(current.id);

    if (matched) {
      setIsCorrect(true);
      setPhase("revealed");
    } else {
      setIsCorrect(false);
      setWrongPatternName(chosenOption?.patternName ?? "Selected pattern");
      setPhase("wrong_choice");
    }

    await executeAttemptSave(payload);

    // Compute what next unattempted question should be queued on reload if they refresh immediately
    const nextUnattempted = deck.find((item) => item.id !== current.id);
    persistSession({
      currentChallengeId: nextUnattempted?.id ?? null,
      currentPosition: 0,
    });
  };

  const handleNext = () => {
    const currentId = current?.id ?? null;
    setPinnedChallengeId(null);
    resetQuestionState();

    if (deck.length === 0) {
      setActiveChallengeId(null);
      setCurrentIndex(0);
      return;
    }

    // Move cleanly to the next eligible item in current filtered deck
    const curIdxInDeck = currentId ? deck.findIndex((q) => q.id === currentId) : -1;
    const nextIdx = curIdxInDeck >= 0 ? (curIdxInDeck + 1) % deck.length : safeIndex % deck.length;
    const nextQ = deck[nextIdx] ?? null;
    setCurrentIndex(nextIdx);
    setActiveChallengeId(nextQ?.id ?? null);
    persistSession({
      currentChallengeId: nextQ?.id ?? null,
      currentPosition: nextIdx,
    });
  };

  const handleTryAgain = () => {
    setSelectedPatternIdAnswer("");
    setPhase("unanswered");
    setPersistError(null);
    setPendingRetryPayload(null);
    setSolvedFeedback(null);
    activeClientRequestIdRef.current = null;
  };

  const handleToggleSolved = async (challengeId: string, nextSolved: boolean) => {
    if (isGuest) {
      openAuthPrompt("mark recognition questions as solved");
      return;
    }
    const res = await toggleRecognitionSolved(challengeId, nextSolved);
    if (res.ok) {
      setSolvedFeedback(
        nextSolved
          ? "Marked as Solved in your recognition history."
          : "Removed Solved status."
      );
    } else {
      setPersistError(res.error ?? "Failed to update solved status.");
    }
  };

  if (loadState === "loading") {
    return (
      <DsaLoadingState
        label="Loading your saved recognition progress..."
        variant="cards"
        count={3}
      />
    );
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const hasCustomFilter =
    (!topicSlug && selectedTopicSlug !== "all") ||
    selectedPatternId !== "all" ||
    difficultyFilter !== "all" ||
    statusFilter !== (isGuest ? "all" : "unattempted");

  return (
    <div ref={quizTopRef} className="space-y-5">
      {isGuest ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span>
              Guest preview active. Sign in to submit answers, resume from unattempted MCQs, and
              save multi-attempt history &amp; solved status to your account.
            </span>
          </div>
          <Link
            href="/login?redirect=%2Fpattern-recognition"
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            Sign in →
          </Link>
        </div>
      ) : null}

      {persistError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-4 py-3 text-xs text-[var(--status-revision-fg)]"
        >
          <span>Database sync issue: {persistError}</span>
          {pendingRetryPayload ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void executeAttemptSave(pendingRetryPayload)}
              className="rounded border border-current px-3 py-1 font-semibold hover:opacity-85 disabled:opacity-50"
            >
              {isSubmitting ? "Retrying..." : "Retry Save"}
            </button>
          ) : null}
        </div>
      ) : null}

      {showFilters ? (
        <div className="surface-panel space-y-3 rounded-[12px] p-4">
          {/* 6 Status Filter Chips with Real User Counts */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-1">
              {STATUS_LABELS.map(({ id, label }) => {
                const count = statusCounts[id];
                const isSelected = effectiveStatusFilter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleStatusFilterChange(id)}
                    className={`shrink-0 rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                    }`}
                  >
                    {label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isGuest ? (
                <button
                  type="button"
                  onClick={handleContinuePractising}
                  className="btn-3d btn-3d-primary min-h-[36px] px-3.5 py-1.5 text-xs"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Continue Practising</span>
                </button>
              ) : null}

              {!isGuest && statusCounts.incorrect > 0 ? (
                <button
                  type="button"
                  onClick={() => handleStatusFilterChange("incorrect")}
                  className="btn-3d btn-3d-secondary min-h-[36px] px-3 py-1.5 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[var(--status-revision-fg)]" />
                  <span>Practise Incorrect ({statusCounts.incorrect})</span>
                </button>
              ) : null}

              {!isGuest && statusCounts.attempted > 0 ? (
                <button
                  type="button"
                  onClick={() => handleStatusFilterChange("attempted")}
                  className="btn-3d btn-3d-secondary min-h-[36px] px-3 py-1.5 text-xs"
                >
                  <span>Practise Attempted ({statusCounts.attempted})</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Topic + Pattern + Difficulty + Shuffle + Include Attempted */}
          <div className="grid grid-cols-1 gap-2.5 border-t border-[var(--border)] pt-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
            {!topicSlug ? (
              <select
                aria-label="Filter by topic"
                value={selectedTopicSlug}
                onChange={(e) => handleTopicChange(e.target.value)}
                className="min-h-[40px] rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
              >
                <option value="all">
                  All Topics ({snapshot.patternRecognitionQuestions.length})
                </option>
                <optgroup label="Nine Main DSA Areas">
                  {availableTopics.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.name} ({g.count})
                    </option>
                  ))}
                </optgroup>
                {specificSubTopics.length > 0 ? (
                  <optgroup label="Specific Subtopics (Algorithms & Advanced)">
                    {specificSubTopics.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.name} ({t.count})
                      </option>
                    ))}
                  </optgroup>
                ) : null}
              </select>
            ) : null}

            <select
              aria-label="Filter by pattern"
              value={selectedPatternId}
              onChange={(e) => handlePatternChange(e.target.value)}
              className="min-h-[40px] rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              <option value="all">All Patterns ({scopedPatternOptions.length})</option>
              {scopedPatternOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.count})
                </option>
              ))}
            </select>

            <div className="flex shrink-0 flex-wrap items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-1 text-xs">
              {(["all", "easy", "medium", "hard"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleDifficultyChange(d)}
                  className={`rounded-[6px] px-2.5 py-1 font-medium capitalize transition-colors ${
                    difficultyFilter === d
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  {d === "all" ? "All Diff" : d}
                </button>
              ))}
            </div>

            {!isGuest ? (
              <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={includeAttempted}
                  onChange={(e) => handleToggleIncludeAttempted(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent)]"
                />
                <span>Include Previously Attempted Questions</span>
              </label>
            ) : null}

            <div className="flex items-center gap-2 lg:ml-auto">
              <button
                type="button"
                onClick={() => {
                  if (shuffleMode) {
                    handleReshuffle();
                  } else {
                    setShuffleMode(true);
                    setCurrentIndex(0);
                    setActiveChallengeId(null);
                    setPinnedChallengeId(null);
                    resetQuestionState();
                    persistSession({ shuffleMode: true, currentChallengeId: null, currentPosition: 0 });
                  }
                }}
                title="Randomize question & option order"
                className="btn-3d btn-3d-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Shuffle</span>
              </button>

              {hasCustomFilter ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        /* Embedded quick status bar for topic detail pages */
        !isGuest ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["unattempted", "incorrect", "all"] as const).map((stId) => (
                <button
                  key={stId}
                  type="button"
                  onClick={() => handleStatusFilterChange(stId)}
                  className={`rounded-[6px] px-2.5 py-1 font-medium capitalize transition-colors ${
                    effectiveStatusFilter === stId
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  {stId} ({statusCounts[stId]})
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
              Solved: {statusCounts.solved}/{statusCounts.all}
            </span>
          </div>
        ) : null
      )}

      {/* Active Challenge Area or Completion State */}
      {!current ? (
        <div className="surface-panel space-y-4 rounded-[12px] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent)]" />
            <div>
              <h3 className="font-serif text-xl text-[var(--text)]">
                {effectiveStatusFilter === "unattempted" && statusCounts.all > 0
                  ? "You have attempted all available recognition questions!"
                  : "No matching pattern recognition questions found."}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {effectiveStatusFilter === "unattempted" && statusCounts.all > 0
                  ? `All ${statusCounts.all} MCQs in this filter have at least one recorded attempt. Review missed questions, reattempt solved ones, or switch topics below.`
                  : "Try adjusting your status, topic, pattern, or difficulty filter to see more challenges."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {statusCounts.incorrect > 0 ? (
              <button
                type="button"
                onClick={() => handleStatusFilterChange("incorrect")}
                className="btn-3d btn-3d-primary px-4 py-2 text-xs"
              >
                Practise Incorrect Questions ({statusCounts.incorrect})
              </button>
            ) : null}
            {statusCounts.all > 0 ? (
              <button
                type="button"
                onClick={() => handleStatusFilterChange("attempted")}
                className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
              >
                Reattempt All ({statusCounts.attempted})
              </button>
            ) : null}
            {statusCounts.solved > 0 ? (
              <button
                type="button"
                onClick={() => handleStatusFilterChange("solved")}
                className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
              >
                Review Solved Questions ({statusCounts.solved})
              </button>
            ) : null}
            {hasCustomFilter ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
              >
                Explore Another Topic
              </button>
            ) : null}
          </div>
        </div>
      ) : (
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
              {currentStatusRecord && currentStatusRecord.attemptCount > 0 ? (
                <>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                      currentStatusRecord.isLatestCorrect
                        ? "bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                        : "bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]"
                    }`}
                  >
                    {currentStatusRecord.attemptCount}x ·{" "}
                    {currentStatusRecord.isLatestCorrect ? "Correct" : "Incorrect"}
                  </span>
                  {currentStatusRecord.isSolved ? (
                    <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent)]">
                      Solved ✓
                    </span>
                  ) : null}
                </>
              ) : (
                <span className="rounded bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                  Unattempted
                </span>
              )}
              <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
                {deck.length > 0 ? `Question ${safeIndex + 1} of ${deck.length}` : "Review"}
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
              style={{
                width: `${
                  deck.length > 0 ? Math.round(((safeIndex + 1) / deck.length) * 100) : 100
                }%`,
              }}
            />
          </div>

          <div className={embedded ? "p-4 sm:p-5" : "p-4 sm:p-6"}>
            <h3 className="text-xl leading-snug text-[var(--text)] sm:text-2xl">
              {current.title}
            </h3>

            {/* Focused Problem Statement + Optional Contextual Visual */}
            <div
              className={`mt-3 grid grid-cols-1 gap-3.5 ${
                visualSpec && showVisual ? "lg:grid-cols-12 lg:items-stretch" : ""
              }`}
            >
              <div
                className={`flex flex-col justify-between gap-2.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:p-4 ${
                  visualSpec && showVisual ? "lg:col-span-7" : ""
                }`}
              >
                <div className="space-y-1.5">
                  <p className="text-sm leading-relaxed text-[var(--text)] sm:text-[15px]">
                    {showFullQuestion || !compactPrompt.isTruncated
                      ? current.promptScenario
                      : compactPrompt.shortPrompt}
                  </p>
                  {compactPrompt.isTruncated ? (
                    <button
                      type="button"
                      onClick={() => setShowFullQuestion((prev) => !prev)}
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      {showFullQuestion ? (
                        <>
                          <ChevronUp className="h-3 w-3" />
                          <span>Hide full question</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3 w-3" />
                          <span>View full question</span>
                        </>
                      )}
                    </button>
                  ) : null}
                </div>

                {challengeConstraints.length > 0 || visualSpec ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]/70 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {challengeConstraints.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-[5px] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>

                    {visualSpec ? (
                      <button
                        type="button"
                        onClick={() => setShowVisual((prev) => !prev)}
                        aria-expanded={showVisual}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>
                          {showVisual ? "Close Visualisation" : "View Interactive Visualisation"}
                        </span>
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {visualSpec && showVisual ? (
                <div className="min-w-0 lg:col-span-5">
                  <RecognitionProblemVisual spec={visualSpec} challengeId={current.id} />
                </div>
              ) : null}
            </div>

            {phase === "unanswered" ? (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3 sm:mt-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Select Pattern
                </div>

                <div
                  className={`grid grid-cols-1 gap-2 ${
                    useSingleColumnOptions ? "" : "sm:grid-cols-2 sm:gap-2.5"
                  }`}
                >
                  {displayOptions.map((opt, idx) => {
                    const isSelected = selectedPatternIdAnswer === opt.patternId;
                    const letter = String.fromCharCode(65 + idx);
                    const OptionIcon = getPatternOptionIcon(opt.patternSlug);
                    return (
                      <button
                        key={opt.patternId}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setSelectedPatternIdAnswer(opt.patternId)}
                        className={`flex min-h-[46px] items-center gap-2.5 rounded-[9px] border px-3 py-2 text-left transition-all sm:px-3.5 sm:py-2.5 ${
                          isSelected
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]"
                            : "border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--text-secondary)]"
                        }`}
                      >
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] font-mono text-xs font-bold ${
                            isSelected
                              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="min-w-0 flex-1 text-sm font-medium text-[var(--text)]">
                          {opt.patternName}
                        </span>
                        <OptionIcon
                          className={`h-4 w-4 shrink-0 ${
                            isSelected
                              ? "text-[var(--accent)]"
                              : "text-[var(--text-secondary)]/70"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                  <button
                    type="submit"
                    disabled={!selectedPatternIdAnswer || isSubmitting}
                    className="btn-3d btn-3d-primary min-h-[42px] w-full px-5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    {isSubmitting ? "Saving Attempt..." : "Submit Answer"}
                  </button>
                  <span className="text-center text-xs text-[var(--text-secondary)] sm:text-left">
                    {isGuest
                      ? "Sign in to save attempt history and resume progress"
                      : "Attempts are saved automatically"}
                  </span>
                </div>
              </form>
            ) : null}

            {phase === "wrong_choice" ? (
              <div className="animate-editorial-in mt-6 space-y-4 border-t border-[var(--border)] pt-5">
                <div className="flex items-start gap-3 rounded-[10px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] p-4 text-[var(--status-revision-fg)]">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[var(--surface)]/70 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase">
                        Incorrect
                      </span>
                      <span className="text-sm font-semibold">
                        &ldquo;{wrongPatternName}&rdquo; is not the primary pattern here.
                      </span>
                    </div>
                    {(() => {
                      const matchedOpt = current.options.find(
                        (o) => o.patternName === wrongPatternName
                      );
                      const hint =
                        matchedOpt && current.distractorNotes
                          ? current.distractorNotes[matchedOpt.patternSlug]
                          : null;
                      return (
                        <p className="text-xs leading-relaxed opacity-90">
                          {hint ||
                            "Check the problem constraints and visual state again, or reveal the full explanation."}
                        </p>
                      );
                    })()}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  <button
                    type="button"
                    onClick={handleTryAgain}
                    className="btn-3d btn-3d-primary min-h-[44px] px-5 py-2.5 text-xs sm:text-sm"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reattempt Question</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase("revealed")}
                    className="btn-3d btn-3d-secondary min-h-[44px] px-5 py-2.5 text-xs sm:text-sm"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Reveal Answer &amp; Approach</span>
                  </button>
                  <a
                    href={current.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d btn-3d-secondary min-h-[44px] px-5 py-2.5 text-xs sm:text-sm"
                  >
                    <span>Attempt Problem</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ) : null}

            {phase === "revealed" ? (
              <div className="animate-editorial-in mt-6 space-y-4 border-t border-[var(--border)] pt-5">
                {/* Concise Feedback First */}
                <div
                  className={`flex flex-wrap items-start justify-between gap-3 rounded-[10px] border p-4 ${
                    isCorrect
                      ? "border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                      : "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--text)]"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                    ) : (
                      <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                    )}
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[var(--surface)]/80 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase">
                          {isCorrect ? "Correct" : "Revealed"}
                        </span>
                        <span className="text-sm font-semibold">
                          {current.topicName} → {current.correctPatternName}
                        </span>
                      </div>

                      <div className="text-xs leading-relaxed opacity-95 sm:text-sm">
                        <span className="font-semibold">Why this works: </span>
                        {current.whyCorrect ||
                          current.keySignals[0] ||
                          current.completeApproach.split("\n")[0]}
                      </div>

                      {solvedFeedback ? (
                        <p className="font-mono text-[11px] font-semibold">{solvedFeedback}</p>
                      ) : null}
                    </div>
                  </div>

                  {!isGuest && (isCorrect || currentStatusRecord?.isSolved) ? (
                    <button
                      type="button"
                      onClick={() =>
                        void handleToggleSolved(current.id, !currentStatusRecord?.isSolved)
                      }
                      className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[8px] border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        currentStatusRecord?.isSolved
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-current bg-[var(--surface)] text-[var(--text)] hover:opacity-90"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {currentStatusRecord?.isSolved ? "Solved ✓ (Undo)" : "Mark as Solved"}
                      </span>
                    </button>
                  ) : null}
                </div>

                {/* Progressive Disclosure: Deep Dive Toggle */}
                <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)]">
                  <button
                    type="button"
                    onClick={() => setShowDeepDive((prev) => !prev)}
                    aria-expanded={showDeepDive}
                    className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-semibold text-[var(--text)] hover:text-[var(--accent)] sm:text-sm"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-[var(--accent)]" />
                      <span>{showDeepDive ? "Hide Explanation" : "View Explanation"}</span>
                    </span>
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
                      <span>
                        {current.timeComplexity} · {current.spaceComplexity}
                      </span>
                      {showDeepDive ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {showDeepDive ? (
                    <div className="space-y-4 border-t border-[var(--border)] p-4">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Step-by-Step Approach
                          </span>
                          <div className="flex flex-wrap gap-2 font-mono text-xs text-[var(--text-secondary)]">
                            <span className="rounded bg-[var(--surface)] px-2 py-0.5">
                              Time: {current.timeComplexity}
                            </span>
                            <span className="rounded bg-[var(--surface)] px-2 py-0.5">
                              Space: {current.spaceComplexity}
                            </span>
                          </div>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--text)]">
                          {current.completeApproach}
                        </p>
                      </div>

                      {current.distractorNotes && Object.keys(current.distractorNotes).length > 0 ? (
                        <div className="border-t border-[var(--border)] pt-3">
                          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Why Other Patterns Fall Short
                          </div>
                          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text)]">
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

                      <div className="grid grid-cols-1 gap-3.5 border-t border-[var(--border)] pt-3 sm:grid-cols-2">
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Recognition Clues
                          </div>
                          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[var(--text)]">
                            {current.keySignals.map((sig) => (
                              <li key={sig} className="flex gap-2">
                                <span className="text-[var(--accent)]">•</span>
                                <span>{sig}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            <AlertTriangle className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                            <span>Common Trap</span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text)]">
                            {current.commonTrap}
                          </p>
                        </div>
                      </div>

                      {current.relatedConcepts && current.relatedConcepts.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-3">
                          <span className="mr-1 font-mono text-[11px] text-[var(--text-secondary)]">
                            Related:
                          </span>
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

                      {currentStatusRecord && currentStatusRecord.attempts.length > 0 ? (
                        <div className="border-t border-[var(--border)] pt-3">
                          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Attempt History ({currentStatusRecord.attempts.length})
                          </div>
                          <ul className="mt-2 space-y-1.5 text-xs">
                            {currentStatusRecord.attempts.slice(0, 6).map((a, idx) => (
                              <li
                                key={a.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded bg-[var(--surface)] px-3 py-1.5"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                                    #{a.attemptNumber ?? currentStatusRecord.attempts.length - idx}
                                  </span>
                                  <span
                                    className={
                                      a.isCorrect
                                        ? "font-semibold text-[var(--status-solved-fg)]"
                                        : "font-semibold text-[var(--status-revision-fg)]"
                                    }
                                  >
                                    {a.isCorrect ? "Correct" : "Incorrect"}
                                  </span>
                                  <span className="text-[var(--text-secondary)]">
                                    · {patternNameById.get(a.guessedPatternId) ?? "Selected pattern"}
                                  </span>
                                </span>
                                <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                                  {new Date(a.attemptedAt).toLocaleString()}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleTryAgain}
                    className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reattempt</span>
                  </button>
                  <a
                    href={current.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d btn-3d-primary px-4 py-2 text-xs"
                  >
                    <span>Attempt Problem</span>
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
                      <span>Explore {current.topicName}</span>
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-3d btn-3d-primary ml-auto px-4 py-2 text-xs"
                  >
                    Next Challenge →
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {showFilters ? (
        <RecognitionHistoryList
          challenges={deck}
          statusMap={statusMap}
          patterns={snapshot.patterns}
          activeChallengeId={current?.id ?? null}
          statusFilter={effectiveStatusFilter}
          isGuest={isGuest}
          onSelectForAttempt={handleSelectChallengeFromHistory}
          onToggleSolved={handleToggleSolved}
        />
      ) : null}
    </div>
  );
}
