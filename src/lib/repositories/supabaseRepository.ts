import type { SupabaseClient } from "@supabase/supabase-js";
import { hasDuplicateQuestion } from "@/domain/progress";
import type {
  Company,
  CurationTargets,
  ExternalPlatformProfile,
  NewQuestionInput,
  Pattern,
  PatternRecognitionQuestion,
  ProgressStatus,
  Question,
  QuestionPatternAssignment,
  RecognitionAttempt,
  RecognitionSessionState,
  RecognitionStatusFilter,
  Topic,
  TopicPattern,
  UserQuestionProgress,
  UserRecognitionProgress,
} from "@/domain/types";
import {
  enrichQuestionsAndCompanies,
  type RawCompanyRow,
  type RawQuestionCompanyRow,
  type RawRelatedQuestionRow,
} from "@/lib/curriculum/enrichQuestions";
import { fetchAllSupabaseRows } from "@/lib/supabase/paginate";
import { createInitialSeedSnapshot } from "./localDemoRepository";
import { packSolvedMeta, unpackSolvedMeta } from "./notesMeta";
import type { DsaRepository, DsaSnapshot } from "./types";

export interface DemoImportCandidate {
  localQuestionId: string;
  cloudQuestionId: string;
  title: string;
  platform: string;
  platformProblemId: string;
  progress: UserQuestionProgress;
}

/**
 * Pure helper to validate & deduplicate localStorage demo progress against cloud questions
 * and existing cloud user progress.
 */
export function prepareDemoImportCandidates(params: {
  demoSnapshot: DsaSnapshot;
  cloudQuestions: Question[];
  existingCloudProgress: Record<string, UserQuestionProgress>;
}): DemoImportCandidate[] {
  const { demoSnapshot, cloudQuestions, existingCloudProgress } = params;

  const cloudById = new Map(cloudQuestions.map((q) => [q.id, q]));
  const cloudByPlatformKey = new Map(
    cloudQuestions.map((q) => [
      `${q.platform}:${q.platformProblemId.trim().toLowerCase()}`,
      q,
    ])
  );
  const demoQuestionById = new Map(demoSnapshot.questions.map((q) => [q.id, q]));

  const candidates: DemoImportCandidate[] = [];

  for (const [localQId, prog] of Object.entries(demoSnapshot.progressByQuestionId)) {
    const hasMeaningfulProgress =
      prog.status !== "not_started" ||
      prog.attempts > 0 ||
      Boolean(prog.personalNotes.trim()) ||
      Boolean(prog.mistakes.trim()) ||
      Boolean(prog.revisionDueAt);

    if (!hasMeaningfulProgress) continue;

    // Match by exact ID or (platform, platformProblemId)
    let matchedCloud = cloudById.get(localQId);
    if (!matchedCloud) {
      const localQ = demoQuestionById.get(localQId);
      if (localQ) {
        matchedCloud = cloudByPlatformKey.get(
          `${localQ.platform}:${localQ.platformProblemId.trim().toLowerCase()}`
        );
      }
    }

    if (!matchedCloud) continue;
    // Skip if cloud already has progress for this question (avoid duplicates/overwrites)
    if (existingCloudProgress[matchedCloud.id]) continue;

    candidates.push({
      localQuestionId: localQId,
      cloudQuestionId: matchedCloud.id,
      title: matchedCloud.title,
      platform: matchedCloud.platform,
      platformProblemId: matchedCloud.platformProblemId,
      progress: prog,
    });
  }

  return candidates;
}

const CUSTOM_META_PREFIX = "\n\n<!--grabdsa_meta:";
const CUSTOM_META_SUFFIX = "-->";

function packCustomNotes(
  personalNotes: string,
  mistakes: string,
  revisionDueAt: string | null | undefined
): string {
  const cleanNotes = personalNotes.trimEnd();
  if (!mistakes.trim() && !revisionDueAt) {
    return personalNotes;
  }
  const meta = JSON.stringify({
    mistakes: mistakes || "",
    revisionDueAt: revisionDueAt || null,
  });
  return `${cleanNotes}${CUSTOM_META_PREFIX}${meta}${CUSTOM_META_SUFFIX}`;
}

export function unpackCustomNotes(raw: string | null | undefined): {
  personalNotes: string;
  mistakes: string;
  revisionDueAt: string | null;
} {
  const text = raw ?? "";
  const start = text.lastIndexOf(CUSTOM_META_PREFIX);
  const end = text.endsWith(CUSTOM_META_SUFFIX) ? text.length - CUSTOM_META_SUFFIX.length : -1;
  if (start === -1 || end === -1 || end <= start) {
    return { personalNotes: text, mistakes: "", revisionDueAt: null };
  }
  const jsonPart = text.slice(start + CUSTOM_META_PREFIX.length, end);
  try {
    const parsed = JSON.parse(jsonPart) as { mistakes?: string; revisionDueAt?: string | null };
    return {
      personalNotes: text.slice(0, start),
      mistakes: typeof parsed.mistakes === "string" ? parsed.mistakes : "",
      revisionDueAt:
        typeof parsed.revisionDueAt === "string" && parsed.revisionDueAt
          ? parsed.revisionDueAt.slice(0, 10)
          : null,
    };
  } catch {
    return { personalNotes: text, mistakes: "", revisionDueAt: null };
  }
}

function isMissingSchemaError(message: string | undefined): boolean {
  if (!message) return false;
  return (
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("PGRST204") ||
    message.includes("PGRST205") ||
    message.includes("42P01") ||
    message.includes("42703")
  );
}

interface LocalRecognitionBackup {
  solvedByChallengeId: Record<string, { isSolved: boolean; solvedAt: string | null }>;
  sessionsByScope: Record<string, RecognitionSessionState>;
}

function readLocalRecognitionBackup(userId: string): LocalRecognitionBackup {
  if (typeof window === "undefined") {
    return { solvedByChallengeId: {}, sessionsByScope: {} };
  }
  try {
    const raw = window.localStorage.getItem(`grabdsa_rec_state_${userId}`);
    if (!raw) return { solvedByChallengeId: {}, sessionsByScope: {} };
    const parsed = JSON.parse(raw) as Partial<LocalRecognitionBackup>;
    return {
      solvedByChallengeId: parsed.solvedByChallengeId ?? {},
      sessionsByScope: parsed.sessionsByScope ?? {},
    };
  } catch {
    return { solvedByChallengeId: {}, sessionsByScope: {} };
  }
}

function writeLocalRecognitionBackup(userId: string, backup: LocalRecognitionBackup): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`grabdsa_rec_state_${userId}`, JSON.stringify(backup));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeRevisionTimestamp(dateValue: string | null | undefined): string | null {
  if (!dateValue) return null;
  const trimmed = dateValue.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T00:00:00.000Z`;
  }
  return trimmed;
}

/**
 * Milestone 2 Cloud Repository backed by Supabase PostgreSQL + RLS.
 * Preserves the synchronous DsaRepository interface for UI reactivity while
 * persisting mutations asynchronously to Supabase using the authenticated user's ID.
 */
export class SupabaseRepository implements DsaRepository {
  private snapshot: DsaSnapshot;
  private readonly supabase: SupabaseClient;
  private readonly userId: string | null;
  private readonly isAdmin: boolean;
  private readonly onAsyncError?: (msg: string) => void;
  private readonly onSyncStart?: () => void;
  private readonly onSyncSuccess?: () => void;
  private readonly activeProgressWrites = new Set<string>();
  private readonly queuedProgressWrites = new Map<string, UserQuestionProgress>();

  constructor(options: {
    supabase: SupabaseClient;
    userId: string | null;
    isAdmin?: boolean;
    initialSnapshot?: DsaSnapshot;
    onAsyncError?: (msg: string) => void;
    onSyncStart?: () => void;
    onSyncSuccess?: () => void;
  }) {
    this.supabase = options.supabase;
    this.userId = options.userId;
    this.isAdmin = Boolean(options.isAdmin);
    this.onAsyncError = options.onAsyncError;
    this.onSyncStart = options.onSyncStart;
    this.onSyncSuccess = options.onSyncSuccess;
    this.snapshot = options.initialSnapshot ?? {
      ...createInitialSeedSnapshot(),
      progressByQuestionId: {},
      recognitionAttempts: [],
      recognitionProgressByChallengeId: {},
      recognitionSessionsByScope: {},
      externalProfiles: [],
    };
  }

  /**
   * Hydrates shared curriculum (public) and user-owned records (authenticated) from Supabase.
   */
  async hydrate(): Promise<DsaSnapshot> {
    const seed = createInitialSeedSnapshot();

    const [topicsRes, patternsRes, tpRes, questionsRes, assignRes, prqRes, compRes, qcRes, relRes] =
      await Promise.all([
        this.supabase.from("topics").select("*").order("display_order", { ascending: true }),
        this.supabase.from("patterns").select("*").order("name", { ascending: true }),
        this.supabase
          .from("topic_patterns")
          .select("*")
          .order("display_order", { ascending: true }),
        fetchAllSupabaseRows((from, to) =>
          this.supabase
            .from("questions")
            .select("*")
            .eq("is_published", true)
            .order("created_at", { ascending: true })
            .order("title", { ascending: true })
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          this.supabase
            .from("question_pattern_assignments")
            .select("*")
            .order("progression_order", { ascending: true })
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          this.supabase
            .from("pattern_recognition_questions")
            .select("*")
            .eq("is_published", true)
            .order("display_order", { ascending: true })
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          this.supabase
            .from("companies")
            .select("*")
            .order("name", { ascending: true })
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          this.supabase
            .from("question_companies")
            .select("*")
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          this.supabase
            .from("related_questions")
            .select("*")
            .order("id", { ascending: true })
            .range(from, to)
        ),
      ]);

    const curriculumErrors = [
      topicsRes.error && `topics: ${topicsRes.error.message}`,
      patternsRes.error && `patterns: ${patternsRes.error.message}`,
      tpRes.error && `topic_patterns: ${tpRes.error.message}`,
      questionsRes.error && `questions: ${questionsRes.error.message}`,
      assignRes.error && `question_pattern_assignments: ${assignRes.error.message}`,
    ].filter(Boolean);

    if (curriculumErrors.length > 0) {
      throw new Error(`Failed to load curriculum from Supabase (${curriculumErrors.join("; ")})`);
    }

    const dbHasCurriculum =
      (topicsRes.data?.length ?? 0) > 0 ||
      (patternsRes.data?.length ?? 0) > 0 ||
      (tpRes.data?.length ?? 0) > 0;

    const topics: Topic[] = dbHasCurriculum
      ? (topicsRes.data ?? []).map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        category: r.category,
        summary: r.summary,
        displayOrder: r.display_order,
      }))
      : seed.topics;

    const patterns: Pattern[] = dbHasCurriculum
      ? (patternsRes.data ?? []).map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        shortDescription: r.short_description,
      }))
      : seed.patterns;

    const topicPatterns: TopicPattern[] = dbHasCurriculum
      ? (tpRes.data ?? []).map((r) => ({
        id: r.id,
        topicId: r.topic_id,
        patternId: r.pattern_id,
        slug: r.slug,
        introduction: r.introduction,
        detailedExplanation: r.detailed_explanation,
        howItWorks: r.how_it_works,
        whenToUse: r.when_to_use,
        recognitionClues: r.recognition_clues ?? [],
        problemKeywords: r.problem_keywords ?? [],
        visualDryRun: r.visual_dry_run,
        stepByStepAlgorithm: r.step_by_step_algorithm ?? [],
        cppTemplate: r.cpp_template,
        timeComplexity: r.time_complexity,
        spaceComplexity: r.space_complexity,
        commonMistakes: r.common_mistakes ?? [],
        relatedPatternIds: r.related_pattern_ids ?? [],
        targetLeetcodeCount: r.target_leetcode_count,
        targetCodeforcesCount: r.target_codeforces_count,
        displayOrder: r.display_order,
      }))
      : seed.topicPatterns;

    const rawQuestions: Question[] = dbHasCurriculum
      ? (questionsRes.data ?? []).map((r) => ({
        id: r.id,
        questionNumber: typeof r.question_number === "number" ? r.question_number : undefined,
        title: r.title,
        platform: r.platform,
        platformProblemId: r.platform_problem_id,
        canonicalUrl: r.canonical_url,
        difficulty: r.difficulty,
        codeforcesRating: r.codeforces_rating,
        learningObjective: r.learning_objective,
        estimatedMinutes: r.estimated_minutes,
        submissionFormat: r.submission_format,
        tags: Array.isArray(r.tags) ? r.tags : undefined,
        isPremium: typeof r.is_premium === "boolean" ? r.is_premium : undefined,
        verificationStatus: r.verification_status ?? undefined,
        companies: [],
        isPublished: r.is_published,
      }))
      : seed.questions;
    const questions = [...rawQuestions];

    const assignments: QuestionPatternAssignment[] = dbHasCurriculum
      ? (assignRes.data ?? []).map((r) => ({
        questionId: r.question_id,
        topicPatternId: r.topic_pattern_id,
        isPrimary: r.is_primary,
        progressionOrder: r.progression_order,
      }))
      : seed.assignments;

    const topicById = new Map(topics.map((t) => [t.id, t]));
    const tpById = new Map(topicPatterns.map((tp) => [tp.id, tp]));
    const patternById = new Map(patterns.map((p) => [p.id, p]));
    const questionByUrl = new Map(questions.map((q) => [q.canonicalUrl, q]));

    let patternRecognitionQuestions: PatternRecognitionQuestion[] = [];
    if (!prqRes.error && prqRes.data && prqRes.data.length > 0) {
      patternRecognitionQuestions = prqRes.data.map((r) => {
        const topic = topicById.get(r.topic_id);
        const tp = tpById.get(r.topic_pattern_id);
        const correctPattern = tp ? patternById.get(tp.patternId) : undefined;
        const topicSlug = topic?.slug ?? "";
        const optionIds: string[] = Array.isArray(r.option_pattern_ids) ? r.option_pattern_ids : [];
        const options = optionIds
          .map((pid) => patternById.get(pid))
          .filter((p): p is Pattern => Boolean(p))
          .map((p) => ({
            patternId: p.id,
            patternSlug: p.slug,
            patternName: p.name,
          }));
        return {
          id: r.id,
          topicId: r.topic_id,
          topicSlug,
          topicName: topic?.name ?? "",
          topicPatternId: r.topic_pattern_id,
          topicPatternSlug: tp?.slug ?? "",
          correctPatternId: correctPattern?.id ?? "",
          correctPatternName: correctPattern?.name ?? tp?.slug ?? "",
          questionId: r.question_id ?? questionByUrl.get(r.canonical_url)?.id ?? null,
          title: r.title,
          platform: r.platform,
          canonicalUrl: r.canonical_url,
          difficulty:
            r.difficulty === "hard"
              ? "hard"
              : r.difficulty === "easy"
                ? "easy"
                : "medium",
          codeforcesRating: r.codeforces_rating,
          promptScenario: r.prompt_scenario,
          keySignals: r.key_signals ?? [],
          options,
          completeApproach: r.complete_approach,
          whyCorrect: r.why_correct ?? r.key_signals?.[0] ?? null,
          distractorNotes:
            r.distractor_notes && typeof r.distractor_notes === "object"
              ? r.distractor_notes
              : {},
          relatedConcepts: Array.isArray(r.related_concepts) ? r.related_concepts : [],
          questionStyle: r.question_style ?? null,
          timeComplexity: r.time_complexity,
          spaceComplexity: r.space_complexity,
          commonTrap: r.common_trap,
          displayOrder: r.display_order ?? 0,
        };
      });
    } else if (prqRes.error) {
      throw new Error(`Failed to load pattern recognition questions: ${prqRes.error.message}`);
    }

    const progressByQuestionId: Record<string, UserQuestionProgress> = {};
    const patternMasteryByTopicPatternId: Record<string, import("@/domain/types").UserPatternMastery> = {};
    const recognitionProgressByChallengeId: Record<string, UserRecognitionProgress> = {};
    const recognitionSessionsByScope: Record<string, RecognitionSessionState> = {};
    let recognitionAttempts: RecognitionAttempt[] = [];
    let externalProfiles: ExternalPlatformProfile[] = [];
    let curationTargets: CurationTargets = {
      leetcodePerPattern: 12,
      codeforcesPerPattern: 7,
    };

    if (this.userId) {
      const [progRes, recRes, extRes, profRes, customRes, recProgRes, recSessRes] =
        await Promise.all([
          this.supabase
            .from("user_question_progress")
            .select("*")
            .eq("user_id", this.userId),
          this.supabase
            .from("recognition_attempts")
            .select("*")
            .eq("user_id", this.userId)
            .order("attempted_at", { ascending: false }),
          this.supabase
            .from("external_platform_profiles")
            .select("*")
            .eq("user_id", this.userId),
          this.supabase
            .from("profiles")
            .select("target_leetcode_per_pattern, target_codeforces_per_pattern")
            .eq("id", this.userId)
            .maybeSingle(),
          this.supabase
            .from("user_custom_questions")
            .select("*")
            .eq("user_id", this.userId),
          this.supabase
            .from("user_recognition_progress")
            .select("*")
            .eq("user_id", this.userId),
          this.supabase
            .from("recognition_sessions")
            .select("*")
            .eq("user_id", this.userId),
        ]);

      for (const row of progRes.data ?? []) {
        const metaUnpacked = unpackSolvedMeta(row.personal_notes);
        progressByQuestionId[row.question_id] = {
          userId: row.user_id,
          questionId: row.question_id,
          status: row.status,
          attempts: row.attempts,
          personalNotes: metaUnpacked.personalNotes,
          mistakes: row.mistakes,
          personalApproach:
            typeof row.personal_approach === "string" && row.personal_approach.length > 0
              ? row.personal_approach
              : (metaUnpacked.extra.personalApproach ?? ""),
          personalSolution:
            typeof row.personal_solution === "string" && row.personal_solution.length > 0
              ? row.personal_solution
              : (metaUnpacked.extra.personalSolution ?? ""),
          solutionLanguage:
            typeof row.solution_language === "string" && row.solution_language.length > 0
              ? row.solution_language
              : (metaUnpacked.extra.solutionLanguage ?? "cpp"),
          keyTakeaways:
            typeof row.key_takeaways === "string" && row.key_takeaways.length > 0
              ? row.key_takeaways
              : (metaUnpacked.extra.keyTakeaways ?? ""),
          solvedAt: row.solved_at,
          revisionDueAt: row.revision_due_at ? String(row.revision_due_at).slice(0, 10) : null,
          updatedAt: row.updated_at,
        };
      }

      const challengeById = new Map(patternRecognitionQuestions.map((c) => [c.id, c]));
      const challengeByQAndTp = new Map(
        patternRecognitionQuestions
          .filter((c) => Boolean(c.questionId))
          .map((c) => [`${c.questionId}::${c.topicPatternId}`, c])
      );
      const challengeByQId = new Map(
        patternRecognitionQuestions
          .filter((c) => Boolean(c.questionId))
          .map((c) => [c.questionId as string, c])
      );

      recognitionAttempts = (recRes.data ?? []).map((r) => {
        const mappedChallenge =
          (r.challenge_id ? challengeById.get(r.challenge_id) : undefined) ??
          (r.question_id
            ? challengeByQAndTp.get(`${r.question_id}::${r.expected_topic_pattern_id}`) ??
              challengeByQId.get(r.question_id)
            : undefined);
        return {
          id: r.id,
          userId: r.user_id,
          questionId: r.question_id ?? mappedChallenge?.id ?? "",
          challengeId: r.challenge_id ?? mappedChallenge?.id ?? null,
          expectedTopicPatternId: r.expected_topic_pattern_id,
          guessedTopicId: r.guessed_topic_id,
          guessedPatternId: r.guessed_pattern_id,
          isCorrect: r.is_correct,
          attemptNumber: typeof r.attempt_number === "number" ? r.attempt_number : 1,
          sessionId: r.session_id ?? null,
          clientRequestId: r.client_request_id ?? null,
          attemptedAt: r.attempted_at,
        };
      });

      const hasRecProgTable = !recProgRes.error;
      if (hasRecProgTable) {
        for (const rp of recProgRes.data ?? []) {
          recognitionProgressByChallengeId[rp.challenge_id] = {
            userId: rp.user_id,
            challengeId: rp.challenge_id,
            questionId: rp.question_id ?? null,
            topicId: rp.topic_id,
            topicPatternId: rp.topic_pattern_id,
            attemptCount: rp.attempt_count ?? 0,
            correctCount: rp.correct_count ?? 0,
            latestGuessedPatternId: rp.latest_guessed_pattern_id ?? null,
            latestIsCorrect: typeof rp.latest_is_correct === "boolean" ? rp.latest_is_correct : null,
            lastAttemptedAt: rp.last_attempted_at ?? null,
            isSolved: Boolean(rp.is_solved),
            solvedAt: rp.solved_at ?? null,
            updatedAt: rp.updated_at,
          };
        }
      }

      // Synthesize/fill progress from recognition_attempts if summary rows are missing
      const localBackup = readLocalRecognitionBackup(this.userId);
      const ascAttempts = [...recognitionAttempts].sort(
        (a, b) => new Date(a.attemptedAt).getTime() - new Date(b.attemptedAt).getTime()
      );
      for (const att of ascAttempts) {
        const cid = att.challengeId ?? att.questionId;
        if (!cid) continue;
        const ch = challengeById.get(cid);
        const existing = recognitionProgressByChallengeId[cid];
        if (existing) continue;
        const solvedMeta = localBackup.solvedByChallengeId[cid];
        const matchingForCid = ascAttempts.filter((x) => (x.challengeId ?? x.questionId) === cid);
        const latest = matchingForCid[matchingForCid.length - 1];
        recognitionProgressByChallengeId[cid] = {
          userId: this.userId,
          challengeId: cid,
          questionId: ch?.questionId ?? att.questionId ?? null,
          topicId: ch?.topicId ?? att.guessedTopicId,
          topicPatternId: att.expectedTopicPatternId,
          attemptCount: matchingForCid.length,
          correctCount: matchingForCid.filter((x) => x.isCorrect).length,
          latestGuessedPatternId: latest?.guessedPatternId ?? null,
          latestIsCorrect: latest?.isCorrect ?? null,
          lastAttemptedAt: latest?.attemptedAt ?? null,
          isSolved: Boolean(solvedMeta?.isSolved),
          solvedAt: solvedMeta?.solvedAt ?? null,
          updatedAt: latest?.attemptedAt ?? new Date().toISOString(),
        };
      }

      if (!hasRecProgTable) {
        for (const [cid, solvedMeta] of Object.entries(localBackup.solvedByChallengeId)) {
          if (solvedMeta.isSolved && !recognitionProgressByChallengeId[cid]) {
            const ch = challengeById.get(cid);
            if (!ch) continue;
            recognitionProgressByChallengeId[cid] = {
              userId: this.userId,
              challengeId: cid,
              questionId: ch.questionId ?? null,
              topicId: ch.topicId,
              topicPatternId: ch.topicPatternId,
              attemptCount: 0,
              correctCount: 0,
              latestGuessedPatternId: null,
              latestIsCorrect: null,
              lastAttemptedAt: null,
              isSolved: true,
              solvedAt: solvedMeta.solvedAt,
              updatedAt: solvedMeta.solvedAt ?? new Date().toISOString(),
            };
          }
        }
      }

      if (!recSessRes.error) {
        for (const rs of recSessRes.data ?? []) {
          recognitionSessionsByScope[rs.scope_key] = {
            id: rs.id,
            userId: rs.user_id,
            scopeKey: rs.scope_key,
            selectedTopicSlug: rs.selected_topic_slug ?? "all",
            selectedPatternId: rs.selected_pattern_id ?? "all",
            statusFilter: (rs.status_filter ?? "unattempted") as RecognitionStatusFilter,
            difficultyFilter: rs.difficulty_filter ?? "all",
            shuffleMode: Boolean(rs.shuffle_mode),
            shuffleSeed: typeof rs.shuffle_seed === "number" ? rs.shuffle_seed : 2026,
            includeAttempted: Boolean(rs.include_attempted),
            questionSequence: Array.isArray(rs.question_sequence) ? rs.question_sequence : [],
            currentChallengeId: rs.current_challenge_id ?? null,
            currentPosition: typeof rs.current_position === "number" ? rs.current_position : 0,
            isCompleted: Boolean(rs.is_completed),
            updatedAt: rs.updated_at,
          };
        }
      } else {
        Object.assign(recognitionSessionsByScope, localBackup.sessionsByScope);
      }

      externalProfiles = (extRes.data ?? []).map((r) => ({
        platform: r.platform,
        handle: r.handle,
        profileUrl: r.profile_url,
        isVerified: r.is_verified,
        lastSyncedAt: r.last_synced_at,
        lastSyncMessage: r.last_sync_message ?? undefined,
      }));

      if (profRes.data) {
        curationTargets = {
          leetcodePerPattern: profRes.data.target_leetcode_per_pattern,
          codeforcesPerPattern: profRes.data.target_codeforces_per_pattern,
        };
      }

      // Include user's private custom questions
      for (const cq of customRes.data ?? []) {
        questions.push({
          id: cq.id,
          title: cq.title,
          platform: cq.platform,
          platformProblemId: cq.platform_problem_id,
          canonicalUrl: cq.canonical_url,
          difficulty: cq.difficulty,
          codeforcesRating: cq.codeforces_rating,
          learningObjective: cq.learning_objective,
          submissionFormat: "function_based",
          companies: [],
          isPublished: true,
          isCustom: true,
        });
        assignments.push({
          questionId: cq.id,
          topicPatternId: cq.topic_pattern_id,
          isPrimary: true,
          progressionOrder: 999,
        });
        const unpacked = unpackCustomNotes(cq.personal_notes);
        const solvedMeta = unpackSolvedMeta(unpacked.personalNotes);
        progressByQuestionId[cq.id] = {
          userId: cq.user_id,
          questionId: cq.id,
          status: cq.status,
          attempts: 0,
          personalNotes: solvedMeta.personalNotes,
          mistakes: unpacked.mistakes,
          personalApproach: solvedMeta.extra.personalApproach ?? "",
          personalSolution: solvedMeta.extra.personalSolution ?? "",
          solutionLanguage: solvedMeta.extra.solutionLanguage ?? "cpp",
          keyTakeaways: solvedMeta.extra.keyTakeaways ?? "",
          revisionDueAt: unpacked.revisionDueAt,
          solvedAt: cq.status === "solved" ? cq.updated_at : null,
          updatedAt: cq.updated_at,
        };
      }

      const masteryRes = await this.supabase
        .from("user_pattern_mastery")
        .select("*")
        .eq("user_id", this.userId);
      if (!masteryRes.error) {
        for (const row of masteryRes.data ?? []) {
          patternMasteryByTopicPatternId[row.topic_pattern_id] = {
            topicPatternId: row.topic_pattern_id,
            confirmationStatus: row.confirmation_status,
            masteredAt: row.mastered_at,
            updatedAt: row.updated_at,
          };
        }
      }
    }

    const enriched = enrichQuestionsAndCompanies({
      questions,
      dbCompanies: !compRes.error ? ((compRes.data ?? []) as RawCompanyRow[]) : undefined,
      dbQuestionCompanies: !qcRes.error ? ((qcRes.data ?? []) as RawQuestionCompanyRow[]) : undefined,
      dbRelatedQuestions: !relRes.error ? ((relRes.data ?? []) as RawRelatedQuestionRow[]) : undefined,
    });
    const finalCompanies: Company[] = enriched.companies;

    this.snapshot = {
      topics,
      patterns,
      topicPatterns,
      questions: enriched.questions,
      assignments,
      companies: finalCompanies,
      patternRecognitionQuestions,
      progressByQuestionId,
      patternMasteryByTopicPatternId,
      recognitionAttempts,
      recognitionProgressByChallengeId,
      recognitionSessionsByScope,
      externalProfiles,
      curationTargets,
    };

    return this.snapshot;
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
    if (!this.userId) {
      this.onAsyncError?.("Sign in to save personal progress.");
      return this.snapshot;
    }

    const existing = this.snapshot.progressByQuestionId[questionId] ?? {
      userId: this.userId,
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
    if (nextStatus === "solved" && !solvedAt) solvedAt = now;
    else if (nextStatus !== "solved") solvedAt = null;

    const updated: UserQuestionProgress = {
      ...existing,
      userId: this.userId,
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

    this.persistProgressWrite(questionId, updated);
    return this.snapshot;
  }

  private persistProgressWrite(questionId: string, updated: UserQuestionProgress): void {
    if (!this.userId) return;

    if (this.activeProgressWrites.has(questionId)) {
      this.queuedProgressWrites.set(questionId, updated);
      return;
    }

    this.activeProgressWrites.add(questionId);
    this.onSyncStart?.();

    const targetQuestion = this.snapshot.questions.find((q) => q.id === questionId);
    const executeWrite = async (): Promise<{ error: { message: string; code?: string } | null }> => {
      if (targetQuestion?.isCustom) {
        const packedNotes = packSolvedMeta(updated.personalNotes, {
          personalApproach: updated.personalApproach,
          personalSolution: updated.personalSolution,
          solutionLanguage: updated.solutionLanguage,
          keyTakeaways: updated.keyTakeaways,
        });
        const res = await this.supabase
          .from("user_custom_questions")
          .update({
            status: updated.status,
            personal_notes: packCustomNotes(packedNotes, updated.mistakes, updated.revisionDueAt),
          })
          .eq("id", questionId)
          .eq("user_id", this.userId);
        return { error: res.error };
      }

      const fullPayload = {
        user_id: this.userId,
        question_id: questionId,
        status: updated.status,
        attempts: updated.attempts,
        personal_notes: unpackSolvedMeta(updated.personalNotes).personalNotes,
        mistakes: updated.mistakes,
        personal_approach: updated.personalApproach ?? "",
        personal_solution: updated.personalSolution ?? "",
        solution_language: updated.solutionLanguage ?? "cpp",
        key_takeaways: updated.keyTakeaways ?? "",
        solved_at: updated.solvedAt,
        revision_due_at: normalizeRevisionTimestamp(updated.revisionDueAt),
      };

      const primary = await this.supabase
        .from("user_question_progress")
        .upsert(fullPayload, { onConflict: "user_id,question_id" });

      if (
        primary.error &&
        (primary.error.code === "42703" ||
          primary.error.code === "PGRST204" ||
          /personal_approach|personal_solution|solution_language|key_takeaways/i.test(
            primary.error.message
          ))
      ) {
        const fallbackRes = await this.supabase.from("user_question_progress").upsert(
          {
            user_id: this.userId,
            question_id: questionId,
            status: updated.status,
            attempts: updated.attempts,
            personal_notes: packSolvedMeta(updated.personalNotes, {
              personalApproach: updated.personalApproach,
              personalSolution: updated.personalSolution,
              solutionLanguage: updated.solutionLanguage,
              keyTakeaways: updated.keyTakeaways,
            }),
            mistakes: updated.mistakes,
            solved_at: updated.solvedAt,
            revision_due_at: normalizeRevisionTimestamp(updated.revisionDueAt),
          },
          { onConflict: "user_id,question_id" }
        );
        return { error: fallbackRes.error };
      }

      return { error: primary.error };
    };

    void executeWrite().then(
      ({ error }) => {
        this.activeProgressWrites.delete(questionId);
        const queued = this.queuedProgressWrites.get(questionId);
        if (queued) {
          this.queuedProgressWrites.delete(questionId);
          this.persistProgressWrite(questionId, queued);
          return;
        }
        if (error) {
          this.onAsyncError?.(error.message);
        } else {
          this.onSyncSuccess?.();
        }
      },
      (err: unknown) => {
        this.activeProgressWrites.delete(questionId);
        this.queuedProgressWrites.delete(questionId);
        this.onAsyncError?.(err instanceof Error ? err.message : "Failed to save progress.");
      }
    );
  }

  addQuestion(input: NewQuestionInput): { snapshot: DsaSnapshot; error?: string } {
    if (!this.userId) {
      return { snapshot: this.snapshot, error: "Please sign in to add questions." };
    }
    if (!input.title.trim() || !input.platformProblemId.trim() || !input.canonicalUrl.trim()) {
      return {
        snapshot: this.snapshot,
        error: "Title, platform problem ID, and canonical URL are required.",
      };
    }
    if (hasDuplicateQuestion(this.snapshot.questions, input.platform, input.platformProblemId)) {
      return {
        snapshot: this.snapshot,
        error: `A ${input.platform} question with ID "${input.platformProblemId.trim()}" already exists.`,
      };
    }

    // Regular users create private user_custom_questions; only admins can insert into shared questions
    const isPrivateCustom = input.isCustom || !this.isAdmin;
    const tempId = crypto.randomUUID();

    const newQuestion: Question = {
      id: tempId,
      title: input.title.trim(),
      platform: input.platform,
      platformProblemId: input.platformProblemId.trim(),
      canonicalUrl: input.canonicalUrl.trim(),
      difficulty: input.difficulty,
      codeforcesRating: input.platform === "codeforces" ? input.codeforcesRating ?? null : null,
      learningObjective: input.learningObjective.trim(),
      estimatedMinutes: input.estimatedMinutes ?? 20,
      submissionFormat: input.submissionFormat,
      companies: [],
      isPublished: true,
      isCustom: isPrivateCustom,
    };

    const newAssignment: QuestionPatternAssignment = {
      questionId: tempId,
      topicPatternId: input.primaryTopicPatternId,
      isPrimary: true,
      progressionOrder: 999,
    };

    this.snapshot = {
      ...this.snapshot,
      questions: [...this.snapshot.questions, newQuestion],
      assignments: [...this.snapshot.assignments, newAssignment],
    };

    if (isPrivateCustom) {
      void this.supabase
        .from("user_custom_questions")
        .insert({
          id: tempId,
          user_id: this.userId,
          topic_pattern_id: input.primaryTopicPatternId,
          title: newQuestion.title,
          platform: newQuestion.platform,
          platform_problem_id: newQuestion.platformProblemId,
          canonical_url: newQuestion.canonicalUrl,
          difficulty: newQuestion.difficulty,
          codeforces_rating: newQuestion.codeforcesRating,
          learning_objective: newQuestion.learningObjective,
        })
        .then(({ error }) => {
          if (error) this.onAsyncError?.(error.message);
        });
    } else {
      void this.supabase
        .from("questions")
        .insert({
          id: tempId,
          title: newQuestion.title,
          platform: newQuestion.platform,
          platform_problem_id: newQuestion.platformProblemId,
          canonical_url: newQuestion.canonicalUrl,
          difficulty: newQuestion.difficulty,
          codeforces_rating: newQuestion.codeforcesRating,
          learning_objective: newQuestion.learningObjective,
          estimated_minutes: newQuestion.estimatedMinutes,
          submission_format: newQuestion.submissionFormat,
          created_by: this.userId,
        })
        .then(({ error }) => {
          if (error) {
            this.onAsyncError?.(error.message);
            return;
          }
          void this.supabase.from("question_pattern_assignments").insert({
            question_id: tempId,
            topic_pattern_id: input.primaryTopicPatternId,
            is_primary: true,
            progression_order: 999,
          });
        });
    }

    return { snapshot: this.snapshot };
  }

  deleteQuestion(questionId: string): DsaSnapshot {
    if (!this.userId) return this.snapshot;
    const target = this.snapshot.questions.find((q) => q.id === questionId);
    if (!target) return this.snapshot;

    if (!target.isCustom && !this.isAdmin) {
      this.onAsyncError?.("Only administrators can delete shared curriculum questions.");
      return this.snapshot;
    }

    const nextProgress = { ...this.snapshot.progressByQuestionId };
    delete nextProgress[questionId];

    this.snapshot = {
      ...this.snapshot,
      questions: this.snapshot.questions.filter((q) => q.id !== questionId),
      assignments: this.snapshot.assignments.filter((a) => a.questionId !== questionId),
      progressByQuestionId: nextProgress,
    };

    if (target.isCustom) {
      void this.supabase
        .from("user_custom_questions")
        .delete()
        .eq("id", questionId)
        .eq("user_id", this.userId)
        .then(({ error }) => {
          if (error) this.onAsyncError?.(error.message);
        });
    } else if (this.isAdmin) {
      void this.supabase
        .from("questions")
        .delete()
        .eq("id", questionId)
        .then(({ error }) => {
          if (error) this.onAsyncError?.(error.message);
        });
    }

    return this.snapshot;
  }

  private buildAttemptAndOptimisticState(params: {
    questionId: string;
    challengeId?: string | null;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride?: boolean;
    sessionId?: string | null;
    clientRequestId?: string | null;
  }) {
    if (params.clientRequestId) {
      const dup = this.snapshot.recognitionAttempts.find(
        (a) => a.clientRequestId === params.clientRequestId
      );
      if (dup) {
        return { attempt: dup, deduplicated: true as const };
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
      id: crypto.randomUUID(),
      userId: this.userId ?? "anonymous",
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
      userId: this.userId ?? "anonymous",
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

    return { attempt, nextProgress, challenge, deduplicated: false as const };
  }

  private async persistRecognitionAttemptToDb(
    attempt: RecognitionAttempt,
    nextProgress: UserRecognitionProgress,
    challenge: PatternRecognitionQuestion | undefined
  ): Promise<{ ok: boolean; error?: string }> {
    if (!this.userId) return { ok: true };

    const isUuid = (val: string | null | undefined) =>
      Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

    const isExistingQuestion = this.snapshot.questions.some((q) => q.id === attempt.questionId);
    const resolvedQuestionId = isExistingQuestion
      ? attempt.questionId
      : isUuid(challenge?.questionId)
        ? (challenge?.questionId as string)
        : null;
    const resolvedChallengeId = isUuid(attempt.challengeId)
      ? (attempt.challengeId as string)
      : challenge && isUuid(challenge.id)
        ? challenge.id
        : null;

    if (!resolvedQuestionId && !resolvedChallengeId) {
      return { ok: false, error: "Challenge UUID could not be resolved for Supabase persistence." };
    }

    this.onSyncStart?.();
    const baseRow = {
      id: attempt.id,
      user_id: this.userId,
      question_id: resolvedQuestionId,
      ...(resolvedChallengeId ? { challenge_id: resolvedChallengeId } : {}),
      expected_topic_pattern_id: attempt.expectedTopicPatternId,
      guessed_topic_id: attempt.guessedTopicId,
      guessed_pattern_id: attempt.guessedPatternId,
      is_correct: attempt.isCorrect,
      attempted_at: attempt.attemptedAt,
    };

    const fullRow = {
      ...baseRow,
      attempt_number: attempt.attemptNumber ?? 1,
      ...(isUuid(attempt.sessionId) ? { session_id: attempt.sessionId } : {}),
      ...(attempt.clientRequestId ? { client_request_id: attempt.clientRequestId } : {}),
    };

    let { error } = await this.supabase.from("recognition_attempts").insert(fullRow);
    if (error && isMissingSchemaError(error.message)) {
      const retry = await this.supabase.from("recognition_attempts").insert(baseRow);
      error = retry.error;
    }

    if (error) {
      if (error.message.includes("duplicate key") || error.code === "23505") {
        this.onSyncSuccess?.();
        return { ok: true };
      }
      this.onAsyncError?.(error.message);
      return { ok: false, error: error.message };
    }

    if (resolvedChallengeId && isUuid(nextProgress.topicId) && isUuid(nextProgress.topicPatternId)) {
      const { error: progError } = await this.supabase.from("user_recognition_progress").upsert(
        {
          user_id: this.userId,
          challenge_id: resolvedChallengeId,
          question_id: resolvedQuestionId,
          topic_id: nextProgress.topicId,
          topic_pattern_id: nextProgress.topicPatternId,
          attempt_count: nextProgress.attemptCount,
          correct_count: nextProgress.correctCount,
          latest_guessed_pattern_id: isUuid(nextProgress.latestGuessedPatternId)
            ? nextProgress.latestGuessedPatternId
            : null,
          latest_is_correct: nextProgress.latestIsCorrect,
          last_attempted_at: nextProgress.lastAttemptedAt,
          is_solved: nextProgress.isSolved,
          solved_at: nextProgress.solvedAt,
        },
        { onConflict: "user_id,challenge_id" }
      );
      if (progError && !isMissingSchemaError(progError.message)) {
        this.onAsyncError?.(progError.message);
        return { ok: false, error: progError.message };
      }
    }

    this.onSyncSuccess?.();
    return { ok: true };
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
    const built = this.buildAttemptAndOptimisticState(params);
    if (!built.deduplicated && built.nextProgress && this.userId) {
      void this.persistRecognitionAttemptToDb(built.attempt, built.nextProgress, built.challenge);
    }
    return { snapshot: this.snapshot, attempt: built.attempt };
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
    const built = this.buildAttemptAndOptimisticState(params);
    if (built.deduplicated || !built.nextProgress) {
      return { snapshot: this.snapshot, attempt: built.attempt, ok: true };
    }
    const res = await this.persistRecognitionAttemptToDb(
      built.attempt,
      built.nextProgress,
      built.challenge
    );
    return { snapshot: this.snapshot, attempt: built.attempt, ok: res.ok, error: res.error };
  }

  async toggleRecognitionSolved(
    challengeId: string,
    isSolved: boolean
  ): Promise<{ snapshot: DsaSnapshot; ok: boolean; error?: string }> {
    if (!this.userId) {
      return { snapshot: this.snapshot, ok: false, error: "Sign in to save solved status." };
    }
    const challenge = this.snapshot.patternRecognitionQuestions.find((c) => c.id === challengeId);
    if (!challenge) {
      return { snapshot: this.snapshot, ok: false, error: "Challenge not found." };
    }

    const prev = (this.snapshot.recognitionProgressByChallengeId ?? {})[challengeId];
    const now = new Date().toISOString();
    const solvedAt = isSolved ? now : null;
    const next: UserRecognitionProgress = {
      userId: this.userId,
      challengeId,
      questionId: prev?.questionId ?? challenge.questionId ?? null,
      topicId: prev?.topicId ?? challenge.topicId,
      topicPatternId: prev?.topicPatternId ?? challenge.topicPatternId,
      attemptCount: prev?.attemptCount ?? 0,
      correctCount: prev?.correctCount ?? 0,
      latestGuessedPatternId: prev?.latestGuessedPatternId ?? null,
      latestIsCorrect: prev?.latestIsCorrect ?? null,
      lastAttemptedAt: prev?.lastAttemptedAt ?? null,
      isSolved,
      solvedAt,
      updatedAt: now,
    };

    this.snapshot = {
      ...this.snapshot,
      recognitionProgressByChallengeId: {
        ...(this.snapshot.recognitionProgressByChallengeId ?? {}),
        [challengeId]: next,
      },
    };

    // Always keep user-scoped local fallback updated cleanly
    const backup = readLocalRecognitionBackup(this.userId);
    backup.solvedByChallengeId[challengeId] = { isSolved, solvedAt };
    writeLocalRecognitionBackup(this.userId, backup);

    this.onSyncStart?.();
    const { error } = await this.supabase.from("user_recognition_progress").upsert(
      {
        user_id: this.userId,
        challenge_id: challengeId,
        question_id: next.questionId,
        topic_id: next.topicId,
        topic_pattern_id: next.topicPatternId,
        attempt_count: next.attemptCount,
        correct_count: next.correctCount,
        latest_guessed_pattern_id: next.latestGuessedPatternId,
        latest_is_correct: next.latestIsCorrect,
        last_attempted_at: next.lastAttemptedAt,
        is_solved: isSolved,
        solved_at: solvedAt,
      },
      { onConflict: "user_id,challenge_id" }
    );

    if (error) {
      if (isMissingSchemaError(error.message)) {
        this.onSyncSuccess?.();
        return { snapshot: this.snapshot, ok: true };
      }
      this.onAsyncError?.(error.message);
      return { snapshot: this.snapshot, ok: false, error: error.message };
    }

    this.onSyncSuccess?.();
    return { snapshot: this.snapshot, ok: true };
  }

  async saveRecognitionSession(
    session: Omit<RecognitionSessionState, "userId" | "updatedAt">
  ): Promise<{ snapshot: DsaSnapshot; ok: boolean; error?: string }> {
    if (!this.userId) {
      return { snapshot: this.snapshot, ok: false, error: "Sign in to save session state." };
    }
    const now = new Date().toISOString();
    const full: RecognitionSessionState = {
      ...session,
      userId: this.userId,
      updatedAt: now,
    };

    this.snapshot = {
      ...this.snapshot,
      recognitionSessionsByScope: {
        ...(this.snapshot.recognitionSessionsByScope ?? {}),
        [session.scopeKey]: full,
      },
    };

    const backup = readLocalRecognitionBackup(this.userId);
    backup.sessionsByScope[session.scopeKey] = full;
    writeLocalRecognitionBackup(this.userId, backup);

    const { error } = await this.supabase.from("recognition_sessions").upsert(
      {
        id: session.id,
        user_id: this.userId,
        scope_key: session.scopeKey,
        selected_topic_slug: session.selectedTopicSlug,
        selected_pattern_id: session.selectedPatternId,
        status_filter: session.statusFilter,
        difficulty_filter: session.difficultyFilter,
        shuffle_mode: session.shuffleMode,
        shuffle_seed: session.shuffleSeed,
        include_attempted: session.includeAttempted,
        question_sequence: session.questionSequence,
        current_challenge_id: session.currentChallengeId,
        current_position: session.currentPosition,
        is_completed: session.isCompleted,
      },
      { onConflict: "user_id,scope_key" }
    );

    if (error && !isMissingSchemaError(error.message)) {
      return { snapshot: this.snapshot, ok: false, error: error.message };
    }
    return { snapshot: this.snapshot, ok: true };
  }

  saveExternalProfile(profile: ExternalPlatformProfile): DsaSnapshot {
    if (!this.userId) return this.snapshot;
    const filtered = this.snapshot.externalProfiles.filter(
      (p) => p.platform !== profile.platform
    );
    this.snapshot = {
      ...this.snapshot,
      externalProfiles: [...filtered, profile],
    };

    this.onSyncStart?.();
    void this.supabase
      .from("external_platform_profiles")
      .upsert(
        {
          user_id: this.userId,
          platform: profile.platform,
          handle: profile.handle,
          profile_url: profile.profileUrl,
          is_verified: profile.isVerified,
          last_synced_at: profile.lastSyncedAt,
          last_sync_message: profile.lastSyncMessage ?? null,
        },
        { onConflict: "user_id,platform" }
      )
      .then(({ error }) => {
        if (error) this.onAsyncError?.(error.message);
        else this.onSyncSuccess?.();
      });

    return this.snapshot;
  }

  updateCurationTargets(targets: CurationTargets): DsaSnapshot {
    const clamped: CurationTargets = {
      leetcodePerPattern: Math.max(1, Math.min(50, targets.leetcodePerPattern)),
      codeforcesPerPattern: Math.max(1, Math.min(50, targets.codeforcesPerPattern)),
    };
    this.snapshot = {
      ...this.snapshot,
      curationTargets: clamped,
    };

    if (this.userId) {
      this.onSyncStart?.();
      void this.supabase
        .from("profiles")
        .update({
          target_leetcode_per_pattern: clamped.leetcodePerPattern,
          target_codeforces_per_pattern: clamped.codeforcesPerPattern,
        })
        .eq("id", this.userId)
        .then(({ error }) => {
          if (error) this.onAsyncError?.(error.message);
          else this.onSyncSuccess?.();
        });
    }

    return this.snapshot;
  }

  async importDemoCandidates(candidates: DemoImportCandidate[]): Promise<DsaSnapshot> {
    if (!this.userId || candidates.length === 0) return this.snapshot;

    const rows = candidates.map((c) => ({
      user_id: this.userId!,
      question_id: c.cloudQuestionId,
      status: c.progress.status,
      attempts: c.progress.attempts,
      personal_notes: c.progress.personalNotes,
      mistakes: c.progress.mistakes,
      solved_at: c.progress.solvedAt ?? null,
      revision_due_at: c.progress.revisionDueAt || null,
    }));

    const { error } = await this.supabase
      .from("user_question_progress")
      .upsert(rows, { onConflict: "user_id,question_id", ignoreDuplicates: true });

    if (error) {
      this.onAsyncError?.(error.message);
      return this.snapshot;
    }

    return this.hydrate();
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

    if (this.userId) {
      void this.supabase
        .from("user_pattern_mastery")
        .upsert(
          {
            user_id: this.userId,
            topic_pattern_id: topicPatternId,
            confirmation_status: "confirmed",
            mastered_at: now,
          },
          { onConflict: "user_id,topic_pattern_id" }
        )
        .then(({ error }) => {
          if (error) this.onAsyncError?.(error.message);
        });
    }

    return this.snapshot;
  }

  revokePatternMastery(topicPatternId: string): DsaSnapshot {
    const next = { ...(this.snapshot.patternMasteryByTopicPatternId ?? {}) };
    delete next[topicPatternId];
    this.snapshot = {
      ...this.snapshot,
      patternMasteryByTopicPatternId: next,
    };

    if (this.userId) {
      void this.supabase
        .from("user_pattern_mastery")
        .delete()
        .eq("user_id", this.userId)
        .eq("topic_pattern_id", topicPatternId)
        .then(({ error }) => {
          if (error) this.onAsyncError?.(error.message);
        });
    }

    return this.snapshot;
  }

  resetDemoState(): DsaSnapshot {
    // Cloud repository never wipes user cloud data via resetDemoState
    return this.snapshot;
  }
}
