import { hasDuplicateQuestion } from "@/domain/progress";
import type {
  CurationTargets,
  ExternalPlatformProfile,
  NewQuestionInput,
  ProgressStatus,
  Question,
  RecognitionAttempt,
  RecognitionSessionState,
  UserQuestionProgress,
  UserRecognitionProgress,
} from "@/domain/types";
import { enrichQuestionsAndCompanies } from "@/lib/curriculum/enrichQuestions";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { buildPatternRecognitionQuestions } from "@/lib/seed/patternRecognition";
import {
  SEED_ASSIGNMENTS,
  SEED_DEMO_PROGRESS,
  SEED_QUESTIONS,
  SEED_RECOGNITION_ATTEMPTS,
} from "@/lib/seed/questions";
import type { DsaRepository, DsaSnapshot } from "./types";

const STORAGE_KEY = "dsa_nexus_local_demo_v1";
const DEMO_USER_ID = "demo-owner";

export function createInitialSeedSnapshot(): DsaSnapshot {
  const enriched = enrichQuestionsAndCompanies({
    questions: structuredClone(SEED_QUESTIONS),
  });
  return {
    topics: structuredClone(SEED_TOPICS),
    patterns: structuredClone(SEED_PATTERNS),
    topicPatterns: structuredClone(SEED_TOPIC_PATTERNS),
    questions: enriched.questions,
    assignments: structuredClone(SEED_ASSIGNMENTS),
    companies: enriched.companies,
    patternRecognitionQuestions: buildPatternRecognitionQuestions({
      topics: SEED_TOPICS,
      patterns: SEED_PATTERNS,
      topicPatterns: SEED_TOPIC_PATTERNS,
    }),
    progressByQuestionId: structuredClone(SEED_DEMO_PROGRESS),
    patternMasteryByTopicPatternId: {},
    recognitionAttempts: structuredClone(SEED_RECOGNITION_ATTEMPTS),
    recognitionProgressByChallengeId: {},
    recognitionSessionsByScope: {},
    externalProfiles: [],
    curationTargets: {
      leetcodePerPattern: 12,
      codeforcesPerPattern: 7,
    },
  };
}

/**
 * Milestone 1 Local Demo Repository.
 * Persists user-specific demo state in browser localStorage when available,
 * and falls back to in-memory seed data on the server / in unit tests.
 */
export class LocalDemoRepository implements DsaRepository {
  private snapshot: DsaSnapshot;
  private readonly persistToStorage: boolean;

  constructor(options?: { persistToStorage?: boolean; initialSnapshot?: DsaSnapshot }) {
    this.persistToStorage = options?.persistToStorage ?? typeof window !== "undefined";
    this.snapshot = options?.initialSnapshot ?? this.loadInitial();
  }

  private loadInitial(): DsaSnapshot {
    if (this.persistToStorage && typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as DsaSnapshot;
          if (parsed && Array.isArray(parsed.topics) && Array.isArray(parsed.questions)) {
            if (!Array.isArray(parsed.patternRecognitionQuestions)) {
              parsed.patternRecognitionQuestions = buildPatternRecognitionQuestions({
                topics: parsed.topics,
                patterns: parsed.patterns ?? SEED_PATTERNS,
                topicPatterns: parsed.topicPatterns ?? SEED_TOPIC_PATTERNS,
              });
            }
            if (!Array.isArray(parsed.companies) || parsed.companies.length === 0) {
              const enriched = enrichQuestionsAndCompanies({ questions: parsed.questions });
              parsed.questions = enriched.questions;
              parsed.companies = enriched.companies;
            }
            return parsed;
          }
        }
      } catch {
        // Ignore malformed localStorage and fall back to seed
      }
    }
    return createInitialSeedSnapshot();
  }

  private save(): void {
    if (this.persistToStorage && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.snapshot));
      } catch {
        // Ignore quota errors
      }
    }
  }

  getSnapshot(): DsaSnapshot {
    return this.snapshot;
  }

  updateQuestionProgress(
    questionId: string,
    patch: {
      status?: ProgressStatus;
      personalNotes?: string;
      mistakes?: string;
      personalApproach?: string;
      personalSolution?: string;
      solutionLanguage?: string;
      keyTakeaways?: string;
      revisionDueAt?: string | null;
      incrementAttempt?: boolean;
    }
  ): DsaSnapshot {
    const existing = this.snapshot.progressByQuestionId[questionId] ?? {
      userId: DEMO_USER_ID,
      questionId,
      status: "not_started" as ProgressStatus,
      attempts: 0,
      personalNotes: "",
      mistakes: "",
      personalApproach: "",
      personalSolution: "",
      solutionLanguage: "cpp",
      keyTakeaways: "",
      solvedAt: null,
      revisionDueAt: null,
      updatedAt: new Date().toISOString(),
    };

    const nextStatus = patch.status ?? existing.status;
    const now = new Date().toISOString();

    let solvedAt = existing.solvedAt ?? null;
    if (nextStatus === "solved" && !solvedAt) {
      solvedAt = now;
    } else if (nextStatus !== "solved") {
      solvedAt = null;
    }

    const updated: UserQuestionProgress = {
      ...existing,
      status: nextStatus,
      attempts: patch.incrementAttempt ? existing.attempts + 1 : existing.attempts,
      personalNotes: patch.personalNotes ?? existing.personalNotes,
      mistakes: patch.mistakes ?? existing.mistakes,
      personalApproach: patch.personalApproach ?? existing.personalApproach ?? "",
      personalSolution: patch.personalSolution ?? existing.personalSolution ?? "",
      solutionLanguage: patch.solutionLanguage ?? existing.solutionLanguage ?? "cpp",
      keyTakeaways: patch.keyTakeaways ?? existing.keyTakeaways ?? "",
      revisionDueAt:
        patch.revisionDueAt !== undefined ? patch.revisionDueAt : existing.revisionDueAt,
      solvedAt,
      updatedAt: now,
    };

    this.snapshot = {
      ...this.snapshot,
      progressByQuestionId: {
        ...this.snapshot.progressByQuestionId,
        [questionId]: updated,
      },
    };
    this.save();
    return this.snapshot;
  }

  addQuestion(input: NewQuestionInput): { snapshot: DsaSnapshot; error?: string } {
    if (!input.title.trim() || !input.platformProblemId.trim() || !input.canonicalUrl.trim()) {
      return {
        snapshot: this.snapshot,
        error: "Title, platform problem ID, and canonical URL are required.",
      };
    }

    try {
      const parsed = new URL(input.canonicalUrl.trim());
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return { snapshot: this.snapshot, error: "Canonical URL must start with http:// or https://." };
      }
    } catch {
      return { snapshot: this.snapshot, error: "Please enter a valid canonical problem URL." };
    }

    if (hasDuplicateQuestion(this.snapshot.questions, input.platform, input.platformProblemId)) {
      return {
        snapshot: this.snapshot,
        error: `A ${input.platform} question with problem ID "${input.platformProblemId.trim()}" already exists.`,
      };
    }

    const id = `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newQuestion: Question = {
      id,
      title: input.title.trim(),
      platform: input.platform,
      platformProblemId: input.platformProblemId.trim(),
      canonicalUrl: input.canonicalUrl.trim(),
      difficulty: input.difficulty,
      codeforcesRating: input.platform === "codeforces" ? input.codeforcesRating ?? null : null,
      learningObjective: input.learningObjective.trim() || "Practice core pattern recognition and edge cases.",
      estimatedMinutes: input.estimatedMinutes ?? 20,
      submissionFormat: input.submissionFormat,
      companies: input.companyAttribution?.companyName.trim()
        ? [
            {
              companyId: `c-${input.companyAttribution.companyName.trim().toLowerCase().replace(/\s+/g, "-")}`,
              companyName: input.companyAttribution.companyName.trim(),
              evidenceSourceUrl: input.companyAttribution.evidenceSourceUrl.trim(),
              evidenceType: input.companyAttribution.evidenceType.trim() || "User-provided source",
              verificationStatus: input.companyAttribution.verificationStatus,
              dateChecked: new Date().toISOString().slice(0, 10),
            },
          ]
        : [],
      isPublished: true,
      isCustom: Boolean(input.isCustom),
    };

    const existingInTp = this.snapshot.assignments.filter(
      (a) => a.topicPatternId === input.primaryTopicPatternId
    ).length;

    const newAssignments = [
      {
        questionId: id,
        topicPatternId: input.primaryTopicPatternId,
        isPrimary: true,
        progressionOrder: existingInTp + 1,
      },
      ...input.secondaryTopicPatternIds
        .filter((tpId) => tpId !== input.primaryTopicPatternId)
        .map((tpId) => ({
          questionId: id,
          topicPatternId: tpId,
          isPrimary: false,
          progressionOrder:
            this.snapshot.assignments.filter((a) => a.topicPatternId === tpId).length + 1,
        })),
    ];

    this.snapshot = {
      ...this.snapshot,
      questions: [...this.snapshot.questions, newQuestion],
      assignments: [...this.snapshot.assignments, ...newAssignments],
    };
    this.save();
    return { snapshot: this.snapshot };
  }

  deleteQuestion(questionId: string): DsaSnapshot {
    const nextProgress = { ...this.snapshot.progressByQuestionId };
    delete nextProgress[questionId];

    this.snapshot = {
      ...this.snapshot,
      questions: this.snapshot.questions.filter((q) => q.id !== questionId),
      assignments: this.snapshot.assignments.filter((a) => a.questionId !== questionId),
      progressByQuestionId: nextProgress,
      recognitionAttempts: this.snapshot.recognitionAttempts.filter(
        (r) => r.questionId !== questionId
      ),
    };
    this.save();
    return this.snapshot;
  }

  recordRecognitionAttempt(params: {
    questionId: string;
    challengeId?: string | null;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride?: boolean;
    sessionId?: string | null;
    clientRequestId?: string | null;
  }): { snapshot: DsaSnapshot; attempt: RecognitionAttempt } {
    if (params.clientRequestId) {
      const existingDup = this.snapshot.recognitionAttempts.find(
        (a) => a.clientRequestId === params.clientRequestId
      );
      if (existingDup) {
        return { snapshot: this.snapshot, attempt: existingDup };
      }
    }

    const expectedTp = this.snapshot.topicPatterns.find(
      (tp) => tp.id === params.expectedTopicPatternId
    );
    const challenge = params.challengeId
      ? this.snapshot.patternRecognitionQuestions.find((c) => c.id === params.challengeId)
      : this.snapshot.patternRecognitionQuestions.find(
          (c) => c.id === params.questionId || c.questionId === params.questionId
        );
    const isCorrect =
      typeof params.isCorrectOverride === "boolean"
        ? params.isCorrectOverride
        : challenge
          ? challenge.correctPatternId === params.guessedPatternId ||
            challenge.options.some(
              (o) =>
                o.patternId === params.guessedPatternId &&
                o.patternName === challenge.correctPatternName
            )
          : Boolean(
              expectedTp &&
                expectedTp.topicId === params.guessedTopicId &&
                expectedTp.patternId === params.guessedPatternId
            );

    const cid = challenge?.id ?? params.challengeId ?? params.questionId;
    const prevProg = (this.snapshot.recognitionProgressByChallengeId ?? {})[cid];
    const priorAttemptsCount = this.snapshot.recognitionAttempts.filter(
      (a) => (a.challengeId ?? a.questionId) === cid
    ).length;
    const attemptNumber = Math.max(priorAttemptsCount, prevProg?.attemptCount ?? 0) + 1;
    const now = new Date().toISOString();

    const attempt: RecognitionAttempt = {
      id: `ra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: DEMO_USER_ID,
      questionId: params.questionId,
      challengeId: challenge?.id ?? params.challengeId ?? null,
      expectedTopicPatternId: params.expectedTopicPatternId,
      guessedTopicId: params.guessedTopicId,
      guessedPatternId: params.guessedPatternId,
      isCorrect,
      attemptNumber,
      sessionId: params.sessionId ?? null,
      clientRequestId: params.clientRequestId ?? null,
      attemptedAt: now,
    };

    const nextProgress: UserRecognitionProgress = {
      userId: DEMO_USER_ID,
      challengeId: cid,
      questionId: challenge?.questionId ?? null,
      topicId: challenge?.topicId ?? params.guessedTopicId,
      topicPatternId: params.expectedTopicPatternId,
      attemptCount: attemptNumber,
      correctCount: (prevProg?.correctCount ?? 0) + (isCorrect ? 1 : 0),
      latestGuessedPatternId: params.guessedPatternId,
      latestIsCorrect: isCorrect,
      lastAttemptedAt: now,
      isSolved: prevProg?.isSolved ?? false,
      solvedAt: prevProg?.solvedAt ?? null,
      updatedAt: now,
    };

    this.snapshot = {
      ...this.snapshot,
      recognitionAttempts: [attempt, ...this.snapshot.recognitionAttempts],
      recognitionProgressByChallengeId: {
        ...(this.snapshot.recognitionProgressByChallengeId ?? {}),
        [cid]: nextProgress,
      },
    };
    this.save();
    return { snapshot: this.snapshot, attempt };
  }

  async recordRecognitionAttemptAsync(params: {
    questionId: string;
    challengeId?: string | null;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride?: boolean;
    sessionId?: string | null;
    clientRequestId?: string | null;
  }): Promise<{ snapshot: DsaSnapshot; attempt: RecognitionAttempt; ok: boolean; error?: string }> {
    const res = this.recordRecognitionAttempt(params);
    return { ...res, ok: true };
  }

  async toggleRecognitionSolved(
    challengeId: string,
    isSolved: boolean
  ): Promise<{ snapshot: DsaSnapshot; ok: boolean; error?: string }> {
    const challenge = this.snapshot.patternRecognitionQuestions.find((c) => c.id === challengeId);
    const prev = (this.snapshot.recognitionProgressByChallengeId ?? {})[challengeId];
    const now = new Date().toISOString();
    const next: UserRecognitionProgress = {
      userId: DEMO_USER_ID,
      challengeId,
      questionId: prev?.questionId ?? challenge?.questionId ?? null,
      topicId: prev?.topicId ?? challenge?.topicId ?? "",
      topicPatternId: prev?.topicPatternId ?? challenge?.topicPatternId ?? "",
      attemptCount: prev?.attemptCount ?? 0,
      correctCount: prev?.correctCount ?? 0,
      latestGuessedPatternId: prev?.latestGuessedPatternId ?? null,
      latestIsCorrect: prev?.latestIsCorrect ?? null,
      lastAttemptedAt: prev?.lastAttemptedAt ?? null,
      isSolved,
      solvedAt: isSolved ? now : null,
      updatedAt: now,
    };

    this.snapshot = {
      ...this.snapshot,
      recognitionProgressByChallengeId: {
        ...(this.snapshot.recognitionProgressByChallengeId ?? {}),
        [challengeId]: next,
      },
    };
    this.save();
    return { snapshot: this.snapshot, ok: true };
  }

  async saveRecognitionSession(
    session: Omit<RecognitionSessionState, "userId" | "updatedAt">
  ): Promise<{ snapshot: DsaSnapshot; ok: boolean; error?: string }> {
    const now = new Date().toISOString();
    const full: RecognitionSessionState = {
      ...session,
      userId: DEMO_USER_ID,
      updatedAt: now,
    };
    this.snapshot = {
      ...this.snapshot,
      recognitionSessionsByScope: {
        ...(this.snapshot.recognitionSessionsByScope ?? {}),
        [session.scopeKey]: full,
      },
    };
    this.save();
    return { snapshot: this.snapshot, ok: true };
  }

  saveExternalProfile(profile: ExternalPlatformProfile): DsaSnapshot {
    const filtered = this.snapshot.externalProfiles.filter(
      (p) => p.platform !== profile.platform
    );
    this.snapshot = {
      ...this.snapshot,
      externalProfiles: [...filtered, profile],
    };
    this.save();
    return this.snapshot;
  }

  updateCurationTargets(targets: CurationTargets): DsaSnapshot {
    this.snapshot = {
      ...this.snapshot,
      curationTargets: {
        leetcodePerPattern: Math.max(1, Math.min(50, targets.leetcodePerPattern)),
        codeforcesPerPattern: Math.max(1, Math.min(50, targets.codeforcesPerPattern)),
      },
    };
    this.save();
    return this.snapshot;
  }

  confirmPatternMastery(topicPatternId: string): DsaSnapshot {
    const now = new Date().toISOString();
    this.snapshot = {
      ...this.snapshot,
      patternMasteryByTopicPatternId: {
        ...(this.snapshot.patternMasteryByTopicPatternId ?? {}),
        [topicPatternId]: {
          topicPatternId,
          confirmationStatus: "confirmed",
          masteredAt: now,
          updatedAt: now,
        },
      },
    };
    this.save();
    return this.snapshot;
  }

  revokePatternMastery(topicPatternId: string): DsaSnapshot {
    const next = { ...(this.snapshot.patternMasteryByTopicPatternId ?? {}) };
    delete next[topicPatternId];
    this.snapshot = {
      ...this.snapshot,
      patternMasteryByTopicPatternId: next,
    };
    this.save();
    return this.snapshot;
  }

  resetDemoState(): DsaSnapshot {
    this.snapshot = createInitialSeedSnapshot();
    this.save();
    return this.snapshot;
  }
}
