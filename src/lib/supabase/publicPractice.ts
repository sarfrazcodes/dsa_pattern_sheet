import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import type {
  Company,
  Difficulty,
  Pattern,
  Platform,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
} from "@/domain/types";
import {
  enrichQuestionsAndCompanies,
  type RawCompanyRow,
  type RawQuestionCompanyRow,
} from "@/lib/curriculum/enrichQuestions";
import { createInitialSeedSnapshot } from "@/lib/repositories/localDemoRepository";
import { fetchAllSupabaseRows } from "./paginate";
import { getSupabaseConfig } from "./config";

export interface PublicCompanyDirectoryEntry {
  company: Company;
  questionCount: number;
  verifiedCount: number;
  officialTagCount: number;
  communityCount: number;
}

export interface PublicCompanyPracticeData {
  company: Company;
  questions: Question[];
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  assignments: QuestionPatternAssignment[];
  directory: PublicCompanyDirectoryEntry[];
}

function buildDirectoryFromSnapshot(
  companies: Company[],
  questions: Question[]
): PublicCompanyDirectoryEntry[] {
  const byComp = new Map<
    string,
    {
      qIds: Set<string>;
      verifiedIds: Set<string>;
      officialIds: Set<string>;
      communityIds: Set<string>;
    }
  >();

  for (const q of questions) {
    if (!q.isPublished) continue;
    for (const qc of q.companies ?? []) {
      const bucket = byComp.get(qc.companyId) ?? {
        qIds: new Set<string>(),
        verifiedIds: new Set<string>(),
        officialIds: new Set<string>(),
        communityIds: new Set<string>(),
      };
      bucket.qIds.add(q.id);
      if (qc.verificationStatus === "verified") {
        bucket.verifiedIds.add(q.id);
        if (/official/i.test(qc.evidenceType ?? "")) {
          bucket.officialIds.add(q.id);
        }
      } else if (qc.verificationStatus === "community_reported") {
        bucket.communityIds.add(q.id);
      }
      byComp.set(qc.companyId, bucket);
    }
  }

  return companies
    .map((company) => {
      const b = byComp.get(company.id);
      return {
        company,
        questionCount: b?.qIds.size ?? 0,
        verifiedCount: b?.verifiedIds.size ?? 0,
        officialTagCount: b?.officialIds.size ?? 0,
        communityCount: b?.communityIds.size ?? 0,
      };
    })
    .filter((entry) => entry.questionCount > 0)
    .sort((a, b) => b.questionCount - a.questionCount || a.company.name.localeCompare(b.company.name));
}

let cachedDirectory: { data: PublicCompanyDirectoryEntry[]; expiresAt: number } | null = null;
const DIRECTORY_CACHE_TTL_MS = 3600 * 1000;

async function fetchPublicCompanyDirectoryUncached(): Promise<PublicCompanyDirectoryEntry[]> {
  const { url, publishableKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    const seed = createInitialSeedSnapshot();
    return buildDirectoryFromSnapshot(seed.companies ?? [], seed.questions);
  }

  try {
    const supabase = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [compRes, qcRes] = await Promise.all([
      fetchAllSupabaseRows<RawCompanyRow>((from, to) =>
        supabase
          .from("companies")
          .select("*")
          .order("name", { ascending: true })
          .order("id", { ascending: true })
          .range(from, to)
      ),
      fetchAllSupabaseRows<{
        question_id: string;
        company_id: string;
        verification_status: "verified" | "community_reported" | "unverified";
        evidence_type: string;
      }>((from, to) =>
        supabase
          .from("question_companies")
          .select("question_id, company_id, verification_status, evidence_type")
          .order("id", { ascending: true })
          .range(from, to)
      ),
    ]);

    if (compRes.error || qcRes.error || !compRes.data || !qcRes.data) {
      const seed = createInitialSeedSnapshot();
      return buildDirectoryFromSnapshot(seed.companies ?? [], seed.questions);
    }

    const byComp = new Map<
      string,
      {
        qIds: Set<string>;
        verifiedIds: Set<string>;
        officialIds: Set<string>;
        communityIds: Set<string>;
      }
    >();

    for (const row of qcRes.data) {
      const bucket = byComp.get(row.company_id) ?? {
        qIds: new Set<string>(),
        verifiedIds: new Set<string>(),
        officialIds: new Set<string>(),
        communityIds: new Set<string>(),
      };
      bucket.qIds.add(row.question_id);
      if (row.verification_status === "verified") {
        bucket.verifiedIds.add(row.question_id);
        if (/official/i.test(row.evidence_type ?? "")) {
          bucket.officialIds.add(row.question_id);
        }
      } else if (row.verification_status === "community_reported") {
        bucket.communityIds.add(row.question_id);
      }
      byComp.set(row.company_id, bucket);
    }

    const sorted = compRes.data
      .map((c) => {
        const b = byComp.get(c.id);
        return {
          company: {
            id: c.id,
            slug: c.slug,
            name: c.name,
            aliases: Array.isArray(c.aliases) ? c.aliases : [],
          },
          questionCount: b?.qIds.size ?? 0,
          verifiedCount: b?.verifiedIds.size ?? 0,
          officialTagCount: b?.officialIds.size ?? 0,
          communityCount: b?.communityIds.size ?? 0,
        };
      })
      .filter((entry) => entry.questionCount > 0)
      .sort((a, b) => b.questionCount - a.questionCount || a.company.name.localeCompare(b.company.name));
    cachedDirectory = { data: sorted, expiresAt: Date.now() + DIRECTORY_CACHE_TTL_MS };
    return sorted;
  } catch {
    const seed = createInitialSeedSnapshot();
    return buildDirectoryFromSnapshot(seed.companies ?? [], seed.questions);
  }
}

export const loadPublicCompanyDirectory = cache(async (): Promise<PublicCompanyDirectoryEntry[]> => {
  if (cachedDirectory && cachedDirectory.expiresAt > Date.now()) {
    return cachedDirectory.data;
  }
  return fetchPublicCompanyDirectoryUncached();
});

export async function loadPublicCompanyPracticeDetail(
  companySlug: string
): Promise<PublicCompanyPracticeData | null> {
  const normalizedSlug = companySlug.trim().toLowerCase();
  const { url, publishableKey, isConfigured } = getSupabaseConfig();

  const buildSeedDetail = (): PublicCompanyPracticeData | null => {
    const seed = createInitialSeedSnapshot();
    const directory = buildDirectoryFromSnapshot(seed.companies ?? [], seed.questions);
    const hit = directory.find((d) => d.company.slug === normalizedSlug);
    if (!hit) return null;
    const matchedQuestions = seed.questions.filter(
      (q) => q.isPublished && q.companies.some((c) => c.companyId === hit.company.id)
    );
    return {
      company: hit.company,
      questions: matchedQuestions,
      topics: seed.topics,
      patterns: seed.patterns,
      topicPatterns: seed.topicPatterns,
      assignments: seed.assignments,
      directory,
    };
  };

  if (!isConfigured) {
    return buildSeedDetail();
  }

  try {
    const directory = await loadPublicCompanyDirectory();
    const matchedEntry = directory.find((d) => d.company.slug === normalizedSlug);
    if (!matchedEntry) return null;

    const supabase = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [topicsRes, patternsRes, tpRes, qcMatchRes, compRes] = await Promise.all([
      supabase.from("topics").select("*").order("display_order", { ascending: true }),
      supabase.from("patterns").select("*").order("name", { ascending: true }),
      supabase.from("topic_patterns").select("*").order("display_order", { ascending: true }),
      supabase
        .from("question_companies")
        .select("*")
        .eq("company_id", matchedEntry.company.id),
      fetchAllSupabaseRows<RawCompanyRow>((from, to) =>
        supabase.from("companies").select("*").range(from, to)
      ),
    ]);

    if (qcMatchRes.error || !qcMatchRes.data || qcMatchRes.data.length === 0) {
      return null;
    }

    const qIds = Array.from(new Set(qcMatchRes.data.map((r) => r.question_id)));
    const [qRes, qcAllRes, assignRes] = await Promise.all([
      supabase
        .from("questions")
        .select("*")
        .in("id", qIds)
        .eq("is_published", true),
      supabase.from("question_companies").select("*").in("question_id", qIds),
      supabase.from("question_pattern_assignments").select("*").in("question_id", qIds),
    ]);

    if (qRes.error || !qRes.data) {
      return buildSeedDetail();
    }

    const rawQuestions: Question[] = qRes.data.map((r) => ({
      id: r.id,
      questionNumber: typeof r.question_number === "number" ? r.question_number : undefined,
      title: r.title,
      platform: r.platform as Platform,
      platformProblemId: r.platform_problem_id,
      canonicalUrl: r.canonical_url,
      difficulty: r.difficulty as Difficulty,
      codeforcesRating: r.codeforces_rating,
      learningObjective: r.learning_objective,
      estimatedMinutes: r.estimated_minutes,
      submissionFormat: r.submission_format,
      tags: Array.isArray(r.tags) ? r.tags : undefined,
      isPremium: typeof r.is_premium === "boolean" ? r.is_premium : undefined,
      verificationStatus: r.verification_status ?? undefined,
      companies: [],
      isPublished: r.is_published,
    }));

    const enriched = enrichQuestionsAndCompanies({
      questions: rawQuestions,
      dbCompanies: compRes.data ?? undefined,
      dbQuestionCompanies: (qcAllRes.data ?? []) as RawQuestionCompanyRow[],
    });

    return {
      company: matchedEntry.company,
      questions: enriched.questions,
      topics: (topicsRes.data ?? []).map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        category: r.category,
        summary: r.summary,
        displayOrder: r.display_order,
      })),
      patterns: (patternsRes.data ?? []).map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        shortDescription: r.short_description,
      })),
      topicPatterns: (tpRes.data ?? []).map((r) => ({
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
      })),
      assignments: (assignRes.data ?? []).map((r) => ({
        questionId: r.question_id,
        topicPatternId: r.topic_pattern_id,
        isPrimary: r.is_primary,
        progressionOrder: r.progression_order,
      })),
      directory,
    };
  } catch {
    return buildSeedDetail();
  }
}
