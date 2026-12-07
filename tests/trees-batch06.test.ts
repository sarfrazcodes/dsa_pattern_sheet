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
import { TREE_PATTERN_GUIDES } from "../src/lib/curriculum/treePatternGuides";

interface TreesSeedJson {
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

describe("Batch 06: Trees Curriculum & Seed Integrity", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed/trees_seed.json");
  const sqlPath = path.resolve(process.cwd(), "supabase/seed/trees_seed.sql");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as TreesSeedJson;
  const sql = fs.readFileSync(sqlPath, "utf8");

  it("contains 5 ordered Tree patterns with 50 LeetCode + 25 Codeforces (75 distinct)", () => {
    expect(seed.patterns).toHaveLength(5);
    expect(seed.patterns.map((p) => [p.displayOrder, p.topicPatternSlug])).toEqual([
      [1, "tree-dfs-traversals-subtree-processing"],
      [2, "tree-bfs-level-order-traversal"],
      [3, "tree-recursion-diameter-path-dp"],
      [4, "tree-lca-binary-lifting"],
      [5, "binary-search-tree-operations-validation"],
    ]);

    const rank = { easy: 0, medium: 1, hard: 2 };
    const distinctKeys = new Set<string>();
    let lcTotal = 0;
    let cfTotal = 0;

    for (const p of seed.patterns) {
      const lc = p.questions.filter((q) => q.platform === "leetcode");
      const cf = p.questions.filter((q) => q.platform === "codeforces");
      expect(lc).toHaveLength(10);
      expect(cf).toHaveLength(5);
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

    expect(lcTotal).toBe(50);
    expect(cfTotal).toBe(25);
    expect(distinctKeys.size).toBe(75);
    expect(distinctKeys.has("leetcode:1137")).toBe(false);
  });

  it("reuses depth-first-search, breadth-first-search, and Queues BFS questions with verified CF ratings", () => {
    expect(sql).toContain("depth-first-search");
    expect(sql).toContain("breadth-first-search");
    expect(sql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");

    const reusedIds = ["111", "637", "102", "103", "199"];
    const allQs = seed.patterns.flatMap((p) => p.questions);
    for (const id of reusedIds) {
      const match = allQs.find((q) => q.platform === "leetcode" && q.platformProblemId === id);
      expect(match).toBeDefined();
      expect(match?.isPrimary).toBe(false);
    }

    const cfRatings = Object.fromEntries(
      allQs.filter((q) => q.platform === "codeforces").map((q) => [q.platformProblemId, q.codeforcesRating])
    );
    expect(cfRatings["797D"]).toBe(2100);
    expect(cfRatings["1006E"]).toBe(1600);
    expect(cfRatings["1304E"]).toBe(2000);
    expect(cfRatings["519E"]).toBe(2100);
    expect(cfRatings["gym-102916M"]).toBeNull();
  });

  it("provides full extended guides and accurate distinct counting for Trees", () => {
    for (const p of seed.patterns) {
      const guide = TREE_PATTERN_GUIDES[p.topicPatternSlug];
      expect(guide).toBeDefined();
      expect(guide.variations.length).toBeGreaterThanOrEqual(4);
      expect(guide.practiceRoadmap.length).toBeGreaterThanOrEqual(2);
    }

    const topic: Topic = {
      id: "uuid-trees",
      slug: "trees",
      name: "Trees",
      category: "data_structure",
      summary: "",
      displayOrder: 6,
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
      spaceComplexity: "O(h)",
      commonMistakes: [],
      relatedPatternIds: [],
      targetLeetcodeCount: 10,
      targetCodeforcesCount: 5,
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
      "q-leetcode-104": {
        userId: "u1",
        questionId: "q-leetcode-104",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        updatedAt: "2026-12-01T00:00:00Z",
      },
    });
    expect(stats.total).toBe(75);
    expect(stats.solved).toBe(1);
    for (const tp of topicPatterns) {
      expect(calculateTopicPatternProgress(tp.id, assignments, questions, {}).total).toBe(15);
    }
  });
});

