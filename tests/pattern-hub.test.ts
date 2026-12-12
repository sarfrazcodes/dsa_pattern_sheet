import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildPatternSubpageMetadata,
  generatePatternHubStaticParams,
  resolvePatternHubData,
} from "@/lib/curriculum/patternHub";
import { SEED_ASSIGNMENTS, SEED_QUESTIONS } from "@/lib/seed/questions";

describe("Multi-Page Pattern Learning Hub", () => {
  it("provides dedicated subpage route files for every pattern hub section", () => {
    const baseDir = path.resolve(
      __dirname,
      "../src/app/patterns/[topicSlug]/[patternSlug]"
    );
    const expectedRoutes = [
      "page.tsx",
      "practice/page.tsx",
      "learn/page.tsx",
      "templates/page.tsx",
      "visualizer/page.tsx",
      "dry-runs/page.tsx",
      "mistakes/page.tsx",
      "progress/page.tsx",
    ];
    for (const rel of expectedRoutes) {
      expect(fs.existsSync(path.join(baseDir, rel))).toBe(true);
    }
  });

  it("resolves pattern hub data with database-derived question and difficulty counts", async () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    try {
      const data = await resolvePatternHubData("arrays", "two-pointers");
      expect(data).not.toBeNull();
      expect(data?.pattern.name).toBe("Two Pointers");
      expect(data?.topic.slug).toBe("arrays");
      expect(data?.deepContent?.variations.length).toBeGreaterThanOrEqual(2);
      expect(data?.deepContent?.dryRuns.length).toBeGreaterThanOrEqual(2);

      const publishedIds = new Set(
        SEED_QUESTIONS.filter((q) => q.isPublished).map((q) => q.id)
      );
      const expectedCount = new Set(
        SEED_ASSIGNMENTS.filter(
          (a) => a.topicPatternId === data!.tp.id && publishedIds.has(a.questionId)
        ).map((a) => a.questionId)
      ).size;

      expect(data?.totalQuestions).toBe(expectedCount);
      expect(
        (data?.difficultyCounts.easy ?? 0) +
          (data?.difficultyCounts.medium ?? 0) +
          (data?.difficultyCounts.hard ?? 0)
      ).toBe(expectedCount);
    } finally {
      if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey !== undefined) process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevKey;
    }
  });

  it("generates static params and marks personal progress subpage noindex", async () => {
    const params = await generatePatternHubStaticParams();
    expect(params.some((p) => p.topicSlug === "arrays" && p.patternSlug === "two-pointers")).toBe(
      true
    );

    const practiceMeta = await buildPatternSubpageMetadata({
      topicSlug: "arrays",
      patternSlug: "two-pointers",
      sectionSlug: "practice",
      sectionLabel: "Practice Questions",
      descriptionBuilder: (d) => `Practise ${d.pattern.name}`,
      indexable: true,
    });
    expect(practiceMeta.alternates?.canonical).toBe("/patterns/arrays/two-pointers/practice");
    expect(practiceMeta.robots).toBeUndefined();

    const progressMeta = await buildPatternSubpageMetadata({
      topicSlug: "arrays",
      patternSlug: "two-pointers",
      sectionSlug: "progress",
      sectionLabel: "My Progress",
      descriptionBuilder: (d) => `Progress for ${d.pattern.name}`,
      indexable: false,
    });
    expect(progressMeta.alternates?.canonical).toBe("/patterns/arrays/two-pointers/progress");
    expect(progressMeta.robots).toEqual({ index: false, follow: true });
  });
});
