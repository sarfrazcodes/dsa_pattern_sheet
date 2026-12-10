import type {
  Difficulty,
  PatternRecognitionOption,
  PatternRecognitionQuestion,
  RecognitionAttempt,
  Topic,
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
  attempts: number;
  correct: number;
  accuracyPercent: number;
}

export interface RecognitionGroupPerformance {
  groupKey: string;
  groupTitle: string;
  totalQuestions: number;
  attempts: number;
  correct: number;
  accuracyPercent: number;
}

/**
 * Computes per-difficulty and per-main-area accuracy stats across recorded recognition attempts.
 */
export function calculateDetailedRecognitionBreakdown(
  attempts: RecognitionAttempt[],
  challenges: PatternRecognitionQuestion[],
  topics: Topic[]
): {
  byDifficulty: RecognitionDifficultyBreakdown[];
  byMainArea: RecognitionGroupPerformance[];
} {
  const challengeById = new Map(challenges.map((c) => [c.id, c]));
  const challengeByQId = new Map(
    challenges.filter((c) => Boolean(c.questionId)).map((c) => [c.questionId as string, c])
  );
  const challengeByTpId = new Map(challenges.map((c) => [c.topicPatternId, c]));
  const topicById = new Map(topics.map((t) => [t.id, t]));

  const diffBuckets: Record<Difficulty, { attempts: number; correct: number }> = {
    beginner: { attempts: 0, correct: 0 },
    easy: { attempts: 0, correct: 0 },
    medium: { attempts: 0, correct: 0 },
    hard: { attempts: 0, correct: 0 },
  };
  const groupBuckets = new Map<string, { attempts: number; correct: number }>();

  for (const attempt of attempts) {
    const matched =
      challengeById.get(attempt.questionId) ??
      challengeByQId.get(attempt.questionId) ??
      challengeByTpId.get(attempt.expectedTopicPatternId);
    const diff: Difficulty = matched?.difficulty ?? "medium";
    diffBuckets[diff].attempts += 1;
    if (attempt.isCorrect) diffBuckets[diff].correct += 1;

    const topicSlug =
      matched?.topicSlug ??
      topicById.get(attempt.guessedTopicId)?.slug ??
      "arrays";
    const grpKey = getMainGroupSlugForTopicSlug(topicSlug);
    const gEntry = groupBuckets.get(grpKey) ?? { attempts: 0, correct: 0 };
    gEntry.attempts += 1;
    if (attempt.isCorrect) gEntry.correct += 1;
    groupBuckets.set(grpKey, gEntry);
  }

  const questionCountByGroup = new Map<string, number>();
  for (const c of challenges) {
    const grp = getMainGroupSlugForTopicSlug(c.topicSlug);
    questionCountByGroup.set(grp, (questionCountByGroup.get(grp) ?? 0) + 1);
  }

  const byDifficulty: RecognitionDifficultyBreakdown[] = (["easy", "medium", "hard"] as const).map(
    (d) => {
      const b = diffBuckets[d];
      return {
        difficulty: d,
        attempts: b.attempts,
        correct: b.correct,
        accuracyPercent: b.attempts === 0 ? 0 : Math.round((b.correct / b.attempts) * 100),
      };
    }
  );

  const byMainArea: RecognitionGroupPerformance[] = NINE_MAIN_CURRICULUM_GROUPS.map((g) => {
    const b = groupBuckets.get(g.slug) ?? { attempts: 0, correct: 0 };
    return {
      groupKey: g.slug,
      groupTitle: g.name,
      totalQuestions: questionCountByGroup.get(g.slug) ?? 0,
      attempts: b.attempts,
      correct: b.correct,
      accuracyPercent: b.attempts === 0 ? 0 : Math.round((b.correct / b.attempts) * 100),
    };
  });

  return { byDifficulty, byMainArea };
}
