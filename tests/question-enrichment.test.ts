import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type {
  Company,
  Pattern,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
  UserQuestionProgress,
} from "@/domain/types";
import {
  buildScopedPatternList,
  cleanSearchQuery,
  enrichQuestionsAndCompanies,
  filterAndRankQuestions,
  getTopicFilterOptions,
} from "@/lib/curriculum/enrichQuestions";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";

function buildFixture() {
  const topics: Topic[] = [
    ...SEED_TOPICS.slice(0, 5),
    {
      id: "t-graphs",
      slug: "graphs",
      name: "Graphs",
      category: "data_structure",
      summary: "Graph traversals and shortest paths.",
      displayOrder: 7,
    },
    {
      id: "t-tries",
      slug: "tries",
      name: "Tries",
      category: "algorithm",
      summary: "Prefix trees.",
      displayOrder: 13,
    },
  ];

  const patterns: Pattern[] = [
    ...SEED_PATTERNS,
    {
      id: "p-graph-bfs",
      slug: "breadth-first-search",
      name: "BFS & Level-Order Traversal",
      shortDescription: "Shortest hop traversal.",
    },
    {
      id: "p-tries",
      slug: "tries",
      name: "Tries & Bitwise Prefix Trees",
      shortDescription: "Prefix dictionary tree.",
    },
  ];

  const topicPatterns: TopicPattern[] = [
    ...SEED_TOPIC_PATTERNS,
    {
      id: "tp-graphs-bfs",
      topicId: "t-graphs",
      patternId: "p-graph-bfs",
      slug: "graph-bfs",
      introduction: "",
      detailedExplanation: "",
      howItWorks: "",
      whenToUse: "",
      recognitionClues: [],
      problemKeywords: [],
      visualDryRun: "",
      stepByStepAlgorithm: [],
      cppTemplate: "",
      timeComplexity: "O(V+E)",
      spaceComplexity: "O(V)",
      commonMistakes: [],
      relatedPatternIds: [],
      targetLeetcodeCount: 10,
      targetCodeforcesCount: 5,
      displayOrder: 20,
    },
    {
      id: "tp-tries-core",
      topicId: "t-tries",
      patternId: "p-tries",
      slug: "tries-core",
      introduction: "",
      detailedExplanation: "",
      howItWorks: "",
      whenToUse: "",
      recognitionClues: [],
      problemKeywords: [],
      visualDryRun: "",
      stepByStepAlgorithm: [],
      cppTemplate: "",
      timeComplexity: "O(L)",
      spaceComplexity: "O(N*L)",
      commonMistakes: [],
      relatedPatternIds: [],
      targetLeetcodeCount: 10,
      targetCodeforcesCount: 5,
      displayOrder: 21,
    },
  ];

  const companies: Company[] = [
    { id: "c-google", slug: "google", name: "Google", aliases: [] },
    { id: "c-amazon", slug: "amazon", name: "Amazon", aliases: [] },
    { id: "c-meta", slug: "meta", name: "Meta", aliases: ["Facebook", "FB"] },
  ];

  const rawQuestions: Question[] = [
    {
      id: "q-lc-1",
      questionNumber: 1,
      title: "Two Sum",
      platform: "leetcode",
      platformProblemId: "1",
      canonicalUrl: "https://leetcode.com/problems/two-sum/",
      difficulty: "easy",
      learningObjective: "Lookup complement indices in a hash map.",
      submissionFormat: "function_based",
      companies: [
        {
          companyId: "c-google",
          companyName: "Google",
          evidenceSourceUrl: "https://www.geeksforgeeks.org/problems/key-pair5616/1",
          evidenceType: "Company-tagged problem from a reliable interview-preparation source",
          verificationStatus: "verified",
          dateChecked: "2026-12-09",
        },
      ],
      isPublished: true,
    },
    {
      id: "q-lc-26",
      questionNumber: 2,
      title: "Remove Duplicates from Sorted Array",
      platform: "leetcode",
      platformProblemId: "26",
      canonicalUrl: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/",
      difficulty: "easy",
      learningObjective: "Write pointer in-place deduplication.",
      submissionFormat: "function_based",
      companies: [
        {
          companyId: "c-meta",
          companyName: "Meta",
          evidenceSourceUrl:
            "https://www.geeksforgeeks.org/problems/remove-duplicate-elements-from-sorted-array/1",
          evidenceType: "Company-tagged problem from a reliable interview-preparation source",
          verificationStatus: "verified",
          dateChecked: "2026-12-09",
        },
      ],
      isPublished: true,
    },
    {
      id: "q-cf-4a",
      questionNumber: 3,
      title: "Watermelon",
      platform: "codeforces",
      platformProblemId: "4A",
      canonicalUrl: "https://codeforces.com/problemset/problem/4/A",
      difficulty: "beginner",
      codeforcesRating: 800,
      learningObjective: "Check even partition parity > 2.",
      submissionFormat: "full_program_io",
      companies: [],
      isPublished: true,
    },
    {
      id: "q-gfg-kadane",
      questionNumber: 4,
      title: "Kadane's Algorithm",
      platform: "geeksforgeeks",
      platformProblemId: "kadanes-algorithm-1587115620",
      canonicalUrl: "https://www.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1",
      difficulty: "medium",
      learningObjective: "Track running max subarray ending at each index.",
      submissionFormat: "function_based",
      companies: [
        {
          companyId: "c-amazon",
          companyName: "Amazon",
          evidenceSourceUrl: "https://www.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1",
          evidenceType: "Official platform company tag",
          verificationStatus: "verified",
          dateChecked: "2026-12-09",
        },
      ],
      isPublished: true,
    },
    {
      id: "q-lc-1740",
      questionNumber: 5,
      title: "Find Distance in a Binary Tree",
      platform: "leetcode",
      platformProblemId: "1740",
      canonicalUrl: "https://leetcode.com/problems/find-distance-in-a-binary-tree/",
      difficulty: "medium",
      learningObjective: "Sum edge depths downward from LCA.",
      submissionFormat: "function_based",
      companies: [
        {
          companyId: "c-amazon",
          companyName: "Amazon",
          evidenceSourceUrl:
            "https://www.geeksforgeeks.org/problems/min-distance-between-two-given-nodes-of-a-binary-tree/1",
          evidenceType: "Company-tagged problem from a reliable interview-preparation source",
          verificationStatus: "verified",
          dateChecked: "2026-12-09",
        },
      ],
      isPublished: true,
    },
    {
      id: "q-gfg-dist",
      questionNumber: 6,
      title: "Min Distance Between Two in Binary Tree",
      platform: "geeksforgeeks",
      platformProblemId: "min-distance-between-two-given-nodes-of-a-binary-tree",
      canonicalUrl:
        "https://www.geeksforgeeks.org/problems/min-distance-between-two-given-nodes-of-a-binary-tree/1",
      difficulty: "hard",
      learningObjective: "Compute LCA depth sums between nodes.",
      submissionFormat: "function_based",
      companies: [],
      isPublished: true,
    },
    {
      id: "q-lc-994",
      questionNumber: 7,
      title: "Rotting Oranges",
      platform: "leetcode",
      platformProblemId: "994",
      canonicalUrl: "https://leetcode.com/problems/rotting-oranges/",
      difficulty: "medium",
      learningObjective: "Multi-source shortest grid propagation.",
      submissionFormat: "function_based",
      companies: [],
      isPublished: true,
    },
    {
      id: "q-gfg-trie",
      questionNumber: 8,
      title: "Implement Trie",
      platform: "geeksforgeeks",
      platformProblemId: "trie-insert-and-search0651",
      canonicalUrl: "https://www.geeksforgeeks.org/problems/trie-insert-and-search0651/1",
      difficulty: "medium",
      learningObjective: "26-way prefix tree lookup.",
      submissionFormat: "function_based",
      companies: [
        {
          companyId: "c-google",
          companyName: "Google",
          evidenceSourceUrl: "https://www.geeksforgeeks.org/problems/trie-insert-and-search0651/1",
          evidenceType: "Official platform company tag",
          verificationStatus: "verified",
          dateChecked: "2026-12-09",
        },
      ],
      isPublished: true,
    },
    {
      id: "q-lc-167",
      questionNumber: 26,
      title: "Two Sum II - Input Array Is Sorted",
      platform: "leetcode",
      platformProblemId: "167",
      canonicalUrl: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
      difficulty: "medium",
      learningObjective: "Sorted converging pointers.",
      submissionFormat: "function_based",
      companies: [
        {
          companyId: "c-amazon",
          companyName: "Amazon",
          evidenceSourceUrl: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
          evidenceType: "Community-reported association",
          verificationStatus: "community_reported",
          dateChecked: "2026-12-09",
        },
      ],
      isPublished: true,
    },
  ];

  const { questions } = enrichQuestionsAndCompanies({ questions: rawQuestions });

  const assignments: QuestionPatternAssignment[] = [
    { questionId: "q-lc-1", topicPatternId: "tp-arrays-two-pointers", isPrimary: true, progressionOrder: 1 },
    { questionId: "q-lc-26", topicPatternId: "tp-arrays-two-pointers", isPrimary: true, progressionOrder: 2 },
    { questionId: "q-cf-4a", topicPatternId: "tp-arrays-two-pointers", isPrimary: true, progressionOrder: 3 },
    { questionId: "q-gfg-kadane", topicPatternId: "tp-arrays-sliding-window", isPrimary: true, progressionOrder: 1 },
    { questionId: "q-lc-1740", topicPatternId: "tp-trees-dfs", isPrimary: true, progressionOrder: 1 },
    { questionId: "q-gfg-dist", topicPatternId: "tp-trees-dfs", isPrimary: true, progressionOrder: 2 },
    { questionId: "q-lc-994", topicPatternId: "tp-graphs-bfs", isPrimary: true, progressionOrder: 1 },
    { questionId: "q-gfg-trie", topicPatternId: "tp-tries-core", isPrimary: true, progressionOrder: 1 },
    { questionId: "q-lc-167", topicPatternId: "tp-arrays-two-pointers", isPrimary: true, progressionOrder: 4 },
  ];

  const progressByQuestionId: Record<string, UserQuestionProgress> = {
    "q-lc-1": {
      userId: "u1",
      questionId: "q-lc-1",
      status: "solved",
      attempts: 1,
      personalNotes: "Hash map O(n)",
      mistakes: "",
      solvedAt: "2026-12-08T10:00:00Z",
      revisionDueAt: null,
      updatedAt: "2026-12-08T10:00:00Z",
    },
  };

  return { topics, patterns, topicPatterns, companies, questions, assignments, progressByQuestionId };
}

describe("Global Question Search Ranking & Prefix Handling", () => {
  it("normalizes platform prefixes and internal GrabDSA numbering cleanly", () => {
    expect(cleanSearchQuery("#1")).toEqual({ clean: "1", num: 1 });
    expect(cleanSearchQuery("GrabDSA #26")).toEqual({ clean: "26", num: 26 });
    expect(cleanSearchQuery("  two   sum  ")).toEqual({ clean: "two   sum", num: null });
    expect(cleanSearchQuery("4A")).toEqual({ clean: "4a", num: null });
  });

  it("ranks exact ID '1' above title matches and finds '#1' and 'Two Sum'", () => {
    const f = buildFixture();
    const res1 = filterAndRankQuestions({ ...f, filters: { query: "1" } });
    expect(res1.items[0]?.id).toBe("q-lc-1");

    const resHash1 = filterAndRankQuestions({ ...f, filters: { query: "#1" } });
    expect(resHash1.items[0]?.id).toBe("q-lc-1");

    const resTwoSum = filterAndRankQuestions({ ...f, filters: { query: "two sum" } });
    expect(resTwoSum.items[0]?.id).toBe("q-lc-1");
    expect(resTwoSum.items.some((q) => q.id === "q-lc-167")).toBe(true);
  });

  it("finds external ID '26' (LC #26) first while also matching GrabDSA #26", () => {
    const f = buildFixture();
    const res = filterAndRankQuestions({ ...f, filters: { query: "26" } });
    expect(res.items[0]?.platformProblemId).toBe("26");
    expect(res.items.some((q) => q.questionNumber === 26)).toBe(true);
  });

  it("finds Codeforces problem '4A' and GeeksforGeeks slug or title", () => {
    const f = buildFixture();
    const cf = filterAndRankQuestions({ ...f, filters: { query: "4A" } });
    expect(cf.items.map((x) => x.platformProblemId)).toEqual(["4A"]);

    const gfgSlug = filterAndRankQuestions({
      ...f,
      filters: { query: "kadanes-algorithm-1587115620" },
    });
    expect(gfgSlug.items[0]?.id).toBe("q-gfg-kadane");
  });

  it("supports partial titles, multi-word topic+pattern queries like 'Graph BFS', and company aliases", () => {
    const f = buildFixture();
    const partial = filterAndRankQuestions({ ...f, filters: { query: "Remove Dup" } });
    expect(partial.items[0]?.id).toBe("q-lc-26");

    const graphBfs = filterAndRankQuestions({ ...f, filters: { query: "Graph BFS" } });
    expect(graphBfs.items.map((q) => q.id)).toContain("q-lc-994");

    const google = filterAndRankQuestions({ ...f, filters: { query: "Google" } });
    expect(google.items.map((q) => q.id)).toEqual(expect.arrayContaining(["q-lc-1", "q-gfg-trie"]));

    // Company alias lookup: 'Facebook' matches 'Meta'
    const facebook = filterAndRankQuestions({ ...f, filters: { query: "Facebook" } });
    expect(facebook.items.map((q) => q.id)).toContain("q-lc-26");
  });
});

describe("Combined Filtering, Multi-Company, Dynamic Topic Scoping, Alternatives & RLS Isolation", () => {
  it("supports single and multi-company filters alongside verified-only toggle", () => {
    const f = buildFixture();
    const multiComp = filterAndRankQuestions({
      ...f,
      filters: { companyIds: ["c-google", "c-meta"] },
    });
    expect(multiComp.items.map((q) => q.id)).toEqual(["q-lc-1", "q-lc-26", "q-gfg-trie"]);

    const verifiedAmazon = filterAndRankQuestions({
      ...f,
      filters: { companyIds: ["c-amazon"], verifiedCompaniesOnly: true },
    });
    // q-lc-167 only has community_reported Amazon tag so it must be excluded when verifiedOnly=true
    expect(verifiedAmazon.items.map((q) => q.id)).not.toContain("q-lc-167");
    expect(verifiedAmazon.items.map((q) => q.id)).toContain("q-gfg-kadane");
  });

  it("scopes patterns dynamically by topic and supports 'algorithms-advanced' group filter", () => {
    const f = buildFixture();
    const scopedTries = buildScopedPatternList({
      topicSlug: "tries",
      topics: f.topics,
      patterns: f.patterns,
      topicPatterns: f.topicPatterns,
    });
    expect(scopedTries.map((p) => p.id)).toEqual(["p-tries"]);

    const advRes = filterAndRankQuestions({
      ...f,
      filters: { topicSlug: "algorithms-advanced" },
    });
    expect(advRes.items.map((q) => q.id)).toEqual(["q-gfg-trie"]);

    const topicOpts = getTopicFilterOptions(f.topics);
    expect(topicOpts.some((o) => o.value === "algorithms-advanced" && o.isGroup)).toBe(true);
    expect(topicOpts.some((o) => o.value === "tries" && !o.isGroup)).toBe(true);
  });

  it("identifies LC locked problems and attaches verified free GFG alternatives", () => {
    const f = buildFixture();
    const lc1740 = f.questions.find((q) => q.id === "q-lc-1740");
    expect(lc1740?.isPremium).toBe(true);
    expect(lc1740?.relatedQuestions?.[0]).toMatchObject({
      relatedQuestionId: "q-gfg-dist",
      platform: "geeksforgeeks",
      relationshipType: "exact_equivalent",
    });

    const freeOnly = filterAndRankQuestions({ ...f, filters: { premiumFilter: "free" } });
    expect(freeOnly.items.some((q) => q.id === "q-lc-1740")).toBe(false);

    const hasRel = filterAndRankQuestions({ ...f, filters: { hasRelated: true } });
    expect(hasRel.items.map((q) => q.id)).toEqual(
      expect.arrayContaining(["q-lc-1740", "q-gfg-dist"])
    );
  });

  it("enforces guest isolation so private progress cannot be queried without authentication", () => {
    const f = buildFixture();
    const guestSolved = filterAndRankQuestions({
      ...f,
      isGuest: true,
      filters: { status: "solved" },
    });
    expect(guestSolved.totalCount).toBe(0);

    const userSolved = filterAndRankQuestions({
      ...f,
      isGuest: false,
      filters: { status: "solved" },
    });
    expect(userSolved.items.map((q) => q.id)).toEqual(["q-lc-1"]);
  });

  it("paginates and sorts consistently", () => {
    const f = buildFixture();
    const p1 = filterAndRankQuestions({ ...f, filters: { page: 1, pageSize: 3, sort: "number_asc" } });
    const p2 = filterAndRankQuestions({ ...f, filters: { page: 2, pageSize: 3, sort: "number_asc" } });
    expect(p1.totalCount).toBe(9);
    expect(p1.totalPages).toBe(3);
    expect(p1.items).toHaveLength(3);
    expect(p2.items).toHaveLength(3);
    expect(p1.items[0].id).not.toBe(p2.items[0].id);
  });
});

describe("Database Migration 009 & Seed 002 Verification", () => {
  const mig009 = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/009_question_enrichment_search_and_relations.sql"),
    "utf8"
  );
  const seed002 = fs.readFileSync(
    path.join(process.cwd(), "supabase/seed/002_gfg_and_company_enrichment.sql"),
    "utf8"
  );

  it("enables RLS on related_questions and uses SECURITY INVOKER on search_questions", () => {
    expect(mig009).toContain("ALTER TABLE public.related_questions ENABLE ROW LEVEL SECURITY");
    expect(mig009).toContain("SECURITY INVOKER");
    expect(mig009).toContain("CREATE EXTENSION IF NOT EXISTS \"pg_trgm\"");
  });

  it("seed 002 contains zero duplicate GFG question slugs and cites evidence on every company tag", () => {
    const qLines = seed002
      .split("\n")
      .filter((l) => l.startsWith("INSERT INTO public.questions "));
    const slugs = qLines.map((l) => l.match(/'geeksforgeeks',\s*'([^']+)'/)?.[1]).filter(Boolean);
    expect(slugs.length).toBeGreaterThanOrEqual(170);
    expect(new Set(slugs).size).toBe(slugs.length);

    const qcLines = seed002
      .split("\n")
      .filter((l) => l.startsWith("INSERT INTO public.question_companies "));
    expect(qcLines.length).toBeGreaterThan(1500);
    for (const line of qcLines) {
      expect(line).toContain("https://");
    }
  });
});
