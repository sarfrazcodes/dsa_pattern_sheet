import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { LocalDemoRepository } from "@/lib/repositories/localDemoRepository";
import {
  buildChallengeStatusMap,
  calculateDetailedRecognitionBreakdown,
  calculateRecognitionStatusCounts,
  filterRecognitionChallenges,
  pickResumeDeckIndex,
} from "@/domain/recognitionQuiz";
import { calculateRecognitionStats } from "@/domain/progress";

describe("Pattern Recognition Persistence, Statuses, Reattempts & RLS", () => {
  it("preserves full multi-attempt history without overwriting earlier attempts and separates Solved status cleanly", async () => {
    const repo = new LocalDemoRepository({ persistToStorage: false });
    const snap0 = repo.getSnapshot();
    const target = snap0.patternRecognitionQuestions[0];
    const wrongOpt = target.options.find((o) => o.patternId !== target.correctPatternId)!;

    // Clear initial seed attempts so we test a clean timeline
    snap0.recognitionAttempts.length = 0;

    // Attempt 1: Incorrect
    const res1 = await repo.recordRecognitionAttemptAsync({
      questionId: target.questionId ?? target.id,
      challengeId: target.id,
      expectedTopicPatternId: target.topicPatternId,
      guessedTopicId: target.topicId,
      guessedPatternId: wrongOpt.patternId,
      clientRequestId: "req-1",
    });
    expect(res1.ok).toBe(true);
    expect(res1.attempt.isCorrect).toBe(false);
    expect(res1.attempt.attemptNumber).toBe(1);

    // Duplicate retry with same clientRequestId must be idempotent
    const dupRes = await repo.recordRecognitionAttemptAsync({
      questionId: target.questionId ?? target.id,
      challengeId: target.id,
      expectedTopicPatternId: target.topicPatternId,
      guessedTopicId: target.topicId,
      guessedPatternId: wrongOpt.patternId,
      clientRequestId: "req-1",
    });
    expect(dupRes.attempt.id).toBe(res1.attempt.id);
    expect(repo.getSnapshot().recognitionAttempts.length).toBe(1);

    // Attempt 2: Correct (must append, not overwrite Attempt 1)
    const res2 = await repo.recordRecognitionAttemptAsync({
      questionId: target.questionId ?? target.id,
      challengeId: target.id,
      expectedTopicPatternId: target.topicPatternId,
      guessedTopicId: target.topicId,
      guessedPatternId: target.correctPatternId,
      clientRequestId: "req-2",
    });
    expect(res2.attempt.isCorrect).toBe(true);
    expect(res2.attempt.attemptNumber).toBe(2);

    let snap = repo.getSnapshot();
    expect(snap.recognitionAttempts.length).toBe(2);

    // Explicit Solved designation is separate from getting an answer right once
    let statusMap = buildChallengeStatusMap(
      snap.patternRecognitionQuestions,
      snap.recognitionAttempts,
      snap.recognitionProgressByChallengeId ?? {}
    );
    expect(statusMap.get(target.id)?.isLatestCorrect).toBe(true);
    expect(statusMap.get(target.id)?.isSolved).toBe(false);

    await repo.toggleRecognitionSolved(target.id, true);
    snap = repo.getSnapshot();
    statusMap = buildChallengeStatusMap(
      snap.patternRecognitionQuestions,
      snap.recognitionAttempts,
      snap.recognitionProgressByChallengeId ?? {}
    );
    expect(statusMap.get(target.id)?.isSolved).toBe(true);

    // Reattempting a previously solved MCQ incorrectly preserves solved history while marking latest attempt incorrect
    await repo.recordRecognitionAttemptAsync({
      questionId: target.questionId ?? target.id,
      challengeId: target.id,
      expectedTopicPatternId: target.topicPatternId,
      guessedTopicId: target.topicId,
      guessedPatternId: wrongOpt.patternId,
      clientRequestId: "req-3",
    });
    snap = repo.getSnapshot();
    statusMap = buildChallengeStatusMap(
      snap.patternRecognitionQuestions,
      snap.recognitionAttempts,
      snap.recognitionProgressByChallengeId ?? {}
    );
    const st = statusMap.get(target.id)!;
    expect(st.attemptCount).toBe(3);
    expect(st.isAttempted).toBe(true);
    expect(st.isLatestIncorrect).toBe(true);
    expect(st.isLatestCorrect).toBe(false);
    expect(st.isSolved).toBe(true);

    // Accuracy uses total submitted attempts (1/3 = 33%) without inflating unique attempted (1)
    const breakdown = calculateDetailedRecognitionBreakdown(
      snap.recognitionAttempts,
      snap.patternRecognitionQuestions,
      snap.topics,
      snap.recognitionProgressByChallengeId ?? {},
      snap.patterns
    );
    expect(breakdown.totalAttempts).toBe(3);
    expect(breakdown.correctAttempts).toBe(1);
    expect(breakdown.overallAccuracyPercent).toBe(33);
    expect(breakdown.uniqueAttempted).toBe(1);
    expect(breakdown.latestIncorrectCount).toBe(1);
    expect(breakdown.solvedCount).toBe(1);

    const stats = calculateRecognitionStats(
      snap.recognitionAttempts,
      snap.topicPatterns,
      snap.topics,
      snap.patterns,
      snap.recognitionProgressByChallengeId ?? {}
    );
    expect(stats.totalAttempts).toBe(3);
    expect(stats.uniqueAttempted).toBe(1);
    expect(stats.solvedCount).toBe(1);
  });

  it("filters unattempted by default, maintains exact status math across all 6 statuses + combined filters, and resumes properly", async () => {
    const repo = new LocalDemoRepository({ persistToStorage: false });
    const snap0 = repo.getSnapshot();
    snap0.recognitionAttempts.length = 0;

    const arraysChallenges = snap0.patternRecognitionQuestions.filter(
      (q) => q.topicSlug === "arrays"
    );
    expect(arraysChallenges.length).toBeGreaterThanOrEqual(5);

    const qA = arraysChallenges[0];
    const qB = arraysChallenges[1];
    const qC = arraysChallenges[2];
    const wrongForB = qB.options.find((o) => o.patternId !== qB.correctPatternId)!;

    // qA correct + solved
    await repo.recordRecognitionAttemptAsync({
      questionId: qA.questionId ?? qA.id,
      challengeId: qA.id,
      expectedTopicPatternId: qA.topicPatternId,
      guessedTopicId: qA.topicId,
      guessedPatternId: qA.correctPatternId,
    });
    await repo.toggleRecognitionSolved(qA.id, true);

    // qB incorrect
    await repo.recordRecognitionAttemptAsync({
      questionId: qB.questionId ?? qB.id,
      challengeId: qB.id,
      expectedTopicPatternId: qB.topicPatternId,
      guessedTopicId: qB.topicId,
      guessedPatternId: wrongForB.patternId,
    });

    const snap = repo.getSnapshot();
    const statusMap = buildChallengeStatusMap(
      snap.patternRecognitionQuestions,
      snap.recognitionAttempts,
      snap.recognitionProgressByChallengeId ?? {}
    );

    const counts = calculateRecognitionStatusCounts({
      challenges: snap.patternRecognitionQuestions,
      statusMap,
      topicFilter: "arrays",
    });

    expect(counts.all).toBe(arraysChallenges.length);
    expect(counts.attempted).toBe(2);
    expect(counts.unattempted).toBe(counts.all - counts.attempted);
    expect(counts.correct + counts.incorrect).toBe(counts.attempted);
    expect(counts.solved).toBe(1);

    const unattemptedDeck = filterRecognitionChallenges({
      challenges: snap.patternRecognitionQuestions,
      statusMap,
      topicFilter: "arrays",
      statusFilter: "unattempted",
    });
    expect(unattemptedDeck.some((q) => q.id === qA.id)).toBe(false);
    expect(unattemptedDeck.some((q) => q.id === qB.id)).toBe(false);
    expect(unattemptedDeck.some((q) => q.id === qC.id)).toBe(true);

    // Resuming with preferred qC lands directly on qC instead of restarting at index 0
    const resumeIdx = pickResumeDeckIndex(unattemptedDeck, qC.id, 0);
    expect(unattemptedDeck[resumeIdx]?.id).toBe(qC.id);

    // Combined Topic + Pattern filter
    const tpDeck = filterRecognitionChallenges({
      challenges: snap.patternRecognitionQuestions,
      statusMap,
      topicFilter: "arrays",
      patternId: qA.correctPatternId,
      statusFilter: "solved",
    });
    expect(tpDeck.some((q) => q.id === qA.id)).toBe(true);

    // Algorithms & Advanced group filter matches non-core topics
    const advDeck = filterRecognitionChallenges({
      challenges: snap.patternRecognitionQuestions,
      statusMap,
      topicFilter: "algorithms-advanced",
      statusFilter: "unattempted",
    });
    expect(advDeck.length).toBeGreaterThan(20);
  });

  it("enforces additive migration 011, RLS isolation, and non-anonymous grants", () => {
    const mig011Path = path.resolve(
      __dirname,
      "../supabase/migrations/011_recognition_persistence_and_sessions.sql"
    );
    const sql = fs.readFileSync(mig011Path, "utf8");

    expect(sql).toContain("CREATE UNIQUE INDEX IF NOT EXISTS idx_ra_user_client_request");
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.user_recognition_progress");
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.recognition_sessions");
    expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
    expect(sql).toContain("auth.uid() = user_id");
    expect(sql).toContain("REVOKE ALL ON public.user_recognition_progress FROM anon");
    expect(sql).toContain("REVOKE ALL ON public.recognition_sessions FROM anon");
    expect(sql).not.toMatch(/DROP TABLE|TRUNCATE|DELETE FROM public\.recognition_attempts/i);
  });
});
