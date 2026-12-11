import { describe, expect, it } from "vitest";
import { computeCurriculumCounts } from "@/domain/curriculumStats";
import { SEED_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { SEED_QUESTIONS } from "@/lib/seed/questions";

describe("computeCurriculumCounts", () => {
  it("computes core areas, topics, patterns, and published problems from curriculum data", () => {
    const counts = computeCurriculumCounts({
      topics: SEED_TOPICS,
      patterns: SEED_PATTERNS,
      questions: SEED_QUESTIONS,
    });

    expect(counts.coreAreaCount).toBe(9);
    expect(counts.topicCount).toBe(SEED_TOPICS.length);
    expect(counts.patternCount).toBe(SEED_PATTERNS.length);
    expect(counts.problemCount).toBe(SEED_QUESTIONS.filter((q) => q.isPublished).length);
  });
});
