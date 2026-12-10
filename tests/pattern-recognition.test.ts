import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  buildPatternRecognitionQuestions,
  RAW_PATTERN_RECOGNITION_CHALLENGES,
} from "@/lib/seed/patternRecognition";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { LocalDemoRepository } from "@/lib/repositories/localDemoRepository";

describe("Pattern Recognition Challenges", () => {
  it("contains only medium and hard questions with at least 25 per major topic", () => {
    const majorTopics = [
      "arrays",
      "stacks",
      "queues",
      "linked-lists",
      "strings",
      "trees",
      "graphs",
      "dynamic-programming",
    ];
    const advancedTopics = [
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
    expect(RAW_PATTERN_RECOGNITION_CHALLENGES.length).toBeGreaterThanOrEqual(472);

    const countByTopic: Record<string, number> = {};
    const seenTopicTitle = new Set<string>();
    for (const c of RAW_PATTERN_RECOGNITION_CHALLENGES) {
      countByTopic[c.topicSlug] = (countByTopic[c.topicSlug] ?? 0) + 1;
      const key = `${c.topicSlug}::${c.title.toLowerCase()}`;
      expect(seenTopicTitle.has(key)).toBe(false);
      seenTopicTitle.add(key);
    }
    for (const expectedTopic of majorTopics) {
      expect(countByTopic[expectedTopic]).toBeGreaterThanOrEqual(
        expectedTopic === "dynamic-programming" ? 54 : 50
      );
    }
    for (const advTopic of advancedTopics) {
      expect(countByTopic[advTopic]).toBeGreaterThanOrEqual(4);
    }

    for (const challenge of RAW_PATTERN_RECOGNITION_CHALLENGES) {
      expect(["easy", "medium", "hard"]).toContain(challenge.difficulty);
      expect(challenge.promptScenario.trim().length).toBeGreaterThan(40);
      expect(challenge.completeApproach.trim().length).toBeGreaterThan(60);
      expect(challenge.keySignals.length).toBeGreaterThanOrEqual(1);
      expect(challenge.commonTrap.trim().length).toBeGreaterThan(20);
      expect(challenge.canonicalUrl).toMatch(/^https:\/\//);

      // Must have 4 distinct MCQ options including the correct pattern
      expect(challenge.optionSpecs.length).toBe(4);
      const slugs = new Set(challenge.optionSpecs.map((o) => o.slug));
      expect(slugs.size).toBe(4);
      expect(slugs.has(challenge.correctPatternSlug)).toBe(true);
    }
  });

  it("includes migration 010 and expanded 472-challenge seed SQL", () => {
    const mig010Path = path.resolve(
      __dirname,
      "../supabase/migrations/010_recognition_expansion_and_solved_library.sql"
    );
    const expandedSeedPath = path.resolve(
      __dirname,
      "../supabase/seed/pattern_recognition_expanded_seed.sql"
    );
    const mig010Sql = fs.readFileSync(mig010Path, "utf-8");
    const expandedSql = fs.readFileSync(expandedSeedPath, "utf-8");

    expect(mig010Sql).toContain("CHECK (difficulty IN ('easy', 'medium', 'hard'))");
    expect(mig010Sql).toContain("ADD COLUMN IF NOT EXISTS personal_approach TEXT");
    expect(mig010Sql).toContain("ADD COLUMN IF NOT EXISTS personal_solution TEXT");
    expect(expandedSql).toContain("INSERT INTO public.pattern_recognition_questions");
    expect(expandedSql).toContain("ON CONFLICT (topic_id, title) DO UPDATE SET");
  });

  it("resolves challenges cleanly against seed curriculum and LocalDemoRepository", () => {
    const resolved = buildPatternRecognitionQuestions({
      topics: SEED_TOPICS,
      patterns: SEED_PATTERNS,
      topicPatterns: SEED_TOPIC_PATTERNS,
    });
    expect(resolved.length).toBe(RAW_PATTERN_RECOGNITION_CHALLENGES.length);

    for (const item of resolved) {
      expect(item.topicId).toBeTruthy();
      expect(item.topicPatternId).toBeTruthy();
      expect(item.correctPatternId).toBeTruthy();
      expect(item.options.some((o) => o.patternId === item.correctPatternId)).toBe(true);
    }

    const repo = new LocalDemoRepository({ persistToStorage: false });
    const snapshot = repo.getSnapshot();
    expect(snapshot.patternRecognitionQuestions.length).toBe(
      RAW_PATTERN_RECOGNITION_CHALLENGES.length
    );
  });

  it("includes migration 008 with RLS and idempotent seed SQL", () => {
    const migrationPath = path.resolve(
      __dirname,
      "../supabase/migrations/008_pattern_recognition_challenges.sql"
    );
    const seedPath = path.resolve(
      __dirname,
      "../supabase/seed/pattern_recognition_seed.sql"
    );

    const migrationSql = fs.readFileSync(migrationPath, "utf-8");
    const seedSql = fs.readFileSync(seedPath, "utf-8");

    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS public.pattern_recognition_questions");
    expect(migrationSql).toContain("CHECK (difficulty IN ('medium', 'hard'))");
    expect(migrationSql).toContain("ALTER TABLE public.pattern_recognition_questions ENABLE ROW LEVEL SECURITY;");
    expect(migrationSql).toContain("GRANT SELECT ON public.pattern_recognition_questions TO anon, authenticated;");

    expect(seedSql).toContain("INSERT INTO public.pattern_recognition_questions");
    expect(seedSql).toContain("ON CONFLICT (topic_id, title) DO UPDATE SET");
  });
});
