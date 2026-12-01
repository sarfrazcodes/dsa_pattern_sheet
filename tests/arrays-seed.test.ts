import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

const seedJsonPath = path.resolve(__dirname, "../supabase/seed/arrays_seed.json");
const seedSqlPath = path.resolve(__dirname, "../supabase/seed/arrays_seed.sql");

describe("Batch 01: Arrays Seed Package", () => {
  const seedJson = JSON.parse(fs.readFileSync(seedJsonPath, "utf-8")) as {
    patterns: Array<{ slug: string; name: string }>;
    questions: Array<{
      platform: string;
      platform_problem_id: string;
      canonical_url: string;
      difficulty: string;
      codeforces_rating: number | null;
      primary_pattern_slug: string;
      secondary_pattern_slugs: string[];
    }>;
  };
  const seedSql = fs.readFileSync(seedSqlPath, "utf-8");

  it("contains exactly 7 patterns and 105 unique questions (70 LC + 35 CF)", () => {
    expect(seedJson.patterns).toHaveLength(7);
    expect(seedJson.questions).toHaveLength(105);

    const lc = seedJson.questions.filter((q) => q.platform === "leetcode");
    const cf = seedJson.questions.filter((q) => q.platform === "codeforces");
    expect(lc).toHaveLength(70);
    expect(cf).toHaveLength(35);

    const uniqueKeys = new Set(
      seedJson.questions.map((q) => `${q.platform}:${q.platform_problem_id}`)
    );
    expect(uniqueKeys.size).toBe(105);

    for (const p of seedJson.patterns) {
      const pLc = lc.filter((q) => q.primary_pattern_slug === p.slug);
      const pCf = cf.filter((q) => q.primary_pattern_slug === p.slug);
      expect(pLc).toHaveLength(10);
      expect(pCf).toHaveLength(5);
    }
  });

  it("validates canonical URLs and verified Codeforces ratings", () => {
    for (const q of seedJson.questions) {
      if (q.platform === "leetcode") {
        expect(q.canonical_url).toMatch(/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/);
        expect(q.codeforces_rating).toBeNull();
      } else {
        expect(q.canonical_url).toMatch(
          /^https:\/\/codeforces\.com\/problemset\/problem\/\d+\/[A-Z]\d*$/
        );
        expect(typeof q.codeforces_rating).toBe("number");
      }
    }

    const p1155d = seedJson.questions.find((q) => q.platform_problem_id === "1155D");
    expect(p1155d?.codeforces_rating).toBe(1900);
    expect(p1155d?.difficulty).toBe("hard");
  });

  it("generates idempotent, non-destructive SQL that never modifies user tables", () => {
    expect(seedSql).toContain("BEGIN;");
    expect(seedSql).toContain("COMMIT;");
    expect(seedSql).not.toMatch(/\b(DROP|TRUNCATE|DELETE FROM)\b/i);
    expect(seedSql).not.toMatch(
      /\b(INSERT INTO|UPDATE|DELETE FROM)\s+(public\.)?(user_question_progress|recognition_attempts|user_custom_questions|profiles)\b/i
    );
    expect(seedSql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");
    expect(seedSql).toContain("ON CONFLICT (question_id, topic_pattern_id) DO NOTHING");
  });
});
