import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  prepareDemoImportCandidates,
  SupabaseRepository,
} from "@/lib/repositories/supabaseRepository";
import { createInitialSeedSnapshot } from "@/lib/repositories/localDemoRepository";
import { calculateGlobalProgress } from "@/domain/progress";

function createMockSupabase(recorder: Array<{ table: string; op: string; payload?: unknown }>) {
  const chain = (table: string) => ({
    upsert: (payload: unknown) => {
      recorder.push({ table, op: "upsert", payload });
      return Promise.resolve({ data: null, error: null });
    },
    insert: (payload: unknown) => {
      recorder.push({ table, op: "insert", payload });
      return Promise.resolve({ data: null, error: null });
    },
    update: (payload: unknown) => ({
      eq: () => ({
        eq: () => {
          recorder.push({ table, op: "update", payload });
          return Promise.resolve({ data: null, error: null });
        },
      }),
    }),
    delete: () => ({
      eq: () => ({
        eq: () => {
          recorder.push({ table, op: "delete" });
          return Promise.resolve({ data: null, error: null });
        },
      }),
    }),
  });

  return {
    from: (table: string) => chain(table),
  } as unknown as SupabaseClient;
}

describe("SupabaseRepository & Cross-User Isolation", () => {
  it("scopes progress mutations to the authenticated userId without affecting another user", () => {
    const recorderA: Array<{ table: string; op: string; payload?: unknown }> = [];
    const recorderB: Array<{ table: string; op: string; payload?: unknown }> = [];

    const repoA = new SupabaseRepository({
      supabase: createMockSupabase(recorderA),
      userId: "user-a-uuid",
      isAdmin: false,
    });
    const repoB = new SupabaseRepository({
      supabase: createMockSupabase(recorderB),
      userId: "user-b-uuid",
      isAdmin: false,
    });

    const snapA = repoA.updateQuestionProgress("q-lc-167", {
      status: "solved",
      incrementAttempt: true,
    });
    const snapB = repoB.getSnapshot();

    expect(calculateGlobalProgress(snapA.questions, snapA.progressByQuestionId).solved).toBe(1);
    expect(calculateGlobalProgress(snapB.questions, snapB.progressByQuestionId).solved).toBe(0);

    expect(recorderA).toHaveLength(1);
    expect(recorderA[0].table).toBe("user_question_progress");
    expect((recorderA[0].payload as { user_id: string }).user_id).toBe("user-a-uuid");
  });

  it("routes non-admin question additions to user_custom_questions and blocks deleting shared questions", () => {
    const recorder: Array<{ table: string; op: string; payload?: unknown }> = [];
    let lastErr = "";

    const repo = new SupabaseRepository({
      supabase: createMockSupabase(recorder),
      userId: "regular-user-uuid",
      isAdmin: false,
      onAsyncError: (msg) => {
        lastErr = msg;
      },
    });

    const added = repo.addQuestion({
      title: "Private Custom Problem",
      platform: "leetcode",
      platformProblemId: "999001",
      canonicalUrl: "https://leetcode.com/problems/two-sum/",
      difficulty: "easy",
      primaryTopicPatternId: "tp-arrays-two-pointers",
      secondaryTopicPatternIds: [],
      learningObjective: "Custom practice",
      submissionFormat: "function_based",
    });

    expect(added.error).toBeUndefined();
    expect(recorder.some((r) => r.table === "user_custom_questions" && r.op === "insert")).toBe(
      true
    );

    // Attempt to delete shared curriculum question should be blocked
    const beforeCount = repo.getSnapshot().questions.length;
    repo.deleteQuestion("q-lc-167");
    expect(repo.getSnapshot().questions.length).toBe(beforeCount);
    expect(lastErr).toContain("administrators");
  });
});

describe("Local Demo Progress Import Validation", () => {
  it("matches valid demo progress by platform+problemId and skips existing cloud progress", () => {
    const demo = createInitialSeedSnapshot();
    const cloudQuestions = demo.questions.map((q) => ({
      ...q,
      id: `cloud-uuid-${q.platformProblemId}`,
    }));

    // Suppose user already solved #167 in cloud
    const existingCloudProgress = {
      "cloud-uuid-167": {
        userId: "u1",
        questionId: "cloud-uuid-167",
        status: "solved" as const,
        attempts: 1,
        personalNotes: "Cloud note",
        mistakes: "",
        updatedAt: "2026-12-01T00:00:00Z",
      },
    };

    const candidates = prepareDemoImportCandidates({
      demoSnapshot: demo,
      cloudQuestions,
      existingCloudProgress,
    });

    // #167 must be skipped (already in cloud); other seeded demo items (#381A, #15, #209, #84) should be included
    expect(candidates.some((c) => c.platformProblemId === "167")).toBe(false);
    expect(candidates.some((c) => c.platformProblemId === "381A")).toBe(true);
    expect(candidates.some((c) => c.platformProblemId === "15")).toBe(true);
    expect(candidates.every((c) => c.cloudQuestionId.startsWith("cloud-uuid-"))).toBe(true);
  });
});
