import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NINE_MAIN_CURRICULUM_GROUPS } from "../src/domain/curriculumHierarchy";
import { calculateTopicPatternProgress, calculateTopicProgress } from "../src/domain/progress";
import type {
  Question,
  QuestionPatternAssignment,
  TopicPattern,
} from "../src/domain/types";
import { DP_PATTERN_GUIDES } from "../src/lib/curriculum/dpPatternGuides";
import {
  DP_FUNDAMENTAL_CONCEPTS,
  FIBONACCI_IMPLEMENTATIONS,
  FIVE_STEP_DP_METHOD,
} from "../src/lib/curriculum/dpFundamentals";

interface DpSeedJson {
  batch: string;
  topic: { slug: string; name: string; displayOrder: number };
  patterns: Array<{
    order: number;
    topicPatternSlug: string;
    patternSlug: string;
    patternName: string;
    reusedPattern: boolean;
    cppTemplate: string;
    recognitionClues: string[];
  }>;
  questions: Array<{
    patternSlug: string;
    order: number;
    platform: "leetcode" | "codeforces";
    id: string;
    title: string;
    difficulty: "easy" | "medium" | "hard";
    rating?: number;
    url: string;
    objective: string;
  }>;
}

describe("Batch 08: Dynamic Programming Curriculum & Seed Integrity", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed/dynamic_programming_seed.json");
  const sqlPath = path.resolve(process.cwd(), "supabase/seed/dynamic_programming_seed.sql");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as DpSeedJson;
  const sql = fs.readFileSync(sqlPath, "utf8");

  it("keeps Dynamic Programming as the 8th main learning area", () => {
    expect(NINE_MAIN_CURRICULUM_GROUPS[7]?.slug).toBe("dynamic-programming");
    expect(NINE_MAIN_CURRICULUM_GROUPS[7]?.displayOrder).toBe(8);
  });

  it("contains 9 ordered DP patterns (100..900) with 90 LC + 45 CF associations (132 unique)", () => {
    expect(seed.patterns).toHaveLength(9);
    expect(seed.patterns.map((p) => [p.order, p.topicPatternSlug])).toEqual([
      [100, "dp-1d-linear-state-transitions"],
      [200, "dp-grid-matrix"],
      [300, "dp-knapsack-subset-sum-coin-change"],
      [400, "dp-lis-increasing-subsequence"],
      [500, "dp-lcs-string-dp"],
      [600, "dp-interval-partition"],
      [700, "dp-tree-rerooting"],
      [800, "dp-bitmask"],
      [900, "dp-digit-dp"],
    ]);

    expect(seed.questions).toHaveLength(135);
    const lc = seed.questions.filter((q) => q.platform === "leetcode");
    const cf = seed.questions.filter((q) => q.platform === "codeforces");
    expect(lc).toHaveLength(90);
    expect(cf).toHaveLength(45);

    for (const p of seed.patterns) {
      const pQuestions = seed.questions.filter((q) => q.patternSlug === p.topicPatternSlug);
      expect(pQuestions.filter((q) => q.platform === "leetcode")).toHaveLength(10);
      expect(pQuestions.filter((q) => q.platform === "codeforces")).toHaveLength(5);
    }

    const uniqueKeys = new Set(seed.questions.map((q) => `${q.platform}:${q.id}`));
    expect(uniqueKeys.size).toBe(132);

    // Verified Codeforces API ratings
    const cfById = new Map(cf.map((q) => [q.id, q]));
    expect(cfById.get("698A")?.rating).toBe(1400);
    expect(cfById.get("429B")?.rating).toBe(1600);
    expect(cfById.get("1433F")?.rating).toBe(2100);
    expect(cfById.get("1353F")?.rating).toBe(2200);
    expect(cfById.get("1517D")?.rating).toBe(1800);
    expect(cfById.get("118D")?.rating).toBe(1700);
    expect(cfById.get("1036C")?.rating).toBe(1900);
    expect(cfById.get("628D")?.rating).toBe(2200);

    for (const q of seed.questions) {
      expect(q.url).toMatch(/^https:\/\/(leetcode\.com|codeforces\.com)\//);
    }
  });

  it("provides complete DP introduction and 9 pattern guides", () => {
    expect(DP_FUNDAMENTAL_CONCEPTS).toHaveLength(30);
    expect(FIVE_STEP_DP_METHOD).toHaveLength(5);
    expect(FIBONACCI_IMPLEMENTATIONS).toHaveLength(4);

    for (const p of seed.patterns) {
      const guide = DP_PATTERN_GUIDES[p.topicPatternSlug];
      expect(guide).toBeDefined();
      expect(guide.mentalModel.length).toBeGreaterThan(20);
      expect(guide.variations.length).toBeGreaterThanOrEqual(3);
      expect(guide.requiredStl.length).toBeGreaterThanOrEqual(2);
      expect(guide.practiceRoadmap.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("uses idempotent non-destructive SQL and deduplicates shared questions in progress totals", () => {
    expect(sql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");
    expect(sql).toContain("ON CONFLICT (question_id, topic_pattern_id) DO UPDATE");
    expect(sql).not.toMatch(/\b(INSERT INTO|UPDATE|DELETE FROM)\s+(public\.)?(user_question_progress|recognition_attempts|user_custom_questions|profiles|user_pattern_mastery)\b/i);

    const tps: TopicPattern[] = seed.patterns.map((p, idx) => ({
      id: `tp-dp-${idx}`,
      topicId: "t-dp",
      patternId: p.patternSlug,
      slug: p.topicPatternSlug,
      introduction: "",
      detailedExplanation: "",
      howItWorks: "",
      whenToUse: "",
      recognitionClues: p.recognitionClues,
      problemKeywords: [],
      visualDryRun: "",
      stepByStepAlgorithm: [],
      cppTemplate: p.cppTemplate,
      timeComplexity: "O(N)",
      spaceComplexity: "O(N)",
      commonMistakes: [],
      relatedPatternIds: [],
      targetLeetcodeCount: 10,
      targetCodeforcesCount: 5,
      displayOrder: p.order,
    }));
    const tpBySlug = new Map(tps.map((tp) => [tp.slug, tp.id]));

    const uniqueQuestionsMap = new Map<string, Question>();
    const assignments: QuestionPatternAssignment[] = [];
    for (const q of seed.questions) {
      const key = `${q.platform}:${q.id}`;
      if (!uniqueQuestionsMap.has(key)) {
        uniqueQuestionsMap.set(key, {
          id: key,
          title: q.title,
          platform: q.platform,
          platformProblemId: q.id,
          canonicalUrl: q.url,
          difficulty: q.difficulty,
          codeforcesRating: q.rating ?? null,
          learningObjective: q.objective,
          submissionFormat: q.platform === "leetcode" ? "function_based" : "full_program_io",
          companies: [],
          isPublished: true,
        });
      }
      assignments.push({
        questionId: key,
        topicPatternId: tpBySlug.get(q.patternSlug)!,
        isPrimary: false,
        progressionOrder: q.order,
      });
    }

    const questions = [...uniqueQuestionsMap.values()];
    const topicStats = calculateTopicProgress("t-dp", tps, assignments, questions, {});
    expect(topicStats.total).toBe(132);

    const pat1Stats = calculateTopicPatternProgress(
      tpBySlug.get("dp-1d-linear-state-transitions")!,
      assignments,
      questions,
      {}
    );
    expect(pat1Stats.total).toBe(15);
  });
});
