import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  buildSolvedLibraryData,
  filterAndSortSolvedItems,
  getRelatedRecognitionMistakes,
} from "@/domain/solvedLibrary";
import {
  calculateDetailedRecognitionBreakdown,
  shuffleChallengeDeck,
  shuffleOptionsForChallenge,
} from "@/domain/recognitionQuiz";
import { LocalDemoRepository, createInitialSeedSnapshot } from "@/lib/repositories/localDemoRepository";
import { packSolvedMeta, unpackSolvedMeta } from "@/lib/repositories/notesMeta";

describe("My Solved Questions Library & Recognition Extensions", () => {
  it("groups solved questions cleanly under all 9 topics without double counting shared patterns", () => {
    const base = createInitialSeedSnapshot();
    const firstQ = base.questions[0];
    const secondQ = base.questions[1];

    // Give firstQ TWO assignments in different patterns to verify deduplication
    const distinctTps = base.topicPatterns.slice(0, 2);
    const snapshot = {
      ...base,
      assignments: [
        {
          questionId: firstQ.id,
          topicPatternId: distinctTps[0].id,
          isPrimary: true,
          progressionOrder: 1,
        },
        {
          questionId: firstQ.id,
          topicPatternId: distinctTps[1].id,
          isPrimary: false,
          progressionOrder: 2,
        },
        {
          questionId: secondQ.id,
          topicPatternId: distinctTps[0].id,
          isPrimary: true,
          progressionOrder: 3,
        },
      ],
      progressByQuestionId: {
        [firstQ.id]: {
          userId: "u1",
          questionId: firstQ.id,
          status: "solved" as const,
          attempts: 2,
          personalNotes: "Key two-pointer invariant",
          mistakes: "Forgot duplicate skip",
          personalApproach: "Sort and converge l, r",
          personalSolution: "int ans = 0;",
          solutionLanguage: "cpp",
          keyTakeaways: "O(n) scan after sort",
          solvedAt: "2026-12-09T10:00:00.000Z",
          revisionDueAt: "2026-12-12",
          updatedAt: "2026-12-09T10:00:00.000Z",
        },
        // Attempted question must NOT leak into Solved Questions
        [secondQ.id]: {
          userId: "u1",
          questionId: secondQ.id,
          status: "attempted" as const,
          attempts: 1,
          personalNotes: "",
          mistakes: "",
          solvedAt: null,
          revisionDueAt: null,
          updatedAt: "2026-12-09T09:00:00.000Z",
        },
      },
    };

    const lib = buildSolvedLibraryData(snapshot);
    expect(lib.mainTopics).toHaveLength(9);
    // firstQ assigned to 2 patterns -> pattern count reflects both, overall total stays 1
    expect(lib.totalSolvedCount).toBe(1);
    expect(lib.totalNotesSavedCount).toBe(1);
    expect(lib.revisionScheduledCount).toBe(1);
    expect(lib.byQuestionId.has(secondQ.id)).toBe(false);
  });

  it("filters solved questions by query, GrabDSA #, platform, difficulty, and notes toggle", () => {
    const repo = new LocalDemoRepository({ persistToStorage: false });
    const snap = repo.getSnapshot();
    const targetQ = snap.questions[0];

    repo.updateQuestionProgress(targetQ.id, {
      status: "solved",
      personalNotes: "Monotonic invariant observation",
      personalApproach: "Use single pass sliding bounds",
      personalSolution: "vector<int> ans;",
      solutionLanguage: "cpp",
      keyTakeaways: "O(n) time O(1) space",
      revisionDueAt: "2026-12-15",
    });

    const lib = buildSolvedLibraryData(repo.getSnapshot());
    const byTitle = filterAndSortSolvedItems(lib.allSolvedItems, {
      query: targetQ.title.slice(0, 6),
      platform: "all",
      difficulty: "all",
      companyId: "all",
      sortBy: "recent",
      onlyWithNotes: true,
    });
    expect(byTitle.some((i) => i.question.id === targetQ.id)).toBe(true);

    const byNoteText = filterAndSortSolvedItems(lib.allSolvedItems, {
      query: "monotonic invariant",
      platform: "all",
      difficulty: "all",
      companyId: "all",
      sortBy: "alpha",
      onlyWithNotes: false,
    });
    expect(byNoteText.some((i) => i.question.id === targetQ.id)).toBe(true);

    // Clearing revision schedule preserves status === "solved"
    const updatedSnap = repo.updateQuestionProgress(targetQ.id, {
      revisionDueAt: null,
    });
    expect(updatedSnap.progressByQuestionId[targetQ.id].status).toBe("solved");
    expect(updatedSnap.progressByQuestionId[targetQ.id].revisionDueAt).toBeNull();
  });

  it("round-trips pre-010 packed metadata cleanly without losing personalNotes", () => {
    const packed = packSolvedMeta("My core insight", {
      personalApproach: "Binary search over answer",
      personalSolution: "while (lo < hi) {}",
      solutionLanguage: "cpp",
      keyTakeaways: "O(n log M)",
    });
    const unpacked = unpackSolvedMeta(packed);
    expect(unpacked.personalNotes).toBe("My core insight");
    expect(unpacked.extra.personalApproach).toBe("Binary search over answer");
    expect(unpacked.extra.personalSolution).toBe("while (lo < hi) {}");
    expect(unpacked.extra.solutionLanguage).toBe("cpp");
    expect(unpacked.extra.keyTakeaways).toBe("O(n log M)");
  });

  it("shuffles MCQ decks and option ordering cleanly while computing accuracy breakdowns", () => {
    const snap = createInitialSeedSnapshot();
    const deck = snap.patternRecognitionQuestions.slice(0, 20);
    const shuffledDeck = shuffleChallengeDeck(deck, 2026);
    expect(shuffledDeck).toHaveLength(deck.length);
    expect(new Set(shuffledDeck.map((c) => c.id)).size).toBe(deck.length);

    const opts = deck[0].options;
    const shuffledOpts = shuffleOptionsForChallenge(opts, `${deck[0].id}:2026`);
    expect(shuffledOpts).toHaveLength(4);
    expect(new Set(shuffledOpts.map((o) => o.patternId)).size).toBe(4);

    const breakdown = calculateDetailedRecognitionBreakdown(
      snap.recognitionAttempts,
      snap.patternRecognitionQuestions,
      snap.topics
    );
    expect(breakdown.byMainArea).toHaveLength(9);
    const totalAvailable = breakdown.byMainArea.reduce((s, g) => s + g.totalQuestions, 0);
    expect(totalAvailable).toBe(snap.patternRecognitionQuestions.length);

    const itemMap = buildSolvedLibraryData(snap).allSolvedItems;
    if (itemMap.length > 0) {
      const mistakes = getRelatedRecognitionMistakes(itemMap[0], snap.recognitionAttempts, snap);
      expect(Array.isArray(mistakes)).toBe(true);
    }
  });

  it("keeps /my-learning protected in middleware and out of sitemap indexing", () => {
    const mw = fs.readFileSync(path.resolve(__dirname, "../src/middleware.ts"), "utf-8");
    const seoConfig = fs.readFileSync(path.resolve(__dirname, "../src/lib/seo/config.ts"), "utf-8");
    expect(mw).toContain('"/my-learning"');
    expect(seoConfig).toContain('"/my-learning"');
  });

  it("locks AppShell and SolvedQuestionsLibrary to 100dvh with independent scrollable list and stationary header/filters", () => {
    const appShell = fs.readFileSync(
      path.resolve(__dirname, "../src/components/layout/AppShell.tsx"),
      "utf-8"
    );
    const solvedLib = fs.readFileSync(
      path.resolve(__dirname, "../src/components/myLearning/SolvedQuestionsLibrary.tsx"),
      "utf-8"
    );

    expect(appShell).toContain('pathname === "/my-learning/solved"');
    expect(appShell).toContain("h-[100dvh] flex-col overflow-hidden");
    expect(solvedLib).toContain("lg:grid-rows-[minmax(0,1fr)]");
    expect(solvedLib).toContain('role="region"');
    expect(solvedLib).toContain('aria-label="Solved questions list"');
    expect(solvedLib).toContain("overflow-y-auto overscroll-y-contain");
  });
});
