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
import { LINKED_LIST_PATTERN_GUIDES } from "../src/lib/curriculum/linkedListPatternGuides";

interface LinkedListsSeedJson {
  batch: string;
  topic: { slug: string; name: string; displayOrder: number };
  patterns: Array<{
    patternSlug: string;
    topicPatternSlug: string;
    name: string;
    shortDescription: string;
    displayOrder: number;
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

describe("Batch 04: Linked Lists Curriculum & Seed Integrity", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed/linked_lists_seed.json");
  const sqlPath = path.resolve(process.cwd(), "supabase/seed/linked_lists_seed.sql");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as LinkedListsSeedJson;
  const sql = fs.readFileSync(sqlPath, "utf8");

  it("contains 4 ordered Linked List patterns with 40 LeetCode + 6 Codeforces extensions (46 distinct)", () => {
    expect(seed.patterns).toHaveLength(4);
    expect(seed.patterns.map((p) => [p.displayOrder, p.topicPatternSlug])).toEqual([
      [1, "linked-list-fundamentals-traversal-dummy-nodes"],
      [2, "fast-slow-pointers-cycle-detection-linked-list"],
      [3, "linked-list-reversal-reordering"],
      [4, "linked-list-merge-doubly-circular-design"],
    ]);

    const distinctKeys = new Set<string>();
    let lcTotal = 0;
    let cfTotal = 0;
    const rank = { easy: 0, medium: 1, hard: 2 };

    for (const p of seed.patterns) {
      const lc = p.questions.filter((q) => q.platform === "leetcode");
      const cf = p.questions.filter((q) => q.platform === "codeforces");
      expect(lc).toHaveLength(10);
      lcTotal += lc.length;
      cfTotal += cf.length;

      for (let i = 1; i < p.questions.length; i++) {
        expect(rank[p.questions[i].difficulty]).toBeGreaterThanOrEqual(
          rank[p.questions[i - 1].difficulty]
        );
        expect(p.questions[i].progressionOrder).toBeGreaterThan(
          p.questions[i - 1].progressionOrder
        );
      }

      for (const q of p.questions) {
        distinctKeys.add(`${q.platform}:${q.platformProblemId}`);
        expect(q.canonicalUrl).toMatch(/^https:\/\//);
      }
    }

    expect(lcTotal).toBe(40);
    expect(cfTotal).toBe(6);
    expect(distinctKeys.size).toBe(46);
  });

  it("verifies Codeforces ratings and keeps Gym 102394L rating NULL", () => {
    const cfMap = Object.fromEntries(
      seed.patterns
        .flatMap((p) => p.questions)
        .filter((q) => q.platform === "codeforces")
        .map((q) => [q.platformProblemId, q.codeforcesRating])
    );

    expect(cfMap).toEqual({
      "843B": 2000,
      "847A": 1500,
      "1131F": 1700,
      "1482D": 1900,
      "1922D": 1900,
      "gym-102394L": null,
    });

    expect(sql).toContain("fast-and-slow-pointers");
    expect(sql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");
  });

  it("provides full extended guides and accurate distinct counting for Linked Lists", () => {
    for (const p of seed.patterns) {
      const guide = LINKED_LIST_PATTERN_GUIDES[p.topicPatternSlug];
      expect(guide).toBeDefined();
      expect(guide.variations.length).toBeGreaterThanOrEqual(4);
      expect(guide.practiceRoadmap.length).toBeGreaterThanOrEqual(2);
    }

    const topic: Topic = {
      id: "uuid-ll",
      slug: "linked-lists",
      name: "Linked Lists",
      category: "data_structure",
      summary: "",
      displayOrder: 4,
    };
    const patterns: Pattern[] = seed.patterns.map((p, idx) => ({
      id: `p-${idx}`,
      slug: p.patternSlug,
      name: p.name,
      shortDescription: p.shortDescription,
    }));
    const topicPatterns: TopicPattern[] = seed.patterns.map((p, idx) => ({
      id: `tp-${idx}`,
      topicId: topic.id,
      patternId: `p-${idx}`,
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
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      commonMistakes: [],
      relatedPatternIds: [],
      targetLeetcodeCount: 10,
      targetCodeforcesCount: 0,
      displayOrder: p.displayOrder,
    }));

    const questions: Question[] = [];
    const assignments: QuestionPatternAssignment[] = [];
    seed.patterns.forEach((p, idx) => {
      for (const q of p.questions) {
        const qId = `q-${q.platform}-${q.platformProblemId}`;
        questions.push({
          id: qId,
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
        assignments.push({
          questionId: qId,
          topicPatternId: `tp-${idx}`,
          isPrimary: q.isPrimary,
          progressionOrder: q.progressionOrder,
        });
      }
    });

    const stats = calculateTopicProgress(topic.id, topicPatterns, assignments, questions, {
      "q-leetcode-206": {
        userId: "u1",
        questionId: "q-leetcode-206",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        updatedAt: "2026-12-01T00:00:00Z",
      },
    });
    expect(stats.total).toBe(46);
    expect(stats.solved).toBe(1);
    expect(calculateTopicPatternProgress("tp-2", assignments, questions, {}).total).toBe(10);
  });
});
