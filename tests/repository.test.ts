import { describe, expect, it } from "vitest";
import { calculateGlobalProgress, calculateTopicProgress } from "@/domain/progress";
import { LocalDemoRepository } from "@/lib/repositories/localDemoRepository";

describe("LocalDemoRepository", () => {
  it("prevents duplicate questions and updates totals when adding/deleting a question", () => {
    const repo = new LocalDemoRepository({ persistToStorage: false });
    const before = repo.getSnapshot();
    const beforeGlobal = calculateGlobalProgress(before.questions, before.progressByQuestionId);

    // Duplicate should fail
    const dup = repo.addQuestion({
      title: "Two Sum II Duplicate",
      platform: "leetcode",
      platformProblemId: "167",
      canonicalUrl: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
      difficulty: "medium",
      primaryTopicPatternId: "tp-arrays-two-pointers",
      secondaryTopicPatternIds: [],
      learningObjective: "Duplicate test",
      submissionFormat: "function_based",
    });
    expect(dup.error).toBeDefined();

    // Valid new question should succeed and increase totals
    const added = repo.addQuestion({
      title: "Subarray Sum Equals K",
      platform: "leetcode",
      platformProblemId: "560",
      canonicalUrl: "https://leetcode.com/problems/subarray-sum-equals-k/",
      difficulty: "medium",
      primaryTopicPatternId: "tp-arrays-sliding-window",
      secondaryTopicPatternIds: ["tp-arrays-two-pointers"],
      learningObjective: "Prefix sum + hash map pattern.",
      submissionFormat: "function_based",
      isCustom: true,
    });
    expect(added.error).toBeUndefined();

    const afterAddGlobal = calculateGlobalProgress(
      added.snapshot.questions,
      added.snapshot.progressByQuestionId
    );
    expect(afterAddGlobal.total).toBe(beforeGlobal.total + 1);

    // Topic total for Arrays increases by 1 (not 2 despite secondary tag in same topic)
    const beforeArrays = calculateTopicProgress(
      "t-arrays",
      before.topicPatterns,
      before.assignments,
      before.questions,
      before.progressByQuestionId
    );
    const afterArrays = calculateTopicProgress(
      "t-arrays",
      added.snapshot.topicPatterns,
      added.snapshot.assignments,
      added.snapshot.questions,
      added.snapshot.progressByQuestionId
    );
    expect(afterArrays.total).toBe(beforeArrays.total + 1);

    // Deleting the newly added question restores original count
    const createdQuestion = added.snapshot.questions.find((q) => q.platformProblemId === "560")!;
    const afterDelete = repo.deleteQuestion(createdQuestion.id);
    const afterDeleteGlobal = calculateGlobalProgress(
      afterDelete.questions,
      afterDelete.progressByQuestionId
    );
    expect(afterDeleteGlobal.total).toBe(beforeGlobal.total);
  });

  it("recalculates solved counts when status changes", () => {
    const repo = new LocalDemoRepository({ persistToStorage: false });
    const initial = repo.getSnapshot();
    const initialSolved = calculateGlobalProgress(
      initial.questions,
      initial.progressByQuestionId
    ).solved;

    const afterSolve = repo.updateQuestionProgress("q-lc-11", {
      status: "solved",
      incrementAttempt: true,
    });
    expect(
      calculateGlobalProgress(afterSolve.questions, afterSolve.progressByQuestionId).solved
    ).toBe(initialSolved + 1);

    const afterReset = repo.updateQuestionProgress("q-lc-11", { status: "not_started" });
    expect(
      calculateGlobalProgress(afterReset.questions, afterReset.progressByQuestionId).solved
    ).toBe(initialSolved);
  });
});
