import { NextResponse, type NextRequest } from "next/server";
import type {
  Difficulty,
  Pattern,
  Platform,
  ProgressStatus,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
  UserQuestionProgress,
} from "@/domain/types";
import {
  enrichQuestionsAndCompanies,
  filterAndRankQuestions,
  type EvidenceFilterMode,
  type RawCompanyRow,
  type RawQuestionCompanyRow,
  type RawRelatedQuestionRow,
} from "@/lib/curriculum/enrichQuestions";
import { createInitialSeedSnapshot } from "@/lib/repositories/localDemoRepository";
import { fetchAllSupabaseRows } from "@/lib/supabase/paginate";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const VALID_PLATFORMS = new Set(["all", "leetcode", "codeforces", "geeksforgeeks", "codechef"]);
const VALID_DIFFICULTIES = new Set(["all", "beginner", "easy", "medium", "hard"]);
const VALID_STATUSES = new Set([
  "all",
  "not_started",
  "attempted",
  "solved",
  "needs_revision",
]);
const VALID_SORTS = new Set(["rank", "number_asc", "title_asc", "difficulty_asc", "platform_asc"]);
const VALID_EVIDENCE = new Set(["all", "verified_official", "verified_reliable", "community"]);
const VALID_PREMIUM = new Set(["all", "free", "premium"]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isMissing009ObjectError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  return (
    err.code === "42883" ||
    err.code === "PGRST202" ||
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    /Could not find the function|does not exist/i.test(err.message ?? "")
  );
}

function parseBoolParam(val: string | null): boolean {
  return val === "true" || val === "1";
}

function parseIntParam(val: string | null, fallback: number, min: number, max: number): number {
  const n = Number.parseInt(val ?? "", 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const query = (sp.get("q") ?? "").trim().slice(0, 120);
    const platformRaw = sp.get("platform") ?? "all";
    const platform = VALID_PLATFORMS.has(platformRaw)
      ? (platformRaw as "all" | Platform)
      : "all";
    const diffRaw = sp.get("difficulty") ?? "all";
    const difficulty = VALID_DIFFICULTIES.has(diffRaw)
      ? (diffRaw as "all" | Difficulty)
      : "all";
    const topicSlug = (sp.get("topic") ?? "all").trim() || "all";
    const patternRaw = (sp.get("pattern") ?? "all").trim();
    const patternId =
      patternRaw !== "all" && UUID_RE.test(patternRaw) ? patternRaw : patternRaw === "all" ? "all" : patternRaw;
    const companiesParam = (sp.get("companies") ?? "").trim();
    const companyIds = companiesParam
      ? companiesParam
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const statusRaw = sp.get("status") ?? "all";
    const status = VALID_STATUSES.has(statusRaw)
      ? (statusRaw as "all" | ProgressStatus)
      : "all";
    const hasCompanies = parseBoolParam(sp.get("hasCompanies"));
    const verifiedCompaniesOnly = parseBoolParam(sp.get("verifiedCompaniesOnly"));
    const evidenceRaw = sp.get("evidence") ?? "all";
    const evidenceFilter: EvidenceFilterMode = VALID_EVIDENCE.has(evidenceRaw)
      ? (evidenceRaw as EvidenceFilterMode)
      : "all";
    const hasRelated = parseBoolParam(sp.get("hasRelated"));
    const premiumRaw = sp.get("premium") ?? "all";
    const premiumFilter = VALID_PREMIUM.has(premiumRaw)
      ? (premiumRaw as "all" | "free" | "premium")
      : "all";
    const sortRaw = sp.get("sort") ?? (query ? "rank" : "number_asc");
    const sort = VALID_SORTS.has(sortRaw)
      ? (sortRaw as "rank" | "number_asc" | "title_asc" | "difficulty_asc" | "platform_asc")
      : "number_asc";
    const page = parseIntParam(sp.get("page"), 1, 1, 500);
    const pageSize = parseIntParam(sp.get("pageSize"), 15, 1, 100);

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      const seed = createInitialSeedSnapshot();
      const result = filterAndRankQuestions({
        questions: seed.questions,
        topics: seed.topics,
        patterns: seed.patterns,
        topicPatterns: seed.topicPatterns,
        assignments: seed.assignments,
        companies: seed.companies,
        progressByQuestionId: seed.progressByQuestionId,
        isGuest: false,
        filters: {
          query,
          platform,
          difficulty,
          topicSlug,
          patternId,
          companyIds,
          status,
          hasCompanies,
          verifiedCompaniesOnly,
          evidenceFilter,
          hasRelated,
          premiumFilter,
          sort,
          page,
          pageSize,
        },
      });
      return NextResponse.json({
        ...result,
        backend: "local_seed",
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Never allow guest queries to enumerate or filter by another user's private progress
    if (!user && status !== "all" && status !== "not_started") {
      return NextResponse.json({
        items: [],
        totalCount: 0,
        page: 1,
        pageSize,
        totalPages: 1,
        backend: "server_query",
      });
    }

    // Attempt ranked SQL RPC first when patternId & companyIds are valid UUIDs (post-Migration 009)
    const rpcPatternUuid = patternId !== "all" && UUID_RE.test(patternId) ? patternId : null;
    const rpcCompanyUuids = companyIds.filter((id) => UUID_RE.test(id));
    const canTryRpc =
      (patternId === "all" || rpcPatternUuid !== null) &&
      rpcCompanyUuids.length === companyIds.length &&
      evidenceFilter === "all" &&
      sort !== "platform_asc";

    if (canTryRpc) {
      const rpcRes = await supabase.rpc("search_questions", {
        p_query: query,
        p_platform: platform,
        p_difficulty: difficulty,
        p_topic_slug: topicSlug,
        p_pattern_id: rpcPatternUuid,
        p_company_ids: rpcCompanyUuids.length > 0 ? rpcCompanyUuids : null,
        p_status: status,
        p_has_companies: hasCompanies,
        p_verified_companies_only: verifiedCompaniesOnly,
        p_has_related: hasRelated,
        p_sort: sort,
        p_limit: pageSize,
        p_offset: (page - 1) * pageSize,
        p_premium_filter: premiumFilter,
      });

      if (!rpcRes.error && Array.isArray(rpcRes.data)) {
        const rows = rpcRes.data as Array<{
          question_id: string;
          total_count: number;
          rank_score: number;
        }>;
        const totalCount = rows[0] ? Number(rows[0].total_count) : 0;
        const orderedIds = Array.from(new Set(rows.map((r) => r.question_id)));

        if (orderedIds.length === 0) {
          return NextResponse.json({
            items: [],
            totalCount: 0,
            page: 1,
            pageSize,
            totalPages: 1,
            backend: "rpc",
          });
        }

        const [qRes, compRes, qcRes, relRes] = await Promise.all([
          supabase.from("questions").select("*").in("id", orderedIds),
          fetchAllSupabaseRows((from, to) =>
            supabase
              .from("companies")
              .select("*")
              .order("name", { ascending: true })
              .order("id", { ascending: true })
              .range(from, to)
          ),
          supabase.from("question_companies").select("*").in("question_id", orderedIds),
          supabase.from("related_questions").select("*").in("question_id", orderedIds),
        ]);

        if (qRes.error) {
          throw new Error(`Failed loading matched questions: ${qRes.error.message}`);
        }

        // Load linked target questions referenced by related_questions so cards/modals have complete targets
        const relRows = !relRes.error ? ((relRes.data ?? []) as RawRelatedQuestionRow[]) : [];
        const missingTargetIds = Array.from(
          new Set(
            relRows
              .map((r) => r.related_question_id)
              .filter((id) => !orderedIds.includes(id))
          )
        );
        const extraQRes =
          missingTargetIds.length > 0
            ? await supabase.from("questions").select("*").in("id", missingTargetIds)
            : { data: [], error: null };

        const mapQuestion = (r: Record<string, unknown>): Question => ({
          id: String(r.id),
          questionNumber: typeof r.question_number === "number" ? r.question_number : undefined,
          title: String(r.title),
          platform: r.platform as Platform,
          platformProblemId: String(r.platform_problem_id),
          canonicalUrl: String(r.canonical_url),
          difficulty: r.difficulty as Difficulty,
          codeforcesRating:
            typeof r.codeforces_rating === "number" ? r.codeforces_rating : null,
          learningObjective: String(r.learning_objective ?? ""),
          estimatedMinutes:
            typeof r.estimated_minutes === "number" ? r.estimated_minutes : null,
          submissionFormat: r.submission_format as Question["submissionFormat"],
          tags: Array.isArray(r.tags) ? (r.tags as string[]) : undefined,
          isPremium: typeof r.is_premium === "boolean" ? r.is_premium : undefined,
          companies: [],
          isPublished: Boolean(r.is_published),
        });

        const combinedRaw = [
          ...(qRes.data ?? []).map((r) => mapQuestion(r as Record<string, unknown>)),
          ...(extraQRes.data ?? []).map((r) => mapQuestion(r as Record<string, unknown>)),
        ];

        const enriched = enrichQuestionsAndCompanies({
          questions: combinedRaw,
          dbCompanies: !compRes.error ? ((compRes.data ?? []) as RawCompanyRow[]) : [],
          dbQuestionCompanies: !qcRes.error
            ? ((qcRes.data ?? []) as RawQuestionCompanyRow[])
            : [],
          dbRelatedQuestions: relRows,
        });

        const byId = new Map(enriched.questions.map((q) => [q.id, q]));
        const items = orderedIds
          .map((id) => byId.get(id))
          .filter((q): q is Question => Boolean(q));

        const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
        return NextResponse.json({
          items,
          totalCount,
          page: Math.min(page, totalPages),
          pageSize,
          totalPages,
          backend: "rpc",
        });
      }

      if (rpcRes.error && !isMissing009ObjectError(rpcRes.error)) {
        throw new Error(`Search RPC failed: ${rpcRes.error.message}`);
      }
    }

    // Graceful server-side fallback querying indexed Migration 001..008 tables directly
    const [topicsRes, patternsRes, tpRes, questionsRes, assignRes, compRes, qcRes, relRes] =
      await Promise.all([
        supabase.from("topics").select("*").order("display_order", { ascending: true }),
        supabase.from("patterns").select("*").order("name", { ascending: true }),
        supabase.from("topic_patterns").select("*").order("display_order", { ascending: true }),
        fetchAllSupabaseRows((from, to) =>
          supabase
            .from("questions")
            .select("*")
            .eq("is_published", true)
            .order("created_at", { ascending: true })
            .order("title", { ascending: true })
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          supabase
            .from("question_pattern_assignments")
            .select("*")
            .order("progression_order", { ascending: true })
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          supabase
            .from("companies")
            .select("*")
            .order("name", { ascending: true })
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          supabase
            .from("question_companies")
            .select("*")
            .order("id", { ascending: true })
            .range(from, to)
        ),
        fetchAllSupabaseRows((from, to) =>
          supabase
            .from("related_questions")
            .select("*")
            .order("id", { ascending: true })
            .range(from, to)
        ),
      ]);

    const coreErr =
      topicsRes.error ||
      patternsRes.error ||
      tpRes.error ||
      questionsRes.error ||
      assignRes.error ||
      compRes.error ||
      qcRes.error;
    if (coreErr) {
      throw new Error(`Database query error: ${coreErr.message}`);
    }

    const topics: Topic[] = (topicsRes.data ?? []).map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      category: r.category,
      summary: r.summary,
      displayOrder: r.display_order,
    }));

    const patterns: Pattern[] = (patternsRes.data ?? []).map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      shortDescription: r.short_description,
    }));

    const topicPatterns: TopicPattern[] = (tpRes.data ?? []).map((r) => ({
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
    }));

    const assignments: QuestionPatternAssignment[] = (assignRes.data ?? []).map((r) => ({
      questionId: r.question_id,
      topicPatternId: r.topic_pattern_id,
      isPrimary: r.is_primary,
      progressionOrder: r.progression_order,
    }));

    const rawQuestions: Question[] = (questionsRes.data ?? []).map((r) => ({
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
      companies: [],
      isPublished: r.is_published,
    }));

    const progressByQuestionId: Record<string, UserQuestionProgress> = {};
    if (user) {
      const progRes = await supabase
        .from("user_question_progress")
        .select("*")
        .eq("user_id", user.id);
      if (progRes.error) {
        throw new Error(`Failed reading user progress: ${progRes.error.message}`);
      }
      for (const row of progRes.data ?? []) {
        progressByQuestionId[row.question_id] = {
          userId: row.user_id,
          questionId: row.question_id,
          status: row.status,
          attempts: row.attempts,
          personalNotes: row.personal_notes,
          mistakes: row.mistakes,
          solvedAt: row.solved_at,
          revisionDueAt: row.revision_due_at ? String(row.revision_due_at).slice(0, 10) : null,
          updatedAt: row.updated_at,
        };
      }
    }

    const enriched = enrichQuestionsAndCompanies({
      questions: rawQuestions,
      dbCompanies: (compRes.data ?? []) as RawCompanyRow[],
      dbQuestionCompanies: (qcRes.data ?? []) as RawQuestionCompanyRow[],
      dbRelatedQuestions: !relRes.error
        ? ((relRes.data ?? []) as RawRelatedQuestionRow[])
        : undefined,
    });

    const result = filterAndRankQuestions({
      questions: enriched.questions,
      topics,
      patterns,
      topicPatterns,
      assignments,
      companies: enriched.companies,
      progressByQuestionId,
      isGuest: !user,
      filters: {
        query,
        platform,
        difficulty,
        topicSlug,
        patternId,
        companyIds,
        status,
        hasCompanies,
        verifiedCompaniesOnly,
        evidenceFilter,
        hasRelated,
        premiumFilter,
        sort,
        page,
        pageSize,
      },
    });

    return NextResponse.json({
      ...result,
      backend: "server_query",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to search questions.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
