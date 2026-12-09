import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  prepareDemoImportCandidates,
  SupabaseRepository,
  unpackCustomNotes,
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

  it("serializes concurrent question writes and persists notes/mistakes/revision for custom questions", async () => {
    const recorder: Array<{ table: string; op: string; payload?: unknown }> = [];
    let resolveFirst!: () => void;
    let firstPending = true;

    const customMock = {
      from: (table: string) => ({
        upsert: (payload: unknown) => {
          recorder.push({ table, op: "upsert", payload });
          if (firstPending) {
            firstPending = false;
            return new Promise((res) => {
              resolveFirst = () => res({ data: null, error: null });
            });
          }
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
      }),
    } as unknown as SupabaseClient;

    let syncSuccessCount = 0;
    const repo = new SupabaseRepository({
      supabase: customMock,
      userId: "user-uuid",
      onSyncSuccess: () => {
        syncSuccessCount += 1;
      },
    });

    // Rapid sequential edits while first DB write is still in-flight
    repo.updateQuestionProgress("q-lc-167", { personalNotes: "Draft 1" });
    repo.updateQuestionProgress("q-lc-167", { personalNotes: "Draft 2" });
    repo.updateQuestionProgress("q-lc-167", {
      personalNotes: "Final note",
      mistakes: "Off-by-one",
      revisionDueAt: "2026-12-20",
    });

    // Only 1 in-flight write initially
    expect(recorder.filter((r) => r.table === "user_question_progress")).toHaveLength(1);
    resolveFirst();
    await new Promise((r) => setTimeout(r, 15));

    // Coalesced final write runs immediately after first completes
    const progressWrites = recorder.filter((r) => r.table === "user_question_progress");
    expect(progressWrites).toHaveLength(2);
    const lastPayload = progressWrites[1].payload as {
      personal_notes: string;
      mistakes: string;
      revision_due_at: string;
    };
    expect(lastPayload.personal_notes).toBe("Final note");
    expect(lastPayload.mistakes).toBe("Off-by-one");
    expect(lastPayload.revision_due_at).toBe("2026-12-20T00:00:00.000Z");
    expect(syncSuccessCount).toBe(1);

    // Custom question packs mistakes + revisionDueAt cleanly into personal_notes
    repo.addQuestion({
      title: "My Custom Q",
      platform: "leetcode",
      platformProblemId: "custom-77",
      canonicalUrl: "https://leetcode.com/problems/test/",
      difficulty: "medium",
      primaryTopicPatternId: "tp-arrays-two-pointers",
      secondaryTopicPatternIds: [],
      learningObjective: "Test custom notes",
      submissionFormat: "function_based",
      isCustom: true,
    });
    const customQ = repo.getSnapshot().questions.find((q) => q.platformProblemId === "custom-77");
    expect(customQ).toBeDefined();
    repo.updateQuestionProgress(customQ!.id, {
      personalNotes: "Watch overflow",
      mistakes: "Used int instead of long long",
      revisionDueAt: "2026-12-25",
    });
    const customUpdate = recorder.find((r) => r.table === "user_custom_questions" && r.op === "update");
    expect(customUpdate).toBeDefined();
    const unpacked = unpackCustomNotes((customUpdate!.payload as { personal_notes: string }).personal_notes);
    expect(unpacked.personalNotes).toBe("Watch overflow");
    expect(unpacked.mistakes).toBe("Used int instead of long long");
    expect(unpacked.revisionDueAt).toBe("2026-12-25");
  });
});
