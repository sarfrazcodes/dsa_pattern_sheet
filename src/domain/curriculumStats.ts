import { NINE_MAIN_CURRICULUM_GROUPS } from "@/domain/curriculumHierarchy";
import type { Pattern, Question, Topic } from "@/domain/types";

export interface CurriculumCounts {
  coreAreaCount: number;
  topicCount: number;
  patternCount: number;
  problemCount: number;
}

/**
 * Single source of truth for curriculum counts across Home, About, and Map.
 */
export function computeCurriculumCounts(input: {
  topics: Topic[];
  patterns: Pattern[];
  questions: Question[];
}): CurriculumCounts {
  return {
    coreAreaCount: NINE_MAIN_CURRICULUM_GROUPS.length,
    topicCount: input.topics.length,
    patternCount: input.patterns.length,
    problemCount: input.questions.filter((q) => q.isPublished).length,
  };
}
