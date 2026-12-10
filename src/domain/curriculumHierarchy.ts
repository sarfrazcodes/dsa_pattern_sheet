import type {
  Pattern,
  ProgressStats,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
  UserQuestionProgress,
} from "@/domain/types";

export interface MainCurriculumGroupDef {
  slug: string;
  numberLabel: string;
  name: string;
  description: string;
  displayOrder: number;
  isCoreTopic: boolean;
  primaryTopicSlug: string | null;
}

export const NINE_MAIN_CURRICULUM_GROUPS: MainCurriculumGroupDef[] = [
  {
    slug: "arrays",
    numberLabel: "01",
    name: "Arrays",
    description:
      "Contiguous memory traversal, two pointers, sliding windows, prefix sums, intervals, and cyclic placement.",
    displayOrder: 1,
    isCoreTopic: true,
    primaryTopicSlug: "arrays",
  },
  {
    slug: "stacks",
    numberLabel: "02",
    name: "Stacks",
    description:
      "LIFO bracket processing, expression & state simulation, and monotonic nearest-boundary queries.",
    displayOrder: 2,
    isCoreTopic: true,
    primaryTopicSlug: "stacks",
  },
  {
    slug: "queues",
    numberLabel: "03",
    name: "Queues",
    description:
      "FIFO scheduling, monotonic deques, circular buffers, and breadth-first level traversal.",
    displayOrder: 3,
    isCoreTopic: true,
    primaryTopicSlug: "queues",
  },
  {
    slug: "linked-lists",
    numberLabel: "04",
    name: "Linked Lists",
    description:
      "Pointer rewiring, fast/slow cycle detection, in-place reversal, and multi-list merging.",
    displayOrder: 4,
    isCoreTopic: true,
    primaryTopicSlug: "linked-lists",
  },
  {
    slug: "strings",
    numberLabel: "05",
    name: "Strings",
    description:
      "Character frequency windows, palindromic expansion, rolling hashes, and prefix matching.",
    displayOrder: 5,
    isCoreTopic: true,
    primaryTopicSlug: "strings",
  },
  {
    slug: "trees",
    numberLabel: "06",
    name: "Trees",
    description:
      "Hierarchical DFS/BFS, BST invariants, lowest common ancestor, and path aggregation.",
    displayOrder: 6,
    isCoreTopic: true,
    primaryTopicSlug: "trees",
  },
  {
    slug: "graphs",
    numberLabel: "07",
    name: "Graphs",
    description:
      "Adjacency modeling, connected components, topological ordering, and shortest paths.",
    displayOrder: 7,
    isCoreTopic: true,
    primaryTopicSlug: "graphs",
  },
  {
    slug: "dynamic-programming",
    numberLabel: "08",
    name: "Dynamic Programming",
    description:
      "Overlapping subproblems, state transitions, knapsack variants, and interval/DAG optimization.",
    displayOrder: 8,
    isCoreTopic: true,
    primaryTopicSlug: "dynamic-programming",
  },
  {
    slug: "algorithms-advanced",
    numberLabel: "09",
    name: "Algorithms & Advanced Data Structures",
    description:
      "Supporting paradigms & specialized structures: Binary Search, Recursion, Backtracking, Greedy, Sorting, Heaps, Tries, DSU, Segment Trees & Number Theory.",
    displayOrder: 9,
    isCoreTopic: false,
    primaryTopicSlug: null,
  },
];

const CORE_TOPIC_SLUGS = new Set(
  NINE_MAIN_CURRICULUM_GROUPS.filter((g) => g.isCoreTopic).map((g) => g.slug)
);

export function getMainGroupSlugForTopicSlug(topicSlug: string): string {
  return CORE_TOPIC_SLUGS.has(topicSlug) ? topicSlug : "algorithms-advanced";
}

export interface EnrichedCurriculumGroup {
  def: MainCurriculumGroupDef;
  topics: Topic[];
  orderedPatterns: Array<{
    topicSlug: string;
    topicPattern: TopicPattern;
    pattern: Pattern | undefined;
  }>;
  stats: ProgressStats;
}

export function buildNineMainCurriculumGroups(params: {
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  assignments: QuestionPatternAssignment[];
  questions: Question[];
  progressByQuestionId: Record<string, UserQuestionProgress>;
}): EnrichedCurriculumGroup[] {
  const { topics, patterns, topicPatterns, assignments, questions, progressByQuestionId } = params;
  const patternById = new Map(patterns.map((p) => [p.id, p]));
  const questionMap = new Map(questions.filter((q) => q.isPublished).map((q) => [q.id, q]));

  return NINE_MAIN_CURRICULUM_GROUPS.map((def) => {
    const memberTopics = def.isCoreTopic
      ? topics.filter((t) => t.slug === def.primaryTopicSlug)
      : topics
          .filter((t) => !CORE_TOPIC_SLUGS.has(t.slug))
          .sort((a, b) => a.displayOrder - b.displayOrder);

    const memberTopicIds = new Set(memberTopics.map((t) => t.id));
    const topicById = new Map(memberTopics.map((t) => [t.id, t]));

    const orderedPatterns = topicPatterns
      .filter((tp) => memberTopicIds.has(tp.topicId))
      .sort((a, b) => {
        const topicA = topicById.get(a.topicId);
        const topicB = topicById.get(b.topicId);
        if (topicA && topicB && topicA.id !== topicB.id) {
          return topicA.displayOrder - topicB.displayOrder;
        }
        return a.displayOrder - b.displayOrder;
      })
      .map((tp) => ({
        topicSlug: topicById.get(tp.topicId)?.slug ?? "",
        topicPattern: tp,
        pattern: patternById.get(tp.patternId),
      }));

    const tpIds = new Set(orderedPatterns.map((item) => item.topicPattern.id));
    const distinctQuestionIds = new Set(
      assignments.filter((a) => tpIds.has(a.topicPatternId)).map((a) => a.questionId)
    );

    let total = 0;
    let solved = 0;
    let attempted = 0;
    let needsRevision = 0;
    let notStarted = 0;

    for (const qId of distinctQuestionIds) {
      if (!questionMap.has(qId)) continue;
      total += 1;
      const status = progressByQuestionId[qId]?.status ?? "not_started";
      if (status === "solved") solved += 1;
      else if (status === "attempted") attempted += 1;
      else if (status === "needs_revision") needsRevision += 1;
      else notStarted += 1;
    }

    const completionPercent = total === 0 ? 0 : Math.round((solved / total) * 100);

    return {
      def,
      topics: memberTopics,
      orderedPatterns,
      stats: { total, solved, attempted, needsRevision, notStarted, completionPercent },
    };
  });
}
