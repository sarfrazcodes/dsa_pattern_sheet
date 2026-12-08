import type {
  Pattern,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
} from "@/domain/types";
import { NINE_MAIN_CURRICULUM_GROUPS } from "@/domain/curriculumHierarchy";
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
  isSharedPattern?: boolean;
}

export interface LearningMapEdge {
  from: string;
  to: string;
}

interface StaticPatternDef {
  slug: string;
  name: string;
  /** Topic slugs (core or advanced subtopic slugs, mapped into the 9 main topics). */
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
    topics: ["arrays", "dynamic-programming"],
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
    topics: ["stacks", "strings"],
  },
  {
    slug: "stack-simulation-expression-evaluation",
    name: "Expression Evaluation",
    topics: ["stacks"],
  },
  { slug: "monotonic-stack", name: "Monotonic Stack", topics: ["stacks", "arrays"] },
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
  { slug: "deque-monotonic-queue", name: "Monotonic Deque", topics: ["queues", "arrays"] },
  {
    slug: "linked-list-fundamentals-traversal-dummy-nodes",
    name: "Dummy Nodes & Traversal",
    topics: ["linked-lists"],
  },
  {
    slug: "fast-and-slow-pointers",
    name: "Fast & Slow Pointers",
    topics: ["linked-lists", "arrays"],
  },
  {
    slug: "linked-list-reversal-reordering",
    name: "List Reversal & Reorder",
    topics: ["linked-lists"],
  },
  {
    slug: "linked-list-merge-doubly-circular-design",
    name: "Merge & LRU Design",
    topics: ["linked-lists", "hash-tables-and-hashing"],
  },
  {
    slug: "string-fundamentals-frequency-anagrams",
    name: "Anagrams & Frequency",
    topics: ["strings", "hash-tables-and-hashing"],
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
    topics: ["trees", "dynamic-programming"],
  },
  { slug: "tree-lca-binary-lifting", name: "LCA & Binary Lifting", topics: ["trees", "graphs"] },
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
    topics: ["graphs", "queues"],
  },
  {
    slug: "graph-weighted-shortest-paths",
    name: "Shortest Paths (Dijkstra)",
    topics: ["graphs", "heaps-and-priority-queues"],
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
  {
    slug: "dp-grid-matrix",
    name: "Grid & Matrix DP",
    topics: ["dynamic-programming", "arrays", "graphs"],
  },
  {
    slug: "dp-knapsack-subset-sum-coin-change",
    name: "Knapsack & Coin Change",
    topics: ["dynamic-programming"],
  },
  {
    slug: "dp-lis-increasing-subsequence",
    name: "LIS Subsequence DP",
    topics: ["dynamic-programming", "searching-and-binary-search"],
  },
  {
    slug: "dp-lcs-string-dp",
    name: "LCS & String DP",
    topics: ["dynamic-programming", "strings"],
  },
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
  {
    slug: "dp-bitmask",
    name: "Bitmask DP",
    topics: ["dynamic-programming", "bit-manipulation"],
  },
  {
    slug: "dp-digit-dp",
    name: "Digit DP",
    topics: ["dynamic-programming", "mathematical-algorithms"],
  },
  {
    slug: "heaps-and-priority-queues",
    name: "Two Heaps & Top-K",
    topics: ["heaps-and-priority-queues"],
  },
  { slug: "tries", name: "Tries & Bitwise XOR", topics: ["tries", "strings"] },
  {
    slug: "segment-trees-and-fenwick-trees",
    name: "Segment & Fenwick Trees",
    topics: ["segment-trees-and-fenwick-trees", "arrays"],
  },
  {
    slug: "recursion-divide-conquer",
    name: "Divide & Conquer",
    topics: ["recursion"],
  },
  {
    slug: "backtracking",
    name: "Backtracking Search",
    topics: ["backtracking", "trees"],
  },
  {
    slug: "greedy-algorithms",
    name: "Greedy & Intervals",
    topics: ["greedy-algorithms", "arrays"],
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
    topics: ["advanced-range-query-algorithms", "arrays"],
  },
];

const CORE_SLUGS = new Set(
  NINE_MAIN_CURRICULUM_GROUPS.filter((g) => g.isCoreTopic).map((g) => g.slug)
);

function toMainGroupSlug(topicSlug: string): string {
  return CORE_SLUGS.has(topicSlug) ? topicSlug : "algorithms-advanced";
}

function getMainGroupHref(groupSlug: string): string {
  return groupSlug === "algorithms-advanced"
    ? "/topics#algorithms-advanced"
    : `/topics/${groupSlug}`;
}

function computeEllipsePosition(
  index: number,
  total: number,
  yBase: number,
  radiusX: number,
  radiusZ: number,
  yWave = 0.14
): [number, number, number] {
  const angle = (index / Math.max(1, total)) * Math.PI * 2 - Math.PI / 2;
  const x = Number((Math.cos(angle) * radiusX).toFixed(2));
  const z = Number((Math.sin(angle) * radiusZ).toFixed(2));
  const y = Number((yBase + (index % 2 === 0 ? 1 : -1) * yWave).toFixed(2));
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

  // Level 1: The 9 Main Curriculum Topics
  const mainPosBySlug = new Map<string, [number, number, number]>();
  const mainNodeIdBySlug = new Map<string, string>();
  const mainNameBySlug = new Map<string, string>();

  NINE_MAIN_CURRICULUM_GROUPS.forEach((group, idx) => {
    const id = `topic-${group.slug}`;
    const pos = computeEllipsePosition(
      idx,
      NINE_MAIN_CURRICULUM_GROUPS.length,
      2.2,
      5.4,
      2.7,
      0.16
    );
    mainPosBySlug.set(group.slug, pos);
    mainNodeIdBySlug.set(group.slug, id);
    mainNameBySlug.set(group.slug, group.name);

    nodes.push({
      id,
      label: `${group.numberLabel}. ${group.name === "Algorithms & Advanced Data Structures" ? "Algorithms & Adv." : group.name}`,
      subtitle: `Level 1 · Topic ${group.numberLabel} · ${group.name}`,
      level: 1,
      kind: "topic",
      position: pos,
      href: getMainGroupHref(group.slug),
    });
  });

  // Helper to place Level 2 patterns around the centroid of their linked main topics
  const groupPatternCounter = new Map<string, number>();
  const placePatternNode = (
    slug: string,
    name: string,
    linkedMainSlugs: string[],
    href: string
  ): string => {
    const uniqueMainSlugs = Array.from(new Set(linkedMainSlugs));
    const primarySlug = uniqueMainSlugs[0] ?? "arrays";
    const isShared = uniqueMainSlugs.length > 1;

    // Centroid of linked main topics
    let cx = 0;
    let cz = 0;
    let count = 0;
    for (const mSlug of uniqueMainSlugs) {
      const p = mainPosBySlug.get(mSlug);
      if (p) {
        cx += p[0];
        cz += p[2];
        count++;
      }
    }
    if (count > 0) {
      cx /= count;
      cz /= count;
    }

    // Fan out patterns belonging to the same primary cluster
    const clusterKey = isShared ? `shared-${primarySlug}` : primarySlug;
    const localIdx = groupPatternCounter.get(clusterKey) ?? 0;
    groupPatternCounter.set(clusterKey, localIdx + 1);

    const fanAngle = localIdx * 1.15;
    const fanRadius = isShared ? 0.55 + (localIdx % 3) * 0.3 : 0.75 + (localIdx % 3) * 0.38;
    const px = Number((cx * 0.86 + Math.cos(fanAngle) * fanRadius).toFixed(2));
    const pz = Number((cz * 0.86 + Math.sin(fanAngle) * fanRadius).toFixed(2));
    const py = Number((isShared ? 0.28 : -0.05 + (localIdx % 2) * 0.12).toFixed(2));

    const patNodeId = `pat-${slug}`;
    const linkedNames = uniqueMainSlugs
      .map((s) => mainNameBySlug.get(s) ?? s)
      .join(" ↔ ");

    nodes.push({
      id: patNodeId,
      label: name,
      subtitle: isShared
        ? `Level 2 · Shared Pattern (${linkedNames})`
        : `Level 2 · Pattern (${linkedNames})`,
      level: 2,
      kind: "pattern",
      position: [px, py, pz],
      href,
      isSharedPattern: isShared,
    });

    for (const mSlug of uniqueMainSlugs) {
      const tNodeId = mainNodeIdBySlug.get(mSlug);
      if (tNodeId) addEdge(tNodeId, patNodeId);
    }

    return patNodeId;
  };

  const patternNodeIdBySlug = new Map<string, string>();
  const patternNodeIdById = new Map<string, string>();
  const patternPosById = new Map<string, [number, number, number]>();

  if (useLive && input) {
    const topicById = new Map(input.topics.map((t) => [t.id, t]));
    const tpByPatternId = new Map<string, TopicPattern[]>();
    for (const tp of input.topicPatterns) {
      const list = tpByPatternId.get(tp.patternId) ?? [];
      list.push(tp);
      tpByPatternId.set(tp.patternId, list);
    }

    // Merge static cross-topic awareness with live topic_patterns
    const staticTopicsBySlug = new Map(
      ALL_CURRICULUM_PATTERNS.map((p) => [p.slug, p.topics])
    );

    input.patterns.forEach((p) => {
      const links = tpByPatternId.get(p.id) ?? [];
      const firstTopic = links[0] ? topicById.get(links[0].topicId) : undefined;
      const primaryTopicSlug = firstTopic?.slug ?? "arrays";

      const liveMainSlugs = links
        .map((l) => topicById.get(l.topicId)?.slug)
        .filter((s): s is string => Boolean(s))
        .map(toMainGroupSlug);

      const staticMainSlugs = (staticTopicsBySlug.get(p.slug) ?? []).map(toMainGroupSlug);
      const combinedMainSlugs = Array.from(new Set([...liveMainSlugs, ...staticMainSlugs]));
      if (combinedMainSlugs.length === 0) combinedMainSlugs.push("algorithms-advanced");

      const patNodeId = placePatternNode(
        p.slug,
        p.name,
        combinedMainSlugs,
        `/patterns/${primaryTopicSlug}/${p.slug}`
      );
      patternNodeIdBySlug.set(p.slug, patNodeId);
      patternNodeIdById.set(p.id, patNodeId);
      const created = nodes[nodes.length - 1];
      patternPosById.set(patNodeId, created.position);
    });

    // Level 3: Curated Problems connected to their patterns
    const questionById = new Map(input.questions.map((q) => [q.id, q]));
    const tpById = new Map(input.topicPatterns.map((tp) => [tp.id, tp]));
    const pickedQuestions: { q: Question; patNodeId: string }[] = [];
    const seenQ = new Set<string>();
    const perPatternCount = new Map<string, number>();

    for (const a of input.assignments) {
      if (pickedQuestions.length >= 24) break;
      const tp = tpById.get(a.topicPatternId);
      if (!tp) continue;
      const patNodeId = patternNodeIdById.get(tp.patternId);
      if (!patNodeId) continue;
      const count = perPatternCount.get(patNodeId) ?? 0;
      if (count >= 1) continue;
      if (seenQ.has(a.questionId)) continue;
      const q = questionById.get(a.questionId);
      if (!q || !q.isPublished) continue;
      seenQ.add(q.id);
      perPatternCount.set(patNodeId, count + 1);
      pickedQuestions.push({ q, patNodeId });
    }

    pickedQuestions.forEach(({ q, patNodeId }, idx) => {
      const pPos = patternPosById.get(patNodeId) ?? [0, 0, 0];
      const qNodeId = `q-${q.platform}-${q.platformProblemId}`;
      const angle = idx * 0.9;
      nodes.push({
        id: qNodeId,
        label: q.title,
        subtitle: `Level 3 · ${q.platform === "leetcode" ? "LeetCode" : "Codeforces"} #${q.platformProblemId} · ${q.difficulty}`,
        level: 3,
        kind: "question",
        position: [
          Number((pPos[0] + Math.cos(angle) * 0.45).toFixed(2)),
          -1.85,
          Number((pPos[2] + Math.sin(angle) * 0.45).toFixed(2)),
        ],
        href: q.canonicalUrl,
        external: true,
      });
      addEdge(patNodeId, qNodeId);
    });

    return { nodes, edges };
  }

  // Static fallback: all 9 Main Topics + all 47 Patterns + representative problems
  ALL_CURRICULUM_PATTERNS.forEach((p) => {
    const primaryTopicSlug = p.topics[0] ?? "arrays";
    const mainSlugs = p.topics.map(toMainGroupSlug);
    const patNodeId = placePatternNode(
      p.slug,
      p.name,
      mainSlugs,
      `/patterns/${primaryTopicSlug}/${p.slug}`
    );
    patternNodeIdBySlug.set(p.slug, patNodeId);
    patternPosById.set(patNodeId, nodes[nodes.length - 1].position);
  });

  const staticQuestionLinks: Array<{ qIndex: number; patSlug: string }> = [
    { qIndex: 0, patSlug: "two-pointers" },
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
    const pPos = patternPosById.get(patNodeId) ?? [0, 0, 0];
    const qNodeId = `q-${q.platform}-${q.platformProblemId}`;
    nodes.push({
      id: qNodeId,
      label: q.title,
      subtitle: `Level 3 · ${q.platform === "leetcode" ? "LeetCode" : "Codeforces"} #${q.platformProblemId} · ${q.difficulty}`,
      level: 3,
      kind: "question",
      position: [
        Number((pPos[0] + Math.cos(idx) * 0.45).toFixed(2)),
        -1.85,
        Number((pPos[2] + Math.sin(idx) * 0.45).toFixed(2)),
      ],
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
