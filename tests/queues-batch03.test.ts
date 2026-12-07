import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { calculateTopicPatternProgress, calculateTopicProgress } from "../src/domain/progress";
import type {
  Pattern,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
} from "../src/domain/types";
import { EXTENDED_PATTERN_GUIDES } from "../src/lib/curriculum/queuePatternGuides";

interface QueuesSeedJson {
  batch: string;
  topic: { slug: string; name: string; displayOrder: number };
  patterns: Array<{
    patternSlug: string;
    topicPatternSlug: string;
    name: string;
    shortDescription: string;
    displayOrder: number;
    targetLeetcodeCount: number;
    targetCodeforcesCount: number;
    questions: Array<{
      platform: "leetcode" | "codeforces";
      platformProblemId: string;
      title: string;
      canonicalUrl: string;
      difficulty: "easy" | "medium" | "hard";
      codeforcesRating: number | null;
      isPrimary: boolean;
      progressionOrder: number;
    }>;
  }>;
}

describe("Batch 03: Queues Curriculum & Seed Integrity", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed/queues_seed.json");
  const sqlPath = path.resolve(process.cwd(), "supabase/seed/queues_seed.sql");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as QueuesSeedJson;
  const sql = fs.readFileSync(sqlPath, "utf8");

  it("contains 3 ordered Queue patterns with 10 LC + 5 CF each and progressionOrder 100..1500", () => {
    expect(seed.patterns).toHaveLength(3);
    expect(seed.patterns.map((p) => [p.displayOrder, p.topicPatternSlug])).toEqual([
      [1, "queue-fundamentals-implementation-simulation"],
      [2, "bfs-level-order-traversal"],
      [3, "deque-monotonic-queue"],
    ]);

    const expectedOrders = Array.from({ length: 15 }, (_, i) => (i + 1) * 100);
    const rank = { easy: 0, medium: 1, hard: 2 };
    const distinctKeys = new Set<string>();
    let totalAssignments = 0;

    for (const p of seed.patterns) {
      const lc = p.questions.filter((q) => q.platform === "leetcode");
      const cf = p.questions.filter((q) => q.platform === "codeforces");
      expect(lc).toHaveLength(10);
      expect(cf).toHaveLength(5);
      expect(p.questions.map((q) => q.progressionOrder)).toEqual(expectedOrders);

      for (let i = 1; i < p.questions.length; i++) {
        expect(rank[p.questions[i].difficulty]).toBeGreaterThanOrEqual(
          rank[p.questions[i - 1].difficulty]
        );
      }

      for (const q of p.questions) {
        distinctKeys.add(`${q.platform}:${q.platformProblemId}`);
      }
      totalAssignments += p.questions.length;
    }

    expect(totalAssignments).toBe(45);
    expect(distinctKeys.size).toBe(44);
  });

  it("reuses breadth-first-search, LC 239, and LC 1670 without duplicate rows and preserves CF ratings", () => {
    expect(sql).toContain("breadth-first-search");
    expect(sql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");
    expect(sql).toContain("ON CONFLICT (topic_id, pattern_id) DO UPDATE");

    const allCf = seed.patterns.flatMap((p) =>
      p.questions.filter((q) => q.platform === "codeforces")
    );
    const cfRatings = Object.fromEntries(allCf.map((q) => [q.platformProblemId, q.codeforcesRating]));
    expect(cfRatings).toEqual({
      "266B": 800,
      "435A": 1000,
      "545D": 1300,
      "1899E": 1300,
      "767B": 2100,
      "520B": 1400,
      "601A": 1600,
      "1365D": 1700,
      "242C": 1800,
      "1105D": 1900,
      "1579E1": 1000,
      "2128B": 1100,
      "1941E": 1600,
      "1579E2": 1700,
      "1063B": 1800,
    });

    const p1670 = seed.patterns
      .flatMap((p) => p.questions)
      .filter((q) => q.platform === "leetcode" && q.platformProblemId === "1670");
    expect(p1670).toHaveLength(2);
    expect(p1670.filter((q) => q.isPrimary)).toHaveLength(1);
  });

  it("counts 44 distinct Queue questions at topic level and 15 per pattern with per-user isolation", () => {
    const queuesTopic: Topic = {
      id: "uuid-topic-queues",
      slug: "queues",
      name: "Queues",
      category: "data_structure",
      summary: "FIFO",
      displayOrder: 3,
    };

    const patterns: Pattern[] = seed.patterns.map((p, idx) => ({
      id: `uuid-pat-${idx + 1}`,
      slug: p.patternSlug,
      name: p.name,
      shortDescription: p.shortDescription,
    }));

    const topicPatterns: TopicPattern[] = seed.patterns.map((p, idx) => ({
      id: `uuid-tp-${idx + 1}`,
      topicId: queuesTopic.id,
      patternId: patterns[idx].id,
      slug: p.topicPatternSlug,
      introduction: "",
      detailedExplanation: "",
      howItWorks: "",
      whenToUse: "",
      recognitionClues: [],
      problemKeywords: [],
      visualDryRun: "",
      stepByStepAlgorithm: [],
      cppTemplate: "",
      timeComplexity: "O(N)",
      spaceComplexity: "O(N)",
      commonMistakes: [],
      relatedPatternIds: [],
      targetLeetcodeCount: 10,
      targetCodeforcesCount: 5,
      displayOrder: p.displayOrder,
    }));

    const qMap = new Map<string, Question>();
    const assignments: QuestionPatternAssignment[] = [];

    seed.patterns.forEach((p, idx) => {
      const tpId = topicPatterns[idx].id;
      for (const q of p.questions) {
        const key = `${q.platform}:${q.platformProblemId}`;
        if (!qMap.has(key)) {
          qMap.set(key, {
            id: `uuid-q-${key}`,
            title: q.title,
            platform: q.platform,
            platformProblemId: q.platformProblemId,
            canonicalUrl: q.canonicalUrl,
            difficulty: q.difficulty,
            codeforcesRating: q.codeforcesRating,
            learningObjective: "",
            submissionFormat: "function_based",
            companies: [],
            isPublished: true,
          });
        }
        assignments.push({
          questionId: `uuid-q-${key}`,
          topicPatternId: tpId,
          isPrimary: q.isPrimary,
          progressionOrder: q.progressionOrder,
        });
      }
    });

    const questions = Array.from(qMap.values());
    const userProgress = {
      "uuid-q-leetcode:1670": {
        userId: "u1",
        questionId: "uuid-q-leetcode:1670",
        status: "solved" as const,
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        updatedAt: "2026-12-01T00:00:00Z",
      },
    };

    const stats = calculateTopicProgress(
      queuesTopic.id,
      topicPatterns,
      assignments,
      questions,
      userProgress
    );
    expect(stats.total).toBe(44);
    expect(stats.solved).toBe(1);

    const otherUserStats = calculateTopicProgress(
      queuesTopic.id,
      topicPatterns,
      assignments,
      questions,
      {}
    );
    expect(otherUserStats.solved).toBe(0);

    for (const tp of topicPatterns) {
      expect(calculateTopicPatternProgress(tp.id, assignments, questions, userProgress).total).toBe(
        15
      );
    }
  });

  it("provides full extended pattern guides for all 3 Queue patterns", () => {
    for (const p of seed.patterns) {
      const guide = EXTENDED_PATTERN_GUIDES[p.topicPatternSlug];
      expect(guide).toBeDefined();
      expect(guide.variations.length).toBeGreaterThanOrEqual(4);
      expect(guide.requiredStl.length).toBeGreaterThanOrEqual(2);
      expect(guide.practiceRoadmap.length).toBeGreaterThanOrEqual(3);
    }
  });
});
