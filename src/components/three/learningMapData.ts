import type {
  Pattern,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
} from "@/domain/types";
import { SEED_TOPICS } from "@/lib/seed/curriculum";
import { SEED_QUESTIONS } from "@/lib/seed/questions";

export type MapNodeKind = "topic" | "pattern" | "question";

export interface LearningMapNode {
  id: string;
  label: string;
  subtitle: string;
  level: 1 | 2 | 3;
  kind: MapNodeKind;
  position: [number, number, number];
  href: string;
  external?: boolean;
}

export interface LearningMapEdge {
  from: string;
  to: string;
}

interface StaticPatternDef {
  slug: string;
  name: string;
  topics: string[];
}

export const ALL_CURRICULUM_PATTERNS: StaticPatternDef[] = [
  { slug: "two-pointers", name: "Two Pointers", topics: ["arrays", "strings", "linked-lists"] },
  { slug: "sliding-window", name: "Sliding Window", topics: ["arrays", "strings"] },
  { slug: "prefix-sum-difference-array", name: "Prefix Sum & Difference", topics: ["arrays"] },
  {
    slug: "hashing-frequency-counting",
    name: "Hashing & Frequency",
    topics: ["arrays", "hash-tables-and-hashing"],
  },
  {
    slug: "kadanes-algorithm-maximum-subarray",
    name: "Kadane's Algorithm",
    topics: ["arrays"],
  },
  {
    slug: "binary-search-on-arrays",
    name: "Binary Search on Arrays",
    topics: ["arrays", "searching-and-binary-search"],
  },
  {
    slug: "sorting-and-partitioning",
    name: "Sorting & Partitioning",
    topics: ["arrays", "sorting-algorithms"],
  },
  {
    slug: "stack-fundamentals-bracket-processing",
    name: "Stack Brackets",
    topics: ["stacks"],
  },
  {
    slug: "stack-simulation-expression-evaluation",
    name: "Expression Evaluation",
    topics: ["stacks"],
  },
  { slug: "monotonic-stack", name: "Monotonic Stack", topics: ["stacks"] },
  {
    slug: "queue-fundamentals-implementation-simulation",
    name: "Queue Simulation",
    topics: ["queues"],
  },
  {
    slug: "breadth-first-search",
    name: "Breadth-First Search",
    topics: ["queues", "trees", "graphs"],
  },
  { slug: "deque-monotonic-queue", name: "Monotonic Deque", topics: ["queues"] },
  {
    slug: "linked-list-fundamentals-traversal-dummy-nodes",
    name: "Dummy Nodes & Traversal",
    topics: ["linked-lists"],
  },
  {
    slug: "fast-and-slow-pointers",
    name: "Fast & Slow Pointers",
    topics: ["linked-lists"],
  },
  {
    slug: "linked-list-reversal-reordering",
    name: "List Reversal & Reorder",
    topics: ["linked-lists"],
  },
  {
    slug: "linked-list-merge-doubly-circular-design",
    name: "Merge & LRU Design",
    topics: ["linked-lists"],
  },
  {
    slug: "string-fundamentals-frequency-anagrams",
    name: "Anagrams & Frequency",
    topics: ["strings"],
  },
  {
    slug: "string-matching-kmp-z-rolling-hash",
    name: "KMP, Z & Rolling Hash",
    topics: ["strings", "string-matching-algorithms"],
  },
  {
    slug: "depth-first-search",
    name: "Depth-First Search",
    topics: ["trees", "graphs"],
  },
  {
    slug: "tree-recursion-diameter-path-dp",
    name: "Tree Diameter & Path DP",
    topics: ["trees"],
  },
  { slug: "tree-lca-binary-lifting", name: "LCA & Binary Lifting", topics: ["trees"] },
  {
    slug: "binary-search-tree-operations-validation",
    name: "BST Operations & Validation",
    topics: ["trees", "binary-search-trees"],
  },
  {
    slug: "graph-cycle-detection-bipartite",
    name: "Cycle & Bipartite",
    topics: ["graphs"],
  },
  {
    slug: "graph-topological-sorting-dag",
    name: "Topological Sort (DAG)",
    topics: ["graphs"],
  },
  {
    slug: "graph-weighted-shortest-paths",
    name: "Shortest Paths (Dijkstra)",
    topics: ["graphs"],
  },
  {
    slug: "graph-dsu-union-find-mst",
    name: "Union Find & MST",
    topics: ["graphs", "disjoint-set-union"],
  },
  {
    slug: "1d-dynamic-programming",
    name: "1D Linear DP",
    topics: ["dynamic-programming"],
  },
  { slug: "dp-grid-matrix", name: "Grid & Matrix DP", topics: ["dynamic-programming"] },
  {
    slug: "dp-knapsack-subset-sum-coin-change",
    name: "Knapsack & Coin Change",
    topics: ["dynamic-programming"],
  },
  {
    slug: "dp-lis-increasing-subsequence",
    name: "LIS Subsequence DP",
    topics: ["dynamic-programming"],
  },
  { slug: "dp-lcs-string-dp", name: "LCS & String DP", topics: ["dynamic-programming"] },
  {
    slug: "dp-interval-partition",
    name: "Interval & Partition DP",
    topics: ["dynamic-programming"],
  },
  {
    slug: "dp-tree-rerooting",
    name: "Tree DP & Rerooting",
    topics: ["dynamic-programming", "trees"],
  },
  { slug: "dp-bitmask", name: "Bitmask DP", topics: ["dynamic-programming"] },
  { slug: "dp-digit-dp", name: "Digit DP", topics: ["dynamic-programming"] },
  {
    slug: "heaps-and-priority-queues",
    name: "Two Heaps & Top-K",
    topics: ["heaps-and-priority-queues"],
  },
  { slug: "tries", name: "Tries & Bitwise XOR", topics: ["tries"] },
  {
    slug: "segment-trees-and-fenwick-trees",
    name: "Segment & Fenwick Trees",
    topics: ["segment-trees-and-fenwick-trees"],
  },
  {
    slug: "recursion-divide-conquer",
    name: "Divide & Conquer",
    topics: ["recursion"],
  },
  { slug: "backtracking", name: "Backtracking Search", topics: ["backtracking"] },
  {
    slug: "greedy-algorithms",
    name: "Greedy & Intervals",
    topics: ["greedy-algorithms"],
  },
  {
    slug: "bit-manipulation",
    name: "Bitmasks & XOR Basis",
    topics: ["bit-manipulation"],
  },
  {
    slug: "mathematical-algorithms",
    name: "Combinatorics & Matrix Exp",
    topics: ["mathematical-algorithms"],
  },
  {
    slug: "number-theory",
    name: "Sieves, GCD & Mod Inverse",
    topics: ["number-theory"],
  },
  {
    slug: "computational-geometry",
    name: "Convex Hull & Sweep Line",
    topics: ["computational-geometry"],
  },
  {
    slug: "advanced-range-query-algorithms",
    name: "Mo's & Sparse Table",
    topics: ["advanced-range-query-algorithms"],
  },
];

function computeRingPosition(
  index: number,
  total: number,
  yBase: number,
  radiusX: number,
  radiusZ: number,
  yWave = 0.18
): [number, number, number] {
  const angle = (index / Math.max(1, total)) * Math.PI * 2 - Math.PI / 2;
  const x = Number((Math.cos(angle) * radiusX).toFixed(2));
  const z = Number((Math.sin(angle) * radiusZ).toFixed(2));
  const y = Number((yBase + ((index % 2 === 0 ? 1 : -1) * yWave)).toFixed(2));
  return [x, y, z];
}

export function buildLearningMapGraph(input?: {
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  questions: Question[];
  assignments: QuestionPatternAssignment[];
}): { nodes: LearningMapNode[]; edges: LearningMapEdge[] } {
  const useLive = Boolean(input && input.topics.length >= 20 && input.patterns.length >= 20);

  const topics = useLive && input ? [...input.topics].sort((a, b) => a.displayOrder - b.displayOrder) : SEED_TOPICS;

  const nodes: LearningMapNode[] = [];
  const edges: LearningMapEdge[] = [];
  const edgeKeys = new Set<string>();

  const addEdge = (from: string, to: string) => {
    const key = `${from}->${to}`;
    if (!edgeKeys.has(key)) {
      edgeKeys.add(key);
      edges.push({ from, to });
    }
  };

  // Level 1: All Data Structures (inner ring) + Algorithms (outer ring)
  const dataStructures = topics.filter((t) => t.category === "data_structure");
  const algorithms = topics.filter((t) => t.category !== "data_structure");
  const topicNodeIdBySlug = new Map<string, string>();
  const topicNodeIdById = new Map<string, string>();

  dataStructures.forEach((t, idx) => {
    const id = `topic-${t.slug}`;
    topicNodeIdBySlug.set(t.slug, id);
    topicNodeIdById.set(t.id, id);
    nodes.push({
      id,
      label: t.name,
      subtitle: "Level 1 · Data Structure",
      level: 1,
      kind: "topic",
      position: computeRingPosition(idx, dataStructures.length, 2.05, 4.1, 2.0, 0.22),
      href: `/topics/${t.slug}`,
    });
  });

  algorithms.forEach((t, idx) => {
    const id = `topic-${t.slug}`;
    topicNodeIdBySlug.set(t.slug, id);
    topicNodeIdById.set(t.id, id);
    nodes.push({
      id,
      label: t.name,
      subtitle: "Level 1 · Algorithmic Paradigm",
      level: 1,
      kind: "topic",
      position: computeRingPosition(idx, algorithms.length, 2.45, 6.2, 3.1, 0.2),
      href: `/topics/${t.slug}`,
    });
  });

  // Level 2: All Patterns (arranged in two concentric rings)
  const patternNodeIdBySlug = new Map<string, string>();
  const patternNodeIdById = new Map<string, string>();

  if (useLive && input) {
    const topicById = new Map(topics.map((t) => [t.id, t]));
    const tpByPatternId = new Map<string, TopicPattern[]>();
    for (const tp of input.topicPatterns) {
      const list = tpByPatternId.get(tp.patternId) ?? [];
      list.push(tp);
      tpByPatternId.set(tp.patternId, list);
    }

    input.patterns.forEach((p, idx) => {
      const id = `pat-${p.slug}`;
      patternNodeIdBySlug.set(p.slug, id);
      patternNodeIdById.set(p.id, id);
      const links = tpByPatternId.get(p.id) ?? [];
      const firstTopic = links[0] ? topicById.get(links[0].topicId) : undefined;
      const primaryTopicSlug = firstTopic?.slug ?? "arrays";
      const linkedNames = links
        .map((l) => topicById.get(l.topicId)?.name)
        .filter(Boolean)
        .join(", ");

      const isInner = idx % 2 === 0;
      const ringIdx = Math.floor(idx / 2);
      const ringTotal = Math.ceil(input.patterns.length / 2);

      nodes.push({
        id,
        label: p.name,
        subtitle: linkedNames
          ? `Level 2 · Pattern (${linkedNames})`
          : "Level 2 · Reusable Pattern",
        level: 2,
        kind: "pattern",
        position: computeRingPosition(
          ringIdx,
          ringTotal,
          isInner ? 0.0 : 0.25,
          isInner ? 3.8 : 6.0,
          isInner ? 1.85 : 2.95,
          0.12
        ),
        href: `/patterns/${primaryTopicSlug}/${p.slug}`,
      });

      for (const l of links) {
        const tNodeId = topicNodeIdById.get(l.topicId);
        if (tNodeId) addEdge(tNodeId, id);
      }
    });

    // Level 3: Sample up to 28 representative problems across patterns
    const questionById = new Map(input.questions.map((q) => [q.id, q]));
    const tpById = new Map(input.topicPatterns.map((tp) => [tp.id, tp]));
    const pickedQuestions: { q: Question; patNodeId: string }[] = [];
    const seenQ = new Set<string>();
    const perPatternCount = new Map<string, number>();

    for (const a of input.assignments) {
      if (pickedQuestions.length >= 28) break;
      const tp = tpById.get(a.topicPatternId);
      if (!tp) continue;
      const patNodeId = patternNodeIdById.get(tp.patternId);
      if (!patNodeId) continue;
      const count = perPatternCount.get(patNodeId) ?? 0;
      if (count >= 1 && pickedQuestions.length < 20) continue;
      if (seenQ.has(a.questionId)) continue;
      const q = questionById.get(a.questionId);
      if (!q || !q.isPublished) continue;
      seenQ.add(q.id);
      perPatternCount.set(patNodeId, count + 1);
      pickedQuestions.push({ q, patNodeId });
    }

    pickedQuestions.forEach(({ q, patNodeId }, idx) => {
      const qNodeId = `q-${q.platform}-${q.platformProblemId}`;
      nodes.push({
        id: qNodeId,
        label: q.title,
        subtitle: `Level 3 · ${q.platform === "leetcode" ? "LeetCode" : "Codeforces"} #${q.platformProblemId} · ${q.difficulty}`,
        level: 3,
        kind: "question",
        position: computeRingPosition(idx, pickedQuestions.length, -1.85, 5.2, 2.4, 0.14),
        href: q.canonicalUrl,
        external: true,
      });
      addEdge(patNodeId, qNodeId);
    });

    return { nodes, edges };
  }

  // Static fallback: all 25 topics + all 47 patterns + representative problems
  ALL_CURRICULUM_PATTERNS.forEach((p, idx) => {
    const id = `pat-${p.slug}`;
    patternNodeIdBySlug.set(p.slug, id);
    const primaryTopicSlug = p.topics[0] ?? "arrays";
    const isInner = idx % 2 === 0;
    const ringIdx = Math.floor(idx / 2);
    const ringTotal = Math.ceil(ALL_CURRICULUM_PATTERNS.length / 2);

    nodes.push({
      id,
      label: p.name,
      subtitle: `Level 2 · Pattern (${p.topics.join(", ")})`,
      level: 2,
      kind: "pattern",
      position: computeRingPosition(
        ringIdx,
        ringTotal,
        isInner ? 0.0 : 0.25,
        isInner ? 3.8 : 6.0,
        isInner ? 1.85 : 2.95,
        0.12
      ),
      href: `/patterns/${primaryTopicSlug}/${p.slug}`,
    });

    for (const tSlug of p.topics) {
      const tNodeId = topicNodeIdBySlug.get(tSlug);
      if (tNodeId) addEdge(tNodeId, id);
    }
  });

  // Connect representative Level 3 questions from SEED_QUESTIONS
  const staticQuestionLinks: Array<{ qIndex: number; patSlug: string }> = [
    { qIndex: 0, patSlug: "two-pointers" },
    { qIndex: 1, patSlug: "two-pointers" },
    { qIndex: 2, patSlug: "two-pointers" },
    { qIndex: 3, patSlug: "sliding-window" },
    { qIndex: 6, patSlug: "fast-and-slow-pointers" },
    { qIndex: 10, patSlug: "monotonic-stack" },
    { qIndex: 14, patSlug: "binary-search-on-arrays" },
    { qIndex: 18, patSlug: "depth-first-search" },
    { qIndex: 20, patSlug: "breadth-first-search" },
    { qIndex: 22, patSlug: "1d-dynamic-programming" },
  ];

  staticQuestionLinks.forEach(({ qIndex, patSlug }, idx) => {
    const q = SEED_QUESTIONS[qIndex];
    const patNodeId = patternNodeIdBySlug.get(patSlug);
    if (!q || !patNodeId) return;
    const qNodeId = `q-${q.platform}-${q.platformProblemId}`;
    nodes.push({
      id: qNodeId,
      label: q.title,
      subtitle: `Level 3 · ${q.platform === "leetcode" ? "LeetCode" : "Codeforces"} #${q.platformProblemId} · ${q.difficulty}`,
      level: 3,
      kind: "question",
      position: computeRingPosition(idx, staticQuestionLinks.length, -1.85, 5.0, 2.2, 0.14),
      href: q.canonicalUrl,
      external: true,
    });
    addEdge(patNodeId, qNodeId);
  });

  return { nodes, edges };
}

const DEFAULT_GRAPH = buildLearningMapGraph();
export const LEARNING_MAP_NODES: LearningMapNode[] = DEFAULT_GRAPH.nodes;
export const LEARNING_MAP_EDGES: LearningMapEdge[] = DEFAULT_GRAPH.edges;
