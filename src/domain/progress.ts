import type {
  Pattern,
  Question,
  QuestionPatternAssignment,
  RecognitionAttempt,
  RecognitionStats,
  ProgressStats,
  Topic,
  TopicPattern,
  UserQuestionProgress,
} from "./types";

function computeStatsFromIds(
  distinctQuestionIds: Set<string>,
  progressByQuestionId: Record<string, UserQuestionProgress>
): ProgressStats {
  const total = distinctQuestionIds.size;
  let solved = 0;
  let attempted = 0;
  let needsRevision = 0;

  for (const qId of distinctQuestionIds) {
    const status = progressByQuestionId[qId]?.status ?? "not_started";
    if (status === "solved") solved++;
    else if (status === "attempted") attempted++;
    else if (status === "needs_revision") needsRevision++;
  }

  const notStarted = Math.max(0, total - solved - attempted - needsRevision);
  const completionPercent = total === 0 ? 0 : Math.round((solved / total) * 100);

  return {
    total,
    solved,
    attempted,
    needsRevision,
    notStarted,
    completionPercent,
  };
}

/**
 * Computes overall progress across all distinct published questions.
 */
export function calculateGlobalProgress(
  questions: Question[],
  progressByQuestionId: Record<string, UserQuestionProgress>
): ProgressStats {
  const ids = new Set(questions.filter((q) => q.isPublished).map((q) => q.id));
  return computeStatsFromIds(ids, progressByQuestionId);
}

/**
 * Computes progress for a single TopicPattern using distinct assigned questions.
 */
export function calculateTopicPatternProgress(
  topicPatternId: string,
  assignments: QuestionPatternAssignment[],
  questions: Question[],
  progressByQuestionId: Record<string, UserQuestionProgress>
): ProgressStats {
  const publishedIds = new Set(questions.filter((q) => q.isPublished).map((q) => q.id));
  const ids = new Set(
    assignments
      .filter((a) => a.topicPatternId === topicPatternId && publishedIds.has(a.questionId))
      .map((a) => a.questionId)
  );
  return computeStatsFromIds(ids, progressByQuestionId);
}

/**
 * Computes progress for a Topic by taking the UNION of distinct questions across all its TopicPatterns.
 * Secondary pattern tags on the same topic never inflate the topic's total question count.
 */
export function calculateTopicProgress(
  topicId: string,
  topicPatterns: TopicPattern[],
  assignments: QuestionPatternAssignment[],
  questions: Question[],
  progressByQuestionId: Record<string, UserQuestionProgress>
): ProgressStats {
  const publishedIds = new Set(questions.filter((q) => q.isPublished).map((q) => q.id));
  const tpIds = new Set(
    topicPatterns.filter((tp) => tp.topicId === topicId).map((tp) => tp.id)
  );
  const distinctQuestionIds = new Set(
    assignments
      .filter((a) => tpIds.has(a.topicPatternId) && publishedIds.has(a.questionId))
      .map((a) => a.questionId)
  );
  return computeStatsFromIds(distinctQuestionIds, progressByQuestionId);
}

/**
 * Computes Pattern Recognition Practice accuracy & weak patterns separately from coding completion.
 */
export function calculateRecognitionStats(
  attempts: RecognitionAttempt[],
  topicPatterns: TopicPattern[],
  topics: Topic[],
  patterns: Pattern[],
  progressByChallengeId: Record<string, import("./types").UserRecognitionProgress> = {}
): RecognitionStats {
  const totalAttempts = attempts.length;
  const correctAttempts = attempts.filter((a) => a.isCorrect).length;
  const accuracyPercent =
    totalAttempts === 0 ? 0 : Math.round((correctAttempts / totalAttempts) * 100);

  const latestByChallenge = new Map<string, boolean>();
  for (const a of [...attempts].sort(
    (x, y) => new Date(x.attemptedAt).getTime() - new Date(y.attemptedAt).getTime()
  )) {
    const key = a.challengeId || `${a.questionId}::${a.expectedTopicPatternId}`;
    latestByChallenge.set(key, a.isCorrect);
  }
  for (const [cid, prog] of Object.entries(progressByChallengeId)) {
    if (prog.attemptCount > 0 && prog.latestIsCorrect !== null && !latestByChallenge.has(cid)) {
      latestByChallenge.set(cid, prog.latestIsCorrect);
    }
  }

  let latestCorrectCount = 0;
  let latestIncorrectCount = 0;
  for (const ok of latestByChallenge.values()) {
    if (ok) latestCorrectCount += 1;
    else latestIncorrectCount += 1;
  }
  const uniqueAttempted = latestByChallenge.size;
  const solvedCount = Object.values(progressByChallengeId).filter((p) => p.isSolved).length;

  const byTp = new Map<string, { attempts: number; mistakes: number }>();
  for (const attempt of attempts) {
    const entry = byTp.get(attempt.expectedTopicPatternId) ?? { attempts: 0, mistakes: 0 };
    entry.attempts += 1;
    if (!attempt.isCorrect) entry.mistakes += 1;
    byTp.set(attempt.expectedTopicPatternId, entry);
  }

  const tpMap = new Map(topicPatterns.map((tp) => [tp.id, tp]));
  const topicMap = new Map(topics.map((t) => [t.id, t]));
  const patternMap = new Map(patterns.map((p) => [p.id, p]));

  const weakPatterns = Array.from(byTp.entries())
    .filter(([, counts]) => counts.mistakes > 0)
    .map(([topicPatternId, counts]) => {
      const tp = tpMap.get(topicPatternId);
      const topic = tp ? topicMap.get(tp.topicId) : undefined;
      const pattern = tp ? patternMap.get(tp.patternId) : undefined;
      return {
        topicPatternId,
        patternName: pattern?.name ?? "Unknown Pattern",
        topicName: topic?.name ?? "Unknown Topic",
        attempts: counts.attempts,
        mistakes: counts.mistakes,
      };
    })
    .sort((a, b) => b.mistakes - a.mistakes || b.attempts - a.attempts);

  return {
    totalAttempts,
    correctAttempts,
    accuracyPercent,
    uniqueAttempted,
    solvedCount,
    latestCorrectCount,
    latestIncorrectCount,
    weakPatterns,
  };
}

/**
 * Validates duplicate question entries by (platform, platformProblemId).
 */
export function hasDuplicateQuestion(
  existingQuestions: Question[],
  platform: string,
  platformProblemId: string
): boolean {
  const normalizedId = platformProblemId.trim().toLowerCase();
  return existingQuestions.some(
    (q) => q.platform === platform && q.platformProblemId.trim().toLowerCase() === normalizedId
  );
}
