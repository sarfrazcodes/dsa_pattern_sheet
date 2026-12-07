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
import { STRING_PATTERN_GUIDES } from "../src/lib/curriculum/stringPatternGuides";

interface StringsSeedJson {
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

describe("Batch 05: Strings Curriculum & Seed Integrity", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed/strings_seed.json");
  const sqlPath = path.resolve(process.cwd(), "supabase/seed/strings_seed.sql");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as StringsSeedJson;
  const sql = fs.readFileSync(sqlPath, "utf8");

  it("contains 4 ordered String patterns with 40 LeetCode + 20 Codeforces associations", () => {
    expect(seed.patterns).toHaveLength(4);
    expect(seed.patterns.map((p) => [p.displayOrder, p.topicPatternSlug])).toEqual([
      [1, "string-fundamentals-frequency-anagrams"],
      [2, "string-two-pointers-palindromes-subsequences"],
      [3, "string-sliding-window"],
      [4, "string-matching-kmp-z-rolling-hash"],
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

    expect(lcTotal).toBe(40);
    expect(cfTotal).toBe(20);
    expect(distinctKeys.size).toBe(60);
  });

  it("reuses two-pointers, sliding-window, and existing Arrays/Stacks questions without duplication", () => {
    expect(sql).toContain("two-pointers");
    expect(sql).toContain("sliding-window");
    expect(sql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");

    const reusedIds = ["242", "49", "451", "3", "424", "438", "567", "76", "844"];
    const allQs = seed.patterns.flatMap((p) => p.questions);
    for (const id of reusedIds) {
      const match = allQs.find((q) => q.platform === "leetcode" && q.platformProblemId === id);
      expect(match).toBeDefined();
      expect(match?.isPrimary).toBe(false);
    }

    // Verified Codeforces API rating for 1200E is 2000
    const cf1200E = allQs.find((q) => q.platformProblemId === "1200E");
    expect(cf1200E?.codeforcesRating).toBe(2000);
    expect(cf1200E?.difficulty).toBe("hard");
  });

  it("provides full extended guides and accurate distinct counting for Strings", () => {
    for (const p of seed.patterns) {
      const guide = STRING_PATTERN_GUIDES[p.topicPatternSlug];
      expect(guide).toBeDefined();
      expect(guide.variations.length).toBeGreaterThanOrEqual(4);
      expect(guide.practiceRoadmap.length).toBeGreaterThanOrEqual(2);
    }

    const topic: Topic = {
      id: "uuid-strings",
      slug: "strings",
      name: "Strings",
      category: "data_structure",
      summary: "",
      displayOrder: 5,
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
      "q-leetcode-3": {
        userId: "u1",
        questionId: "q-leetcode-3",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        updatedAt: "2026-12-01T00:00:00Z",
      },
    });
    expect(stats.total).toBe(60);
    expect(stats.solved).toBe(1);
    for (const tp of topicPatterns) {
      expect(calculateTopicPatternProgress(tp.id, assignments, questions, {}).total).toBe(15);
    }
  });
});
