import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import type {
  Difficulty,
  Pattern,
  Platform,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
} from "@/domain/types";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { SEED_ASSIGNMENTS, SEED_QUESTIONS } from "@/lib/seed/questions";
import { fetchAllSupabaseRows } from "./paginate";
import { getSupabaseConfig } from "./config";

export interface PublicCurriculumData {
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  questions: Question[];
  assignments: QuestionPatternAssignment[];
  questionCount: number;
}

function buildSeedFallback(): PublicCurriculumData {
  const published = SEED_QUESTIONS.filter((q) => q.isPublished);
  return {
    topics: SEED_TOPICS,
    patterns: SEED_PATTERNS,
    topicPatterns: SEED_TOPIC_PATTERNS,
    questions: SEED_QUESTIONS,
    assignments: SEED_ASSIGNMENTS,
    questionCount: published.length,
  };
}

let cachedCurriculum: { data: PublicCurriculumData; expiresAt: number } | null = null;
const CURRICULUM_CACHE_TTL_MS = 3600 * 1000;

async function fetchPublicCurriculumUncached(): Promise<PublicCurriculumData> {
  const { url, publishableKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return buildSeedFallback();
  }

  try {
    const supabase = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [topicsRes, patternsRes, tpRes, qMetaRes, assignRes] = await Promise.all([
      supabase.from("topics").select("*").order("display_order", { ascending: true }),
      supabase.from("patterns").select("*").order("name", { ascending: true }),
      supabase.from("topic_patterns").select("*").order("display_order", { ascending: true }),
      fetchAllSupabaseRows<{
        id: string;
        platform: Platform;
        difficulty: Difficulty;
        is_published: boolean;
      }>((from, to) =>
        supabase
          .from("questions")
          .select("id, platform, difficulty, is_published")
          .eq("is_published", true)
          .order("id", { ascending: true })
          .range(from, to)
      ),
      fetchAllSupabaseRows<{
        question_id: string;
        topic_pattern_id: string;
        is_primary: boolean;
        progression_order: number;
      }>((from, to) =>
        supabase
          .from("question_pattern_assignments")
          .select("question_id, topic_pattern_id, is_primary, progression_order")
          .order("id", { ascending: true })
          .range(from, to)
      ),
    ]);

    if (topicsRes.error || patternsRes.error || tpRes.error) {
      return buildSeedFallback();
    }

    const dbHasCurriculum =
      (topicsRes.data?.length ?? 0) > 0 ||
      (patternsRes.data?.length ?? 0) > 0 ||
      (tpRes.data?.length ?? 0) > 0;

    const topics: Topic[] =
      topicsRes.data && topicsRes.data.length > 0
        ? topicsRes.data.map((r) => ({
            id: r.id,
            slug: r.slug,
            name: r.name,
            category: r.category,
            summary: r.summary,
            displayOrder: r.display_order,
          }))
        : SEED_TOPICS;

    const patterns: Pattern[] =
      patternsRes.data && patternsRes.data.length > 0
        ? patternsRes.data.map((r) => ({
            id: r.id,
            slug: r.slug,
            name: r.name,
            shortDescription: r.short_description,
          }))
        : SEED_PATTERNS;

    const topicPatterns: TopicPattern[] =
      tpRes.data && tpRes.data.length > 0
        ? tpRes.data.map((r) => ({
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
        : SEED_TOPIC_PATTERNS;

    const questions: Question[] =
      dbHasCurriculum && !qMetaRes.error && qMetaRes.data
        ? qMetaRes.data.map((r) => ({
            id: r.id,
            title: "",
            platform: r.platform,
            platformProblemId: "",
            canonicalUrl: "",
            difficulty: r.difficulty,
            learningObjective: "",
            submissionFormat: "function_based",
            companies: [],
            isPublished: r.is_published,
          }))
        : SEED_QUESTIONS;

    const assignments: QuestionPatternAssignment[] =
      dbHasCurriculum && !assignRes.error && assignRes.data
        ? assignRes.data.map((r) => ({
            questionId: r.question_id,
            topicPatternId: r.topic_pattern_id,
            isPrimary: r.is_primary,
            progressionOrder: r.progression_order,
          }))
        : SEED_ASSIGNMENTS;

    const result: PublicCurriculumData = {
      topics,
      patterns,
      topicPatterns,
      questions,
      assignments,
      questionCount: questions.filter((q) => q.isPublished).length,
    };
    cachedCurriculum = { data: result, expiresAt: Date.now() + CURRICULUM_CACHE_TTL_MS };
    return result;
  } catch {
    return buildSeedFallback();
  }
}

export const loadPublicCurriculum = cache(async (): Promise<PublicCurriculumData> => {
  if (cachedCurriculum && cachedCurriculum.expiresAt > Date.now()) {
    return cachedCurriculum.data;
  }
  return fetchPublicCurriculumUncached();
});
