import { describe, expect, it } from "vitest";
import {
  calculateGlobalProgress,
  calculateRecognitionStats,
  calculateTopicPatternProgress,
  calculateTopicProgress,
  hasDuplicateQuestion,
} from "@/domain/progress";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { SEED_ASSIGNMENTS, SEED_QUESTIONS } from "@/lib/seed/questions";
import type { UserQuestionProgress } from "@/domain/types";

describe("Derived Progress Calculations", () => {
  it("does not double-count questions with secondary tags under the same topic", () => {
    // q-cf-279b ("Books") is assigned to BOTH tp-arrays-two-pointers and tp-arrays-sliding-window
    const arraysTpIds = new Set(
      SEED_TOPIC_PATTERNS.filter((tp) => tp.topicId === "t-arrays").map((tp) => tp.id)
    );
    const totalAssignmentsInArrays = SEED_ASSIGNMENTS.filter((a) =>
      arraysTpIds.has(a.topicPatternId)
    ).length;
    const distinctInArrays = new Set(
      SEED_ASSIGNMENTS.filter((a) => arraysTpIds.has(a.topicPatternId)).map((a) => a.questionId)
    ).size;

    expect(totalAssignmentsInArrays).toBeGreaterThan(distinctInArrays);

    const progress: Record<string, UserQuestionProgress> = {
      "q-cf-279b": {
        userId: "u1",
        questionId: "q-cf-279b",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        solvedAt: "2026-11-30T00:00:00Z",
        revisionDueAt: null,
        updatedAt: "2026-11-30T00:00:00Z",
      },
    };

    const topicStats = calculateTopicProgress(
      "t-arrays",
      SEED_TOPIC_PATTERNS,
      SEED_ASSIGNMENTS,
      SEED_QUESTIONS,
      progress
    );

    expect(topicStats.total).toBe(distinctInArrays);
    expect(topicStats.solved).toBe(1);

    // Meanwhile, both TopicPatterns under Arrays individually include q-cf-279b
    const tpTwoPtr = calculateTopicPatternProgress(
      "tp-arrays-two-pointers",
      SEED_ASSIGNMENTS,
      SEED_QUESTIONS,
      progress
    );
    const tpWindow = calculateTopicPatternProgress(
      "tp-arrays-sliding-window",
      SEED_ASSIGNMENTS,
      SEED_QUESTIONS,
      progress
    );
    expect(tpTwoPtr.solved).toBe(1);
    expect(tpWindow.solved).toBe(1);
  });

  it("isolates progress between two independent users", () => {
    const userAProgress: Record<string, UserQuestionProgress> = {
      "q-lc-167": {
        userId: "user-a",
        questionId: "q-lc-167",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        solvedAt: "2026-11-30T00:00:00Z",
        revisionDueAt: null,
        updatedAt: "2026-11-30T00:00:00Z",
      },
    };
    const userBProgress: Record<string, UserQuestionProgress> = {};

    const statsA = calculateGlobalProgress(SEED_QUESTIONS, userAProgress);
    const statsB = calculateGlobalProgress(SEED_QUESTIONS, userBProgress);

    expect(statsA.solved).toBe(1);
    expect(statsB.solved).toBe(0);
    expect(statsA.total).toBe(statsB.total);
  });

  it("tracks recognition accuracy separately from coding completion", () => {
    const stats = calculateRecognitionStats(
      [
        {
          id: "1",
          userId: "u1",
          questionId: "q-lc-167",
          expectedTopicPatternId: "tp-arrays-two-pointers",
          guessedTopicId: "t-arrays",
          guessedPatternId: "p-two-pointers",
          isCorrect: true,
          attemptedAt: "2026-11-30T00:00:00Z",
        },
        {
          id: "2",
          userId: "u1",
          questionId: "q-cf-455a",
          expectedTopicPatternId: "tp-dp-1d",
          guessedTopicId: "t-greedy",
          guessedPatternId: "p-two-pointers",
          isCorrect: false,
          attemptedAt: "2026-11-30T00:01:00Z",
        },
      ],
      SEED_TOPIC_PATTERNS,
      SEED_TOPICS,
      SEED_PATTERNS
    );

    expect(stats.totalAttempts).toBe(2);
    expect(stats.correctAttempts).toBe(1);
    expect(stats.accuracyPercent).toBe(50);
    expect(stats.weakPatterns).toHaveLength(1);
    expect(stats.weakPatterns[0].patternName).toBe("1D Dynamic Programming");
  });

  it("detects duplicate questions by platform and normalized problem ID", () => {
    expect(hasDuplicateQuestion(SEED_QUESTIONS, "leetcode", "167")).toBe(true);
    expect(hasDuplicateQuestion(SEED_QUESTIONS, "codeforces", "279b")).toBe(true);
    expect(hasDuplicateQuestion(SEED_QUESTIONS, "leetcode", "999999")).toBe(false);
  });
});
