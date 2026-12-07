import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NINE_MAIN_CURRICULUM_GROUPS } from "../src/domain/curriculumHierarchy";
import {
  ALGO_ADVANCED_GUIDES,
  ALGO_ADVANCED_META,
} from "../src/lib/curriculum/algoAdvancedGuides";

interface Batch09Json {
  batch: string;
  group: { slug: string; name: string; displayOrder: number };
  subtopics: Array<{
    topicSlug: string;
    patternSlug: string;
    topicPatternSlug: string;
    patternName: string;
    reusedPattern: boolean;
    questions: Array<{
      platform: "leetcode" | "codeforces";
      id: string;
      title: string;
      difficulty: "medium" | "hard";
      rating?: number;
      url: string;
      objective: string;
    }>;
  }>;
}

const EXPECTED_17_SUBTOPICS = [
  "hash-tables-and-hashing",
  "binary-search-trees",
  "heaps-and-priority-queues",
  "tries",
  "disjoint-set-union",
  "segment-trees-and-fenwick-trees",
  "searching-and-binary-search",
  "sorting-algorithms",
  "recursion",
  "backtracking",
  "greedy-algorithms",
  "bit-manipulation",
  "mathematical-algorithms",
  "number-theory",
  "string-matching-algorithms",
  "computational-geometry",
  "advanced-range-query-algorithms",
];

describe("Batch 09: Algorithms & Advanced Data Structures", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed/algorithms_advanced_seed.json");
  const sqlPath = path.resolve(process.cwd(), "supabase/seed/algorithms_advanced_seed.sql");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as Batch09Json;
  const sql = fs.readFileSync(sqlPath, "utf8");

  it("keeps Group 09 as the 9th main learning area with all 17 existing subtopics", () => {
    expect(NINE_MAIN_CURRICULUM_GROUPS[8]?.slug).toBe("algorithms-advanced");
    expect(NINE_MAIN_CURRICULUM_GROUPS[8]?.displayOrder).toBe(9);
    expect(seed.subtopics.map((s) => s.topicSlug)).toEqual(EXPECTED_17_SUBTOPICS);
  });

  it("enforces >= 15 distinct Medium/Hard questions per subtopic (255+ placements, 0 Easy)", () => {
    let totalPlacements = 0;
    const globalUnique = new Set<string>();

    for (const sub of seed.subtopics) {
      expect(sub.questions.length).toBeGreaterThanOrEqual(15);
      const localUnique = new Set<string>();
      for (const q of sub.questions) {
        totalPlacements++;
        expect(["medium", "hard"]).toContain(q.difficulty);
        if (q.platform === "codeforces") {
          expect(q.rating).toBeGreaterThanOrEqual(1400);
        }
        expect(q.url).toMatch(/^https:\/\/(leetcode\.com|codeforces\.com)\//);
        const key = `${q.platform}:${q.id}`;
        expect(localUnique.has(key)).toBe(false);
        localUnique.add(key);
        globalUnique.add(key);
      }
    }

    expect(totalPlacements).toBeGreaterThanOrEqual(255);
    expect(globalUnique.size).toBe(251);
  });

  it("provides complete C++17 guides and meta for all 17 subtopics", () => {
    for (const sub of seed.subtopics) {
      const meta = ALGO_ADVANCED_META[sub.topicPatternSlug];
      const guide = ALGO_ADVANCED_GUIDES[sub.topicPatternSlug];
      expect(meta).toBeDefined();
      expect(guide).toBeDefined();
      expect(meta.cppTemplate.length).toBeGreaterThan(40);
      expect(guide.variations.length).toBeGreaterThanOrEqual(2);
      expect(guide.practiceRoadmap.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("uses idempotent non-destructive SQL preserving user progress", () => {
    expect(sql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");
    expect(sql).toContain("ON CONFLICT (question_id, topic_pattern_id) DO UPDATE");
    expect(sql).not.toMatch(/\b(INSERT INTO|UPDATE|DELETE FROM)\s+(public\.)?(user_question_progress|recognition_attempts|user_custom_questions|profiles|user_pattern_mastery)\b/i);
  });
});
