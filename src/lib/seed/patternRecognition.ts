import type {
  Pattern,
  PatternRecognitionOption,
  PatternRecognitionQuestion,
  Platform,
  Topic,
  TopicPattern,
} from "@/domain/types";
import { ARRAYS_RECOGNITION_CHALLENGES } from "./patternRecognition/arrays";
import { STACKS_RECOGNITION_CHALLENGES } from "./patternRecognition/stacks";
import { QUEUES_RECOGNITION_CHALLENGES } from "./patternRecognition/queues";
import { LINKED_LISTS_RECOGNITION_CHALLENGES } from "./patternRecognition/linkedLists";
import { STRINGS_RECOGNITION_CHALLENGES } from "./patternRecognition/strings";
import { TREES_RECOGNITION_CHALLENGES } from "./patternRecognition/trees";
import { GRAPHS_RECOGNITION_CHALLENGES } from "./patternRecognition/graphs";
import { DP_RECOGNITION_CHALLENGES } from "./patternRecognition/dynamicProgramming";
import { ALGO_ADVANCED_RECOGNITION_CHALLENGES } from "./patternRecognition/algorithmsAdvanced";
import { ARRAYS_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/arrays";
import { STACKS_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/stacks";
import { QUEUES_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/queues";
import { LINKED_LISTS_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/linkedLists";
import { STRINGS_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/strings";
import { TREES_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/trees";
import { GRAPHS_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/graphs";
import { DP_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/dynamicProgramming";
import { ALGO_ADVANCED_EXPANSION_CHALLENGES } from "./patternRecognitionExpansion/algorithmsAdvanced";

export interface RawPatternRecognitionChallenge {
  id: string;
  topicSlug: string;
  topicPatternSlug: string;
  correctPatternSlug: string;
  correctPatternName: string;
  title: string;
  platform: Platform;
  canonicalUrl: string;
  difficulty: "easy" | "medium" | "hard";
  codeforcesRating?: number | null;
  promptScenario: string;
  keySignals: string[];
  optionSpecs: Array<{ slug: string; name: string }>;
  completeApproach: string;
  whyCorrect?: string;
  distractorNotes?: Record<string, string>;
  relatedConcepts?: string[];
  questionStyle?: string;
  timeComplexity: string;
  spaceComplexity: string;
  commonTrap: string;
  displayOrder: number;
}

export const RAW_PATTERN_RECOGNITION_CHALLENGES: RawPatternRecognitionChallenge[] = [
  ...ARRAYS_RECOGNITION_CHALLENGES,
  ...ARRAYS_EXPANSION_CHALLENGES,
  ...STACKS_RECOGNITION_CHALLENGES,
  ...STACKS_EXPANSION_CHALLENGES,
  ...QUEUES_RECOGNITION_CHALLENGES,
  ...QUEUES_EXPANSION_CHALLENGES,
  ...LINKED_LISTS_RECOGNITION_CHALLENGES,
  ...LINKED_LISTS_EXPANSION_CHALLENGES,
  ...STRINGS_RECOGNITION_CHALLENGES,
  ...STRINGS_EXPANSION_CHALLENGES,
  ...TREES_RECOGNITION_CHALLENGES,
  ...TREES_EXPANSION_CHALLENGES,
  ...GRAPHS_RECOGNITION_CHALLENGES,
  ...GRAPHS_EXPANSION_CHALLENGES,
  ...DP_RECOGNITION_CHALLENGES,
  ...DP_EXPANSION_CHALLENGES,
  ...ALGO_ADVANCED_RECOGNITION_CHALLENGES,
  ...ALGO_ADVANCED_EXPANSION_CHALLENGES,
];

export function buildPatternRecognitionQuestions(params: {
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
}): PatternRecognitionQuestion[] {
  const { topics, patterns, topicPatterns } = params;
  const topicBySlug = new Map(topics.map((t) => [t.slug, t]));
  const patternBySlug = new Map(patterns.map((p) => [p.slug, p]));
  const tpByTopicAndSlug = new Map(
    topicPatterns.map((tp) => {
      const topic = topics.find((t) => t.id === tp.topicId);
      return [`${topic?.slug ?? ""}::${tp.slug}`, tp];
    })
  );
  const tpByTopicSlugOnly = new Map<string, TopicPattern>();
  for (const tp of topicPatterns) {
    const topic = topics.find((t) => t.id === tp.topicId);
    if (topic && !tpByTopicSlugOnly.has(topic.slug)) {
      tpByTopicSlugOnly.set(topic.slug, tp);
    }
  }

  return RAW_PATTERN_RECOGNITION_CHALLENGES.map((raw) => {
    const topic = topicBySlug.get(raw.topicSlug);
    const matchedTp =
      tpByTopicAndSlug.get(`${raw.topicSlug}::${raw.topicPatternSlug}`) ??
      tpByTopicSlugOnly.get(raw.topicSlug);
    const matchedPattern = patternBySlug.get(raw.correctPatternSlug);

    const correctPatternId = matchedPattern?.id ?? `pattern-${raw.correctPatternSlug}`;
    const correctPatternName = matchedPattern?.name ?? raw.correctPatternName;

    const options: PatternRecognitionOption[] = raw.optionSpecs.map((spec) => {
      const found = patternBySlug.get(spec.slug);
      return {
        patternId: found?.id ?? `pattern-${spec.slug}`,
        patternSlug: spec.slug,
        patternName: found?.name ?? spec.name,
      };
    });

    return {
      id: raw.id,
      topicId: topic?.id ?? `t-${raw.topicSlug}`,
      topicSlug: raw.topicSlug,
      topicName: topic?.name ?? raw.topicSlug,
      topicPatternId: matchedTp?.id ?? `tp-${raw.topicSlug}-${raw.topicPatternSlug}`,
      topicPatternSlug: matchedTp?.slug ?? raw.topicPatternSlug,
      correctPatternId,
      correctPatternName,
      questionId: null,
      title: raw.title,
      platform: raw.platform,
      canonicalUrl: raw.canonicalUrl,
      difficulty: raw.difficulty,
      codeforcesRating: raw.codeforcesRating ?? null,
      promptScenario: raw.promptScenario,
      keySignals: raw.keySignals,
      options,
      completeApproach: raw.completeApproach,
      whyCorrect: raw.whyCorrect ?? raw.keySignals[0] ?? null,
      distractorNotes: raw.distractorNotes ?? {},
      relatedConcepts: raw.relatedConcepts ?? [],
      questionStyle: raw.questionStyle ?? null,
      timeComplexity: raw.timeComplexity,
      spaceComplexity: raw.spaceComplexity,
      commonTrap: raw.commonTrap,
      displayOrder: raw.displayOrder,
    };
  });
}
