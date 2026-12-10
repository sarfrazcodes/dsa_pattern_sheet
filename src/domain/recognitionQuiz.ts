import type {
  Difficulty,
  Pattern,
  PatternRecognitionOption,
  PatternRecognitionQuestion,
  RecognitionAttempt,
  RecognitionStatusFilter,
  Topic,
  UserRecognitionProgress,
} from "@/domain/types";
import {
  getMainGroupSlugForTopicSlug,
  NINE_MAIN_CURRICULUM_GROUPS,
} from "@/domain/curriculumHierarchy";

export function hashStringSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Returns deterministically shuffled options for a challenge + optional session nonce,
 * preventing option A memorization while preserving every distinct option pattern.
 */
export function shuffleOptionsForChallenge(
  options: PatternRecognitionOption[],
  seedKey: string
): PatternRecognitionOption[] {
  const copy = [...options];
  let state = hashStringSeed(seedKey) || 1;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Fisher-Yates shuffle seeded cleanly so users can practise old + new MCQs in randomized order.
 */
export function shuffleChallengeDeck(
  items: PatternRecognitionQuestion[],
  seedNumber: number
): PatternRecognitionQuestion[] {
  const copy = [...items];
  let state = (seedNumber >>> 0) || 1337;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export interface RecognitionDifficultyBreakdown {
  difficulty: Difficulty;
  totalQuestions: number;
  uniqueAttempted: number;
  attempts: number;
  correct: number;
  accuracyPercent: number;
}

export interface RecognitionGroupPerformance {
  groupKey: string;
  groupTitle: string;
  totalQuestions: number;
  uniqueAttempted: number;
  solvedCount: number;
  attempts: number;
  correct: number;
  accuracyPercent: number;
}

export interface RecognitionPatternPerformance {
  topicPatternId: string;
  patternId: string;
  patternName: string;
  topicName: string;
  totalQuestions: number;
  uniqueAttempted: number;
  solvedCount: number;
  attempts: number;
  correct: number;
  mistakes: number;
  accuracyPercent: number;
}

export interface ChallengeStatusRecord {
  challengeId: string;
  attemptCount: number;
  correctCount: number;
  latestAttempt: RecognitionAttempt | null;
  latestIsCorrect: boolean | null;
  lastAttemptedAt: string | null;
  isUnattempted: boolean;
  isAttempted: boolean;
  isLatestCorrect: boolean;
  isLatestIncorrect: boolean;
  isSolved: boolean;
  solvedAt: string | null;
  attempts: RecognitionAttempt[];
}

export interface RecognitionStatusCounts {
  all: number;
  unattempted: number;
  attempted: number;
  correct: number;
  incorrect: number;
  solved: number;
}

/**
 * Matches a challenge against all recorded attempts using explicit challengeId first,
 * falling back to linked questionId or standalone id for legacy pre-migration rows.
 */
export function resolveAttemptsForChallenge(
  challenge: PatternRecognitionQuestion,
  attempts: RecognitionAttempt[]
): RecognitionAttempt[] {
  const matched = attempts.filter((a) => {
    if (a.challengeId) return a.challengeId === challenge.id;
    if (a.questionId && a.questionId === challenge.id) return true;
    if (a.questionId && challenge.questionId && a.questionId === challenge.questionId) {
      return a.expectedTopicPatternId === challenge.topicPatternId;
    }
    return false;
  });

  return matched.sort((a, b) => {
    const dt = new Date(b.attemptedAt).getTime() - new Date(a.attemptedAt).getTime();
    if (dt !== 0) return dt;
    return (b.attemptNumber ?? 0) - (a.attemptNumber ?? 0);
  });
}

/**
 * Computes consistent non-mutually-exclusive status flags per MCQ.
 */
export function getChallengeStatusRecord(
  challenge: PatternRecognitionQuestion,
  attempts: RecognitionAttempt[],
  progressByChallengeId: Record<string, UserRecognitionProgress>
): ChallengeStatusRecord {
  const matchedAttempts = resolveAttemptsForChallenge(challenge, attempts);
  const progress = progressByChallengeId[challenge.id];
  const latestAttempt = matchedAttempts[0] ?? null;
  const attemptCount = Math.max(matchedAttempts.length, progress?.attemptCount ?? 0);
  const correctCount =
    matchedAttempts.length > 0
      ? matchedAttempts.filter((a) => a.isCorrect).length
      : (progress?.correctCount ?? 0);
  const latestIsCorrect =
    latestAttempt !== null
      ? latestAttempt.isCorrect
      : (progress?.latestIsCorrect ?? null);
  const lastAttemptedAt =
    latestAttempt?.attemptedAt ?? progress?.lastAttemptedAt ?? null;
  const isSolved = Boolean(progress?.isSolved);

  return {
    challengeId: challenge.id,
    attemptCount,
    correctCount,
    latestAttempt,
    latestIsCorrect,
    lastAttemptedAt,
    isUnattempted: attemptCount === 0,
    isAttempted: attemptCount > 0,
    isLatestCorrect: attemptCount > 0 && latestIsCorrect === true,
    isLatestIncorrect: attemptCount > 0 && latestIsCorrect === false,
    isSolved,
    solvedAt: progress?.solvedAt ?? null,
    attempts: matchedAttempts,
  };
}

export function buildChallengeStatusMap(
  challenges: PatternRecognitionQuestion[],
  attempts: RecognitionAttempt[],
  progressByChallengeId: Record<string, UserRecognitionProgress>
): Map<string, ChallengeStatusRecord> {
  const byChallengeAttempts = new Map<string, RecognitionAttempt[]>();
  const challengeById = new Map(challenges.map((c) => [c.id, c]));
  const challengeByQAndTp = new Map(
    challenges
      .filter((c) => Boolean(c.questionId))
      .map((c) => [`${c.questionId}::${c.topicPatternId}`, c])
  );
  const challengeByQId = new Map(
    challenges
      .filter((c) => Boolean(c.questionId))
      .map((c) => [c.questionId as string, c])
  );

  for (const a of attempts) {
    let targetId: string | undefined;
    if (a.challengeId && challengeById.has(a.challengeId)) {
      targetId = a.challengeId;
    } else if (challengeById.has(a.questionId)) {
      targetId = a.questionId;
    } else if (a.questionId) {
      const exact = challengeByQAndTp.get(`${a.questionId}::${a.expectedTopicPatternId}`);
      targetId = (exact ?? challengeByQId.get(a.questionId))?.id;
    }
    if (!targetId) continue;
    const list = byChallengeAttempts.get(targetId) ?? [];
    list.push(a);
    byChallengeAttempts.set(targetId, list);
  }

  const out = new Map<string, ChallengeStatusRecord>();
  for (const c of challenges) {
    const matchedAttempts = (byChallengeAttempts.get(c.id) ?? []).sort((a, b) => {
      const dt = new Date(b.attemptedAt).getTime() - new Date(a.attemptedAt).getTime();
      if (dt !== 0) return dt;
      return (b.attemptNumber ?? 0) - (a.attemptNumber ?? 0);
    });
    const progress = progressByChallengeId[c.id];
    const latestAttempt = matchedAttempts[0] ?? null;
    const attemptCount = Math.max(matchedAttempts.length, progress?.attemptCount ?? 0);
    const correctCount =
      matchedAttempts.length > 0
        ? matchedAttempts.filter((a) => a.isCorrect).length
        : (progress?.correctCount ?? 0);
    const latestIsCorrect =
      latestAttempt !== null
        ? latestAttempt.isCorrect
        : (progress?.latestIsCorrect ?? null);

    out.set(c.id, {
      challengeId: c.id,
      attemptCount,
      correctCount,
      latestAttempt,
      latestIsCorrect,
      lastAttemptedAt: latestAttempt?.attemptedAt ?? progress?.lastAttemptedAt ?? null,
      isUnattempted: attemptCount === 0,
      isAttempted: attemptCount > 0,
      isLatestCorrect: attemptCount > 0 && latestIsCorrect === true,
      isLatestIncorrect: attemptCount > 0 && latestIsCorrect === false,
      isSolved: Boolean(progress?.isSolved),
      solvedAt: progress?.solvedAt ?? null,
      attempts: matchedAttempts,
    });
  }

  return out;
}

export function matchesRecognitionTopicFilter(
  challenge: PatternRecognitionQuestion,
  topicFilter: string
): boolean {
  if (!topicFilter || topicFilter === "all") return true;
  if (topicFilter === "algorithms-advanced") {
    return getMainGroupSlugForTopicSlug(challenge.topicSlug) === "algorithms-advanced";
  }
  return challenge.topicSlug === topicFilter;
}

export function matchesRecognitionStatusFilter(
  statusRecord: ChallengeStatusRecord,
  statusFilter: RecognitionStatusFilter
): boolean {
  switch (statusFilter) {
    case "all":
      return true;
    case "unattempted":
      return statusRecord.isUnattempted;
    case "attempted":
      return statusRecord.isAttempted;
    case "correct":
      return statusRecord.isLatestCorrect;
    case "incorrect":
      return statusRecord.isLatestIncorrect;
    case "solved":
      return statusRecord.isSolved;
    default:
      return true;
  }
}

export function calculateRecognitionStatusCounts(params: {
  challenges: PatternRecognitionQuestion[];
  statusMap: Map<string, ChallengeStatusRecord>;
  topicFilter?: string;
  patternId?: string;
  difficulty?: "all" | "easy" | "medium" | "hard";
}): RecognitionStatusCounts {
  const {
    challenges,
    statusMap,
    topicFilter = "all",
    patternId = "all",
    difficulty = "all",
  } = params;

  const counts: RecognitionStatusCounts = {
    all: 0,
    unattempted: 0,
    attempted: 0,
    correct: 0,
    incorrect: 0,
    solved: 0,
  };

  for (const c of challenges) {
    if (!matchesRecognitionTopicFilter(c, topicFilter)) continue;
    if (patternId !== "all" && c.correctPatternId !== patternId) continue;
    if (difficulty !== "all" && c.difficulty !== difficulty) continue;

    const st = statusMap.get(c.id);
    counts.all += 1;
    if (!st || st.isUnattempted) {
      counts.unattempted += 1;
    } else {
      counts.attempted += 1;
      if (st.isLatestCorrect) counts.correct += 1;
      if (st.isLatestIncorrect) counts.incorrect += 1;
    }
    if (st?.isSolved) counts.solved += 1;
  }

  return counts;
}

export function filterRecognitionChallenges(params: {
  challenges: PatternRecognitionQuestion[];
  statusMap: Map<string, ChallengeStatusRecord>;
  topicFilter?: string;
  patternId?: string;
  difficulty?: "all" | "easy" | "medium" | "hard";
  statusFilter?: RecognitionStatusFilter;
}): PatternRecognitionQuestion[] {
  const {
    challenges,
    statusMap,
    topicFilter = "all",
    patternId = "all",
    difficulty = "all",
    statusFilter = "all",
  } = params;

  return challenges.filter((c) => {
    if (!matchesRecognitionTopicFilter(c, topicFilter)) return false;
    if (patternId !== "all" && c.correctPatternId !== patternId) return false;
    if (difficulty !== "all" && c.difficulty !== difficulty) return false;
    const st = statusMap.get(c.id);
    if (!st) return statusFilter === "all" || statusFilter === "unattempted";
    return matchesRecognitionStatusFilter(st, statusFilter);
  });
}

/**
 * Resolves the index inside `deck` to resume from after a refresh or navigation.
 */
export function pickResumeDeckIndex(
  deck: PatternRecognitionQuestion[],
  preferredChallengeId: string | null | undefined,
  fallbackPosition = 0
): number {
  if (deck.length === 0) return 0;
  if (preferredChallengeId) {
    const idx = deck.findIndex((q) => q.id === preferredChallengeId);
    if (idx >= 0) return idx;
  }
  return Math.max(0, Math.min(fallbackPosition, deck.length - 1));
}

/**
 * Computes comprehensive recognition statistics (attempts, unique attempted, latest correctness, solved, topic & pattern breakdown).
 */
export function calculateDetailedRecognitionBreakdown(
  attempts: RecognitionAttempt[],
  challenges: PatternRecognitionQuestion[],
  topics: Topic[],
  progressByChallengeId: Record<string, UserRecognitionProgress> = {},
  patterns: Pattern[] = []
): {
  totalQuestions: number;
  uniqueAttempted: number;
  unattemptedCount: number;
  latestCorrectCount: number;
  latestIncorrectCount: number;
  solvedCount: number;
  totalAttempts: number;
  correctAttempts: number;
  overallAccuracyPercent: number;
  uniqueCorrectPercent: number;
  byDifficulty: RecognitionDifficultyBreakdown[];
  byMainArea: RecognitionGroupPerformance[];
  byPattern: RecognitionPatternPerformance[];
} {
  const statusMap = buildChallengeStatusMap(challenges, attempts, progressByChallengeId);
  const challengeById = new Map(challenges.map((c) => [c.id, c]));
  const challengeByQId = new Map(
    challenges.filter((c) => Boolean(c.questionId)).map((c) => [c.questionId as string, c])
  );
  const challengeByTpId = new Map(challenges.map((c) => [c.topicPatternId, c]));
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const patternById = new Map(patterns.map((p) => [p.id, p]));

  const diffBuckets: Record<
    Difficulty,
    { totalQuestions: number; uniqueAttempted: number; attempts: number; correct: number }
  > = {
    beginner: { totalQuestions: 0, uniqueAttempted: 0, attempts: 0, correct: 0 },
    easy: { totalQuestions: 0, uniqueAttempted: 0, attempts: 0, correct: 0 },
    medium: { totalQuestions: 0, uniqueAttempted: 0, attempts: 0, correct: 0 },
    hard: { totalQuestions: 0, uniqueAttempted: 0, attempts: 0, correct: 0 },
  };
  const groupBuckets = new Map<
    string,
    { totalQuestions: number; uniqueAttempted: number; solvedCount: number; attempts: number; correct: number }
  >();
  const patternBuckets = new Map<string, RecognitionPatternPerformance>();

  let uniqueAttempted = 0;
  let latestCorrectCount = 0;
  let latestIncorrectCount = 0;
  let solvedCount = 0;

  for (const c of challenges) {
    const st = statusMap.get(c.id);
    if (st?.isAttempted) {
      uniqueAttempted += 1;
      if (st.isLatestCorrect) latestCorrectCount += 1;
      if (st.isLatestIncorrect) latestIncorrectCount += 1;
    }
    if (st?.isSolved) solvedCount += 1;

    diffBuckets[c.difficulty].totalQuestions += 1;
    if (st?.isAttempted) diffBuckets[c.difficulty].uniqueAttempted += 1;

    const grp = getMainGroupSlugForTopicSlug(c.topicSlug);
    const gEntry = groupBuckets.get(grp) ?? {
      totalQuestions: 0,
      uniqueAttempted: 0,
      solvedCount: 0,
      attempts: 0,
      correct: 0,
    };
    gEntry.totalQuestions += 1;
    if (st?.isAttempted) gEntry.uniqueAttempted += 1;
    if (st?.isSolved) gEntry.solvedCount += 1;
    groupBuckets.set(grp, gEntry);

    const pEntry = patternBuckets.get(c.topicPatternId) ?? {
      topicPatternId: c.topicPatternId,
      patternId: c.correctPatternId,
      patternName: c.correctPatternName || patternById.get(c.correctPatternId)?.name || "Pattern",
      topicName: c.topicName,
      totalQuestions: 0,
      uniqueAttempted: 0,
      solvedCount: 0,
      attempts: 0,
      correct: 0,
      mistakes: 0,
      accuracyPercent: 0,
    };
    pEntry.totalQuestions += 1;
    if (st?.isAttempted) pEntry.uniqueAttempted += 1;
    if (st?.isSolved) pEntry.solvedCount += 1;
    patternBuckets.set(c.topicPatternId, pEntry);
  }

  let correctAttempts = 0;
  for (const attempt of attempts) {
    if (attempt.isCorrect) correctAttempts += 1;

    const matched =
      (attempt.challengeId ? challengeById.get(attempt.challengeId) : undefined) ??
      challengeById.get(attempt.questionId) ??
      challengeByQId.get(attempt.questionId) ??
      challengeByTpId.get(attempt.expectedTopicPatternId);
    const diff: Difficulty = matched?.difficulty ?? "medium";
    diffBuckets[diff].attempts += 1;
    if (attempt.isCorrect) diffBuckets[diff].correct += 1;

    const topicSlug =
      matched?.topicSlug ?? topicById.get(attempt.guessedTopicId)?.slug ?? "arrays";
    const grpKey = getMainGroupSlugForTopicSlug(topicSlug);
    const gEntry = groupBuckets.get(grpKey) ?? {
      totalQuestions: 0,
      uniqueAttempted: 0,
      solvedCount: 0,
      attempts: 0,
      correct: 0,
    };
    gEntry.attempts += 1;
    if (attempt.isCorrect) gEntry.correct += 1;
    groupBuckets.set(grpKey, gEntry);

    const tpKey = matched?.topicPatternId ?? attempt.expectedTopicPatternId;
    const pEntry = patternBuckets.get(tpKey);
    if (pEntry) {
      pEntry.attempts += 1;
      if (attempt.isCorrect) pEntry.correct += 1;
      else pEntry.mistakes += 1;
    }
  }

  const totalAttempts = attempts.length;
  const totalQuestions = challenges.length;
  const unattemptedCount = Math.max(0, totalQuestions - uniqueAttempted);
  const overallAccuracyPercent =
    totalAttempts === 0 ? 0 : Math.round((correctAttempts / totalAttempts) * 100);
  const uniqueCorrectPercent =
    uniqueAttempted === 0 ? 0 : Math.round((latestCorrectCount / uniqueAttempted) * 100);

  const byDifficulty: RecognitionDifficultyBreakdown[] = (["easy", "medium", "hard"] as const).map(
    (d) => {
      const b = diffBuckets[d];
      return {
        difficulty: d,
        totalQuestions: b.totalQuestions,
        uniqueAttempted: b.uniqueAttempted,
        attempts: b.attempts,
        correct: b.correct,
        accuracyPercent: b.attempts === 0 ? 0 : Math.round((b.correct / b.attempts) * 100),
      };
    }
  );

  const byMainArea: RecognitionGroupPerformance[] = NINE_MAIN_CURRICULUM_GROUPS.map((g) => {
    const b = groupBuckets.get(g.slug) ?? {
      totalQuestions: 0,
      uniqueAttempted: 0,
      solvedCount: 0,
      attempts: 0,
      correct: 0,
    };
    return {
      groupKey: g.slug,
      groupTitle: g.name,
      totalQuestions: b.totalQuestions,
      uniqueAttempted: b.uniqueAttempted,
      solvedCount: b.solvedCount,
      attempts: b.attempts,
      correct: b.correct,
      accuracyPercent: b.attempts === 0 ? 0 : Math.round((b.correct / b.attempts) * 100),
    };
  });

  const byPattern: RecognitionPatternPerformance[] = Array.from(patternBuckets.values())
    .map((p) => ({
      ...p,
      accuracyPercent: p.attempts === 0 ? 0 : Math.round((p.correct / p.attempts) * 100),
    }))
    .sort((a, b) => b.attempts - a.attempts || a.patternName.localeCompare(b.patternName));

  return {
    totalQuestions,
    uniqueAttempted,
    unattemptedCount,
    latestCorrectCount,
    latestIncorrectCount,
    solvedCount,
    totalAttempts,
    correctAttempts,
    overallAccuracyPercent,
    uniqueCorrectPercent,
    byDifficulty,
    byMainArea,
    byPattern,
  };
}
