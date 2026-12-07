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
import { GRAPH_PATTERN_GUIDES } from "../src/lib/curriculum/graphPatternGuides";
import {
  GRAPH_FUNDAMENTAL_CONCEPTS,
  GRAPH_REPRESENTATIONS,
  SHORTEST_PATH_COMPARISON,
} from "../src/lib/curriculum/graphFundamentals";

interface GraphsSeedJson {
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

describe("Batch 07: Graphs Curriculum & Seed Integrity", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed/graphs_seed.json");
  const sqlPath = path.resolve(process.cwd(), "supabase/seed/graphs_seed.sql");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as GraphsSeedJson;
  const sql = fs.readFileSync(sqlPath, "utf8");

  it("keeps Graphs as the 7th main learning area", () => {
    expect(NINE_MAIN_CURRICULUM_GROUPS[6]?.slug).toBe("graphs");
    expect(NINE_MAIN_CURRICULUM_GROUPS[6]?.displayOrder).toBe(7);
  });

  it("contains 6 ordered Graph patterns (100..600) with 60 LC + 30 CF associations (88 unique)", () => {
    expect(seed.patterns).toHaveLength(6);
    expect(seed.patterns.map((p) => [p.order, p.topicPatternSlug])).toEqual([
      [100, "graph-dfs-connected-components"],
      [200, "graph-bfs-multisource-shortest-path"],
      [300, "graph-cycle-detection-bipartite"],
      [400, "graph-topological-sorting-dag"],
      [500, "graph-weighted-shortest-paths"],
      [600, "graph-dsu-union-find-mst"],
    ]);

    expect(seed.questions).toHaveLength(90);
    const lc = seed.questions.filter((q) => q.platform === "leetcode");
    const cf = seed.questions.filter((q) => q.platform === "codeforces");
    expect(lc).toHaveLength(60);
    expect(cf).toHaveLength(30);

    for (const p of seed.patterns) {
      const pQuestions = seed.questions.filter((q) => q.patternSlug === p.topicPatternSlug);
      expect(pQuestions.filter((q) => q.platform === "leetcode")).toHaveLength(10);
      expect(pQuestions.filter((q) => q.platform === "codeforces")).toHaveLength(5);
    }

    const uniqueKeys = new Set(seed.questions.map((q) => `${q.platform}:${q.id}`));
    expect(uniqueKeys.size).toBe(88);

    // Verified Codeforces API ratings
    const cfById = new Map(cf.map((q) => [q.id, q]));
    expect(cfById.get("1385E")?.rating).toBe(2000);
    expect(cfById.get("1572A")?.rating).toBe(1800);
    expect(cfById.get("1131D")?.rating).toBe(2000);
    expect(cfById.get("545E")?.rating).toBe(2000);

    for (const q of seed.questions) {
      expect(q.url).toMatch(/^https:\/\/(leetcode\.com|codeforces\.com)\//);
    }
  });

  it("provides complete 22-section guides and 25 Graph Fundamentals", () => {
    expect(GRAPH_FUNDAMENTAL_CONCEPTS).toHaveLength(25);
    expect(GRAPH_REPRESENTATIONS).toHaveLength(3);
    expect(SHORTEST_PATH_COMPARISON).toHaveLength(6);

    for (const p of seed.patterns) {
      const guide = GRAPH_PATTERN_GUIDES[p.topicPatternSlug];
      expect(guide).toBeDefined();
      expect(guide.mentalModel.length).toBeGreaterThan(20);
      expect(guide.variations.length).toBeGreaterThanOrEqual(4);
      expect(guide.requiredStl.length).toBeGreaterThanOrEqual(3);
      expect(guide.practiceRoadmap.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("uses idempotent non-destructive SQL and deduplicates shared questions in progress totals", () => {
    expect(sql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");
    expect(sql).toContain("ON CONFLICT (question_id, topic_pattern_id) DO UPDATE");
    expect(sql).not.toMatch(/\b(INSERT INTO|UPDATE|DELETE FROM)\s+(public\.)?(user_question_progress|recognition_attempts|user_custom_questions|profiles|user_pattern_mastery)\b/i);

    const tps: TopicPattern[] = seed.patterns.map((p, idx) => ({
      id: `tp-${idx}`,
      topicId: "t-graphs",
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
      timeComplexity: "O(V+E)",
      spaceComplexity: "O(V)",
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
    const topicStats = calculateTopicProgress("t-graphs", tps, assignments, questions, {});
    expect(topicStats.total).toBe(88);

    const pat1Stats = calculateTopicPatternProgress(tpBySlug.get("graph-dfs-connected-components")!, assignments, questions, {});
    expect(pat1Stats.total).toBe(15);
  });
});
