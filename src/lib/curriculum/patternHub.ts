import type { Metadata } from "next";
import { SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { DEEP_PATTERN_CONTENT } from "@/lib/curriculum/deepPatternContent";
import {
  EXTENDED_PATTERN_GUIDES,
  type ExtendedPatternGuide,
} from "@/lib/curriculum/queuePatternGuides";
import { LINKED_LIST_PATTERN_GUIDES } from "@/lib/curriculum/linkedListPatternGuides";
import { STRING_PATTERN_GUIDES } from "@/lib/curriculum/stringPatternGuides";
import { TREE_PATTERN_GUIDES } from "@/lib/curriculum/treePatternGuides";
import { GRAPH_PATTERN_GUIDES } from "@/lib/curriculum/graphPatternGuides";
import { DP_PATTERN_GUIDES } from "@/lib/curriculum/dpPatternGuides";
import { ALGO_ADVANCED_GUIDES } from "@/lib/curriculum/algoAdvancedGuides";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import type { PatternContent } from "@/domain/patternContent";
import type { Pattern, Topic, TopicPattern } from "@/domain/types";

export interface PatternHubData {
  topic: Topic;
  tp: TopicPattern;
  pattern: Pattern;
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  relatedTopicPatterns: TopicPattern[];
  otherTopicsWithSamePattern: TopicPattern[];
  deepContent: PatternContent | null;
  extendedGuide: ExtendedPatternGuide | null;
  totalQuestions: number;
  difficultyCounts: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export async function generatePatternHubStaticParams() {
  const { topics, topicPatterns } = await loadPublicCurriculum();
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const params = topicPatterns
    .map((tp) => {
      const topic = topicById.get(tp.topicId);
      return {
        topicSlug: topic?.slug ?? "",
        patternSlug: tp.slug,
      };
    })
    .filter((p) => p.topicSlug && p.patternSlug);

  if (params.length > 0) return params;

  return SEED_TOPIC_PATTERNS.map((tp) => {
    const topic = SEED_TOPICS.find((t) => t.id === tp.topicId);
    return {
      topicSlug: topic?.slug ?? "",
      patternSlug: tp.slug,
    };
  }).filter((p) => p.topicSlug);
}

export async function resolvePatternHubData(
  topicSlug: string,
  patternSlug: string
): Promise<PatternHubData | null> {
  const { topics, patterns, topicPatterns, questions, assignments } =
    await loadPublicCurriculum();
  const topic = topics.find((t) => t.slug === topicSlug);
  const tp = topic
    ? topicPatterns.find((item) => item.topicId === topic.id && item.slug === patternSlug)
    : undefined;
  const pattern = tp ? patterns.find((p) => p.id === tp.patternId) : undefined;

  if (!topic || !tp || !pattern) return null;

  const relatedTopicPatterns = topicPatterns
    .filter((item) => tp.relatedPatternIds.includes(item.patternId) && item.id !== tp.id)
    .slice(0, 4);

  const otherTopicsWithSamePattern = topicPatterns.filter(
    (item) => item.patternId === tp.patternId && item.topicId !== tp.topicId
  );

  const deepContent = DEEP_PATTERN_CONTENT[tp.slug] ?? null;
  const extendedGuide =
    EXTENDED_PATTERN_GUIDES[tp.slug] ??
    LINKED_LIST_PATTERN_GUIDES[tp.slug] ??
    STRING_PATTERN_GUIDES[tp.slug] ??
    TREE_PATTERN_GUIDES[tp.slug] ??
    GRAPH_PATTERN_GUIDES[tp.slug] ??
    DP_PATTERN_GUIDES[tp.slug] ??
    ALGO_ADVANCED_GUIDES[tp.slug] ??
    null;

  const publishedQuestionMap = new Map(
    questions.filter((q) => q.isPublished).map((q) => [q.id, q])
  );
  const assignedIds = Array.from(
    new Set(
      assignments
        .filter((a) => a.topicPatternId === tp.id && publishedQuestionMap.has(a.questionId))
        .map((a) => a.questionId)
    )
  );

  let easy = 0;
  let medium = 0;
  let hard = 0;
  for (const qId of assignedIds) {
    const q = publishedQuestionMap.get(qId);
    if (!q) continue;
    if (q.difficulty === "beginner" || q.difficulty === "easy") easy += 1;
    else if (q.difficulty === "medium") medium += 1;
    else if (q.difficulty === "hard") hard += 1;
  }

  return {
    topic,
    tp,
    pattern,
    topics,
    patterns,
    topicPatterns,
    relatedTopicPatterns,
    otherTopicsWithSamePattern,
    deepContent,
    extendedGuide,
    totalQuestions: assignedIds.length,
    difficultyCounts: { easy, medium, hard },
  };
}

export async function buildPatternSubpageMetadata({
  topicSlug,
  patternSlug,
  sectionSlug,
  sectionLabel,
  descriptionBuilder,
  indexable = true,
}: {
  topicSlug: string;
  patternSlug: string;
  sectionSlug: string;
  sectionLabel: string;
  descriptionBuilder: (data: PatternHubData) => string;
  indexable?: boolean;
}): Promise<Metadata> {
  const data = await resolvePatternHubData(topicSlug, patternSlug);
  if (!data) return { title: "Pattern Not Found" };

  const title = `${data.pattern.name} (${data.topic.name}) — ${sectionLabel}`;
  const description = descriptionBuilder(data);
  const canonicalPath = `/patterns/${data.topic.slug}/${data.tp.slug}/${sectionSlug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    robots: indexable ? undefined : { index: false, follow: true },
    openGraph: {
      title: `${title} | GrabDSA`,
      description,
      url: canonicalPath,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | GrabDSA`,
      description,
    },
  };
}
