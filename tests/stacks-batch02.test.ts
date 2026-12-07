import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildNineMainCurriculumGroups,
  NINE_MAIN_CURRICULUM_GROUPS,
} from "../src/domain/curriculumHierarchy";
import { calculateTopicPatternProgress, calculateTopicProgress } from "../src/domain/progress";
import type {
  Pattern,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
} from "../src/domain/types";
import { SEED_TOPICS } from "../src/lib/seed/curriculum";
import { SupabaseRepository } from "../src/lib/repositories/supabaseRepository";

interface StacksSeedJson {
  batch: string;
  topic: { slug: string; name: string; displayOrder: number };
  patterns: Array<{
    slug: string;
    name: string;
    shortDescription: string;
    displayOrder: number;
    targetLeetcodeCount: number;
    targetCodeforcesCount: number;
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

describe("Batch 02: Stacks Curriculum & Seed Integrity", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed/stacks_seed.json");
  const sqlPath = path.resolve(process.cwd(), "supabase/seed/stacks_seed.sql");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as StacksSeedJson;
  const sql = fs.readFileSync(sqlPath, "utf8");

  it("contains 3 ordered Stack patterns with 10 LC + 5 CF each (45 assignments, 44 distinct questions)", () => {
    expect(seed.patterns).toHaveLength(3);
    expect(seed.patterns.map((p) => [p.displayOrder, p.slug])).toEqual([
      [1, "stack-fundamentals-bracket-processing"],
      [2, "stack-simulation-expression-evaluation"],
      [3, "monotonic-stack"],
    ]);

    const distinctKeys = new Set<string>();
    let totalAssignments = 0;

    for (const pattern of seed.patterns) {
      const lc = pattern.questions.filter((q) => q.platform === "leetcode");
      const cf = pattern.questions.filter((q) => q.platform === "codeforces");
      expect(lc).toHaveLength(10);
      expect(cf).toHaveLength(5);
      totalAssignments += pattern.questions.length;

      const orders = pattern.questions.map((q) => q.progressionOrder);
      expect(orders).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));

      // Verify Easy -> Medium -> Hard ordering
      const rank = { easy: 0, medium: 1, hard: 2 };
      for (let i = 1; i < pattern.questions.length; i++) {
        expect(rank[pattern.questions[i].difficulty]).toBeGreaterThanOrEqual(
          rank[pattern.questions[i - 1].difficulty]
        );
      }

      for (const q of pattern.questions) {
        distinctKeys.add(`${q.platform}:${q.platformProblemId}`);
      }
    }

    expect(totalAssignments).toBe(45);
    expect(distinctKeys.size).toBe(44);
  });

  it("shares CF 5C with exactly one primary assignment and sets 1619E=1700 and group E=NULL", () => {
    const allQuestions = seed.patterns.flatMap((p) => p.questions);
    const fiveC = allQuestions.filter(
      (q) => q.platform === "codeforces" && q.platformProblemId === "5C"
    );
    expect(fiveC).toHaveLength(2);
    expect(fiveC.filter((q) => q.isPrimary)).toHaveLength(1);
    expect(fiveC[0].codeforcesRating).toBe(1900);

    const mex = allQuestions.find((q) => q.platformProblemId === "1619E");
    expect(mex?.codeforcesRating).toBe(1700);

    const groupE = allQuestions.find((q) => q.platformProblemId === "group-493739-E");
    expect(groupE?.codeforcesRating).toBeNull();
    expect(groupE?.difficulty).toBe("easy");
    expect(sql).toContain("group-493739-E");
    expect(sql).toContain("ON CONFLICT (platform, platform_problem_id) DO UPDATE");
  });

  it("counts distinct questions accurately at topic level (44) and pattern level (15) with per-user isolation", () => {
    const stacksTopic: Topic = {
      id: "uuid-topic-stacks",
      slug: "stacks",
      name: "Stacks",
      category: "data_structure",
      summary: "LIFO",
      displayOrder: 2,
    };

    const patterns: Pattern[] = seed.patterns.map((p, idx) => ({
      id: `uuid-pat-${idx + 1}`,
      slug: p.slug,
      name: p.name,
      shortDescription: p.shortDescription,
    }));

    const topicPatterns: TopicPattern[] = seed.patterns.map((p, idx) => ({
      id: `uuid-tp-${idx + 1}`,
      topicId: stacksTopic.id,
      patternId: `uuid-pat-${idx + 1}`,
      slug: p.slug,
      introduction: "",
      detailedExplanation: "",
      howItWorks: "",
      whenToUse: "",
      recognitionClues: [],
      problemKeywords: [],
      visualDryRun: "",
      stepByStepAlgorithm: [],
      cppTemplate: "",
      timeComplexity: "O(N)",
      spaceComplexity: "O(N)",
      commonMistakes: [],
      relatedPatternIds: [],
      targetLeetcodeCount: 10,
      targetCodeforcesCount: 5,
      displayOrder: p.displayOrder,
    }));

    const questionMap = new Map<string, Question>();
    const assignments: QuestionPatternAssignment[] = [];

    seed.patterns.forEach((p, idx) => {
      const tpId = `uuid-tp-${idx + 1}`;
      for (const q of p.questions) {
        const key = `${q.platform}:${q.platformProblemId}`;
        if (!questionMap.has(key)) {
          questionMap.set(key, {
            id: `uuid-q-${key}`,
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
        }
        assignments.push({
          questionId: `uuid-q-${key}`,
          topicPatternId: tpId,
          isPrimary: q.isPrimary,
          progressionOrder: q.progressionOrder,
        });
      }
    });

    const questions = Array.from(questionMap.values());

    // User A solved CF 5C; User B solved nothing
    const userAProgress = {
      "uuid-q-codeforces:5C": {
        userId: "user-a",
        questionId: "uuid-q-codeforces:5C",
        status: "solved" as const,
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        updatedAt: "2026-12-01T00:00:00Z",
      },
    };

    const topicStatsA = calculateTopicProgress(
      stacksTopic.id,
      topicPatterns,
      assignments,
      questions,
      userAProgress
    );
    const topicStatsB = calculateTopicProgress(
      stacksTopic.id,
      topicPatterns,
      assignments,
      questions,
      {}
    );

    expect(topicStatsA.total).toBe(44);
    expect(topicStatsA.solved).toBe(1);
    expect(topicStatsB.total).toBe(44);
    expect(topicStatsB.solved).toBe(0);

    for (const tp of topicPatterns) {
      const pStats = calculateTopicPatternProgress(tp.id, assignments, questions, userAProgress);
      expect(pStats.total).toBe(15);
    }
  });
});

describe("Nine-Main-Topic Curriculum Hierarchy & Error Handling", () => {
  it("groups all topics into exactly 9 main curriculum areas in order 1..9", () => {
    expect(NINE_MAIN_CURRICULUM_GROUPS).toHaveLength(9);
    const groups = buildNineMainCurriculumGroups({
      topics: SEED_TOPICS,
      patterns: [],
      topicPatterns: [],
      assignments: [],
      questions: [],
      progressByQuestionId: {},
    });

    expect(groups).toHaveLength(9);
    expect(groups.map((g) => g.def.name)).toEqual([
      "Arrays",
      "Stacks",
      "Queues",
      "Linked Lists",
      "Strings",
      "Trees",
      "Graphs",
      "Dynamic Programming",
      "Algorithms & Advanced Data Structures",
    ]);
    const advGroup = groups[8];
    expect(advGroup.topics.length).toBe(SEED_TOPICS.length - 8);
  });

  it("throws an explicit error from SupabaseRepository.hydrate() instead of silently returning partial/zero data", async () => {
    const fakeSupabase = {
      from: (table: string) => {
        const chain = {
          select: () => chain,
          order: () => chain,
          eq: () => chain,
          range: () =>
            Promise.resolve(
              table === "questions"
                ? { data: null, error: { message: "network timeout" } }
                : { data: [], error: null }
            ),
          then: (resolve: (val: unknown) => void) =>
            resolve({ data: [], error: null }),
        };
        return chain;
      },
    };

    const repo = new SupabaseRepository({
      supabase: fakeSupabase as never,
      userId: null,
    });

    await expect(repo.hydrate()).rejects.toThrow(/Failed to load curriculum from Supabase/);
  });
});
