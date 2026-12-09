import { describe, expect, it } from "vitest";
import {
  calculateAchievements,
  calculateActivitySummary,
  calculatePatternProgressRows,
  calculatePlatformBreakdown,
  calculateProfileOverview,
  isTopicPatternMasteryEligible,
} from "../src/domain/profileMetrics";
import { LocalDemoRepository } from "../src/lib/repositories/localDemoRepository";
import type { DsaSnapshot } from "../src/lib/repositories/types";

function makeTestSnapshot(): DsaSnapshot {
  return {
    topics: [
      { id: "t1", slug: "arrays", name: "Arrays", category: "data_structure", summary: "", displayOrder: 1 },
      { id: "t2", slug: "stacks", name: "Stacks", category: "data_structure", summary: "", displayOrder: 2 },
    ],
    patterns: [
      { id: "p1", slug: "two-pointers", name: "Two Pointers", shortDescription: "" },
    ],
    topicPatterns: [
      {
        id: "tp1",
        topicId: "t1",
        patternId: "p1",
        slug: "two-pointers",
        introduction: "",
        detailedExplanation: "",
        howItWorks: "",
        whenToUse: "",
        recognitionClues: [],
        problemKeywords: [],
        visualDryRun: "",
        stepByStepAlgorithm: [],
        cppTemplate: "",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        commonMistakes: [],
        relatedPatternIds: [],
        targetLeetcodeCount: 5,
        targetCodeforcesCount: 0,
        displayOrder: 1,
      },
      {
        id: "tp2",
        topicId: "t2",
        patternId: "p1",
        slug: "two-pointers",
        introduction: "",
        detailedExplanation: "",
        howItWorks: "",
        whenToUse: "",
        recognitionClues: [],
        problemKeywords: [],
        visualDryRun: "",
        stepByStepAlgorithm: [],
        cppTemplate: "",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        commonMistakes: [],
        relatedPatternIds: [],
        targetLeetcodeCount: 2,
        targetCodeforcesCount: 0,
        displayOrder: 1,
      },
    ],
    questions: [1, 2, 3, 4, 5, 6].map((i) => ({
      id: `q${i}`,
      title: `Q${i}`,
      platform: i <= 5 ? "leetcode" : "codeforces",
      platformProblemId: `${i}`,
      canonicalUrl: `https://example.com/${i}`,
      difficulty: "easy",
      learningObjective: "",
      submissionFormat: "function_based",
      companies: [],
      isPublished: true,
      isCustom: i === 6,
    })),
    assignments: [
      { questionId: "q1", topicPatternId: "tp1", isPrimary: true, progressionOrder: 100 },
      { questionId: "q2", topicPatternId: "tp1", isPrimary: true, progressionOrder: 200 },
      { questionId: "q3", topicPatternId: "tp1", isPrimary: true, progressionOrder: 300 },
      { questionId: "q4", topicPatternId: "tp1", isPrimary: true, progressionOrder: 400 },
      { questionId: "q5", topicPatternId: "tp1", isPrimary: true, progressionOrder: 500 },
      // Shared q1 in tp2 + custom q6
      { questionId: "q1", topicPatternId: "tp2", isPrimary: false, progressionOrder: 100 },
      { questionId: "q6", topicPatternId: "tp2", isPrimary: true, progressionOrder: 200 },
    ],
    progressByQuestionId: {
      q1: {
        userId: "u1",
        questionId: "q1",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        solvedAt: "2026-12-01T10:00:00Z",
        updatedAt: "2026-12-01T10:00:00Z",
      },
      q2: {
        userId: "u1",
        questionId: "q2",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        solvedAt: "2026-12-01T10:00:00Z",
        updatedAt: "2026-12-01T10:00:00Z",
      },
      q3: {
        userId: "u1",
        questionId: "q3",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        solvedAt: "2026-12-01T10:00:00Z",
        updatedAt: "2026-12-01T10:00:00Z",
      },
      q4: {
        userId: "u1",
        questionId: "q4",
        status: "solved",
        attempts: 1,
        personalNotes: "",
        mistakes: "",
        solvedAt: "2026-12-01T10:00:00Z",
        updatedAt: "2026-12-01T10:00:00Z",
      },
      q5: {
        userId: "u1",
        questionId: "q5",
        status: "needs_revision",
        attempts: 2,
        personalNotes: "",
        mistakes: "",
        updatedAt: "2026-12-01T10:00:00Z",
      },
    },
    patternMasteryByTopicPatternId: {},
    patternRecognitionQuestions: [],
    recognitionAttempts: [],
    externalProfiles: [],
    curationTargets: { leetcodePerPattern: 10, codeforcesPerPattern: 5 },
  };
}

describe("Profile Metrics & User Pattern Mastery", () => {
  it("enforces objective mastery eligibility (80% and >=5 solved, or 100% if <5)", () => {
    expect(
      isTopicPatternMasteryEligible({
        total: 5,
        solved: 4,
        attempted: 0,
        needsRevision: 0,
        notStarted: 1,
        completionPercent: 80,
      })
    ).toBe(false); // 4 < 5

    expect(
      isTopicPatternMasteryEligible({
        total: 5,
        solved: 5,
        attempted: 0,
        needsRevision: 0,
        notStarted: 0,
        completionPercent: 100,
      })
    ).toBe(true);

    expect(
      isTopicPatternMasteryEligible({
        total: 3,
        solved: 3,
        attempted: 0,
        needsRevision: 0,
        notStarted: 0,
        completionPercent: 100,
      })
    ).toBe(true);
  });

  it("counts distinct solved, attempted, unique pattern concepts, and requires confirmation for mastery", () => {
    const snap = makeTestSnapshot();
    const overviewBefore = calculateProfileOverview(snap);
    expect(overviewBefore.totalQuestions).toBe(6);
    expect(overviewBefore.totalSolved).toBe(4); // q1 counted once despite appearing in tp1 & tp2
    expect(overviewBefore.totalAttempted).toBe(5);
    expect(overviewBefore.questionsRequiringRevision).toBe(1);
    expect(overviewBefore.patternsPractised).toBe(1); // unique pattern p1
    expect(overviewBefore.patternsMastered).toBe(0);

    // Solve q5 (5/5 in tp1) -> eligible, not yet confirmed
    snap.progressByQuestionId.q5.status = "solved";
    const rowsBeforeConfirm = calculatePatternProgressRows(snap);
    const tp1Row = rowsBeforeConfirm.find((r) => r.topicPatternId === "tp1");
    expect(tp1Row?.isEligible).toBe(true);
    expect(tp1Row?.isMastered).toBe(false);
    expect(tp1Row?.status).toBe("mastery_eligible");

    // Confirm mastery via repository
    const repo = new LocalDemoRepository({ persistToStorage: false, initialSnapshot: snap });
    const afterConfirm = repo.confirmPatternMastery("tp1");
    const overviewAfter = calculateProfileOverview(afterConfirm);
    expect(overviewAfter.patternsMastered).toBe(1);

    const achievements = calculateAchievements(afterConfirm, overviewAfter);
    expect(achievements.find((a) => a.id === "first-pattern-mastered")?.unlocked).toBe(true);
  });

  it("computes platform breakdown and timezone-aware activity accurately", () => {
    const snap = makeTestSnapshot();
    const platforms = calculatePlatformBreakdown(snap);
    expect(platforms.find((p) => p.key === "leetcode")?.total).toBe(5);
    expect(platforms.find((p) => p.key === "leetcode")?.solved).toBe(4);
    expect(platforms.find((p) => p.key === "custom")?.total).toBe(1);

    const activity = calculateActivitySummary(snap, {
      now: new Date("2026-12-01T12:00:00Z"),
      timeZone: "UTC",
    });
    expect(activity.weeklySolvedCount).toBe(4);
    expect(activity.weeklyActivityCount).toBe(4);
    expect(activity.currentStreakDays).toBe(1);
    expect(activity.revisionWorkload).toBe(1);

    // Recognition attempts on another day dynamically extend contribution & streak
    snap.recognitionAttempts.push({
      id: "ra-today",
      userId: "u1",
      questionId: "q1",
      expectedTopicPatternId: "tp1",
      guessedTopicId: "t1",
      guessedPatternId: "p1",
      isCorrect: true,
      attemptedAt: "2026-12-02T09:00:00Z",
    });
    const nextDayActivity = calculateActivitySummary(snap, {
      now: new Date("2026-12-02T12:00:00Z"),
      timeZone: "UTC",
    });
    expect(nextDayActivity.weeklySolvedCount).toBe(4);
    expect(nextDayActivity.weeklyActivityCount).toBe(5);
    expect(nextDayActivity.currentStreakDays).toBe(2);
    const dec2 = nextDayActivity.heatmapDays.find((d) => d.date === "2026-12-02");
    expect(dec2?.solvedCount).toBe(0);
    expect(dec2?.recognitionCount).toBe(1);
    expect(dec2?.totalActivity).toBe(1);
  });
});
