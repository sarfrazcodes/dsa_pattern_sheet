import { createClient } from "@supabase/supabase-js";
import type { Pattern, Topic, TopicPattern } from "@/domain/types";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { getSupabaseConfig } from "./config";

export interface PublicCurriculumData {
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
}

export async function loadPublicCurriculum(): Promise<PublicCurriculumData> {
  const { url, publishableKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return {
      topics: SEED_TOPICS,
      patterns: SEED_PATTERNS,
      topicPatterns: SEED_TOPIC_PATTERNS,
    };
  }

  try {
    const supabase = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [topicsRes, patternsRes, tpRes] = await Promise.all([
      supabase.from("topics").select("*").order("display_order", { ascending: true }),
      supabase.from("patterns").select("*").order("name", { ascending: true }),
      supabase.from("topic_patterns").select("*").order("display_order", { ascending: true }),
    ]);

    if (topicsRes.error || patternsRes.error || tpRes.error) {
      return {
        topics: SEED_TOPICS,
        patterns: SEED_PATTERNS,
        topicPatterns: SEED_TOPIC_PATTERNS,
      };
    }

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

    return { topics, patterns, topicPatterns };
  } catch {
    return {
      topics: SEED_TOPICS,
      patterns: SEED_PATTERNS,
      topicPatterns: SEED_TOPIC_PATTERNS,
    };
  }
}
