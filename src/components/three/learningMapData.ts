import type {
  Pattern,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
} from "@/domain/types";
import { NINE_MAIN_CURRICULUM_GROUPS } from "@/domain/curriculumHierarchy";

export type MapNodeKind = "topic" | "pattern" | "question";

export interface LearningMapNode {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  connections: string[];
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
  description: string;
  /** Topic slugs (core or advanced subtopic slugs, mapped into the 9 main topics). */
  topics: string[];
}

export const ALL_CURRICULUM_PATTERNS: StaticPatternDef[] = [
  {
    slug: "two-pointers",
    name: "Two Pointers",
    description:
      "Coordinated dual-index or dual-reference traversal eliminating redundant O(N²) nested scans on sorted arrays, strings, and linked lists.",
    topics: ["arrays", "strings", "linked-lists"],
  },
  {
    slug: "sliding-window",
    name: "Sliding Window",
    description:
      "Dynamic contiguous range maintaining a validity invariant as the right pointer expands and the left pointer contracts in O(N).",
    topics: ["arrays", "strings"],
  },
  {
    slug: "prefix-sum-difference-array",
    name: "Prefix Sum & Difference",
    description:
      "Precomputed cumulative sums for O(1) range queries and difference arrays for O(1) offline range updates.",
    topics: ["arrays"],
  },
  {
    slug: "hashing-frequency-counting",
    name: "Hashing & Frequency",
    description:
      "Hash maps and frequency tables enabling O(1) complement lookups, subarray prefix matching, and grouping.",
    topics: ["arrays", "hash-tables-and-hashing"],
  },
  {
    slug: "kadanes-algorithm-maximum-subarray",
    name: "Kadane's Algorithm",
    description:
      "Linear-time maximum subarray optimization deciding at each index whether to extend the current subarray or start fresh.",
    topics: ["arrays", "dynamic-programming"],
  },
  {
    slug: "binary-search-on-arrays",
    name: "Binary Search on Arrays",
    description:
      "Logarithmic divide-and-conquer over sorted, rotated, or monotonic predicate spaces.",
    topics: ["arrays", "searching-and-binary-search"],
  },
  {
    slug: "sorting-and-partitioning",
    name: "Sorting & Partitioning",
    description:
      "Custom comparators, interval merging, and in-place 3-way partitioning to expose order and eliminate nested checks.",
    topics: ["arrays", "sorting-algorithms"],
  },
  {
    slug: "stack-fundamentals-bracket-processing",
    name: "Stack Brackets",
    description:
      "LIFO matching and nesting depth tracking for parentheses, tags, and balanced syntactic structures.",
    topics: ["stacks", "strings"],
  },
  {
    slug: "stack-simulation-expression-evaluation",
    name: "Expression Evaluation",
    description:
      "Operator-precedence parsing, postfix/infix evaluation, and undo/redo state simulation using stacks.",
    topics: ["stacks"],
  },
  {
    slug: "monotonic-stack",
    name: "Monotonic Stack",
    description:
      "Maintains strictly increasing or decreasing elements to find next/previous greater or smaller boundaries in O(N).",
    topics: ["stacks", "arrays"],
  },
  {
    slug: "queue-fundamentals-implementation-simulation",
    name: "Queue Simulation",
    description:
      "FIFO buffering, circular queues, and stream/event scheduling simulations.",
    topics: ["queues"],
  },
  {
    slug: "breadth-first-search",
    name: "Breadth-First Search",
    description:
      "Level-order queue traversal for shortest paths in unweighted graphs, multi-source spread, and tree level queries.",
    topics: ["queues", "trees", "graphs"],
  },
  {
    slug: "deque-monotonic-queue",
    name: "Monotonic Deque",
    description:
      "Double-ended queue tracking sliding-window minimums/maximums in amortized O(1) per element.",
    topics: ["queues", "arrays"],
  },
  {
    slug: "linked-list-fundamentals-traversal-dummy-nodes",
    name: "Dummy Nodes & Traversal",
    description:
      "Sentinel dummy heads and pointer manipulation to handle head deletions and list construction cleanly.",
    topics: ["linked-lists"],
  },
  {
    slug: "fast-and-slow-pointers",
    name: "Fast & Slow Pointers",
    description:
      "Two-speed pointer traversal for cycle detection (Floyd's algorithm), midpoint discovery, and loop entry.",
    topics: ["linked-lists", "arrays"],
  },
  {
    slug: "linked-list-reversal-reordering",
    name: "List Reversal & Reorder",
    description:
      "In-place pointer rewiring to reverse full lists, k-groups, or fold/interleave nodes in O(1) extra space.",
    topics: ["linked-lists"],
  },
  {
    slug: "linked-list-merge-doubly-circular-design",
    name: "Merge & LRU Design",
    description:
      "Combining sorted lists and pairing doubly linked lists with hash maps for O(1) LRU/LFU caches.",
    topics: ["linked-lists", "hash-tables-and-hashing"],
  },
  {
    slug: "string-fundamentals-frequency-anagrams",
    name: "Anagrams & Frequency",
    description:
      "Fixed-size character counts, palindrome checks, and canonical signatures for anagram grouping.",
    topics: ["strings", "hash-tables-and-hashing"],
  },
  {
    slug: "string-matching-kmp-z-rolling-hash",
    name: "KMP, Z & Rolling Hash",
    description:
      "Linear-time pattern matching using prefix functions (KMP), Z-arrays, and polynomial rolling hashes.",
    topics: ["strings", "string-matching-algorithms"],
  },
  {
    slug: "depth-first-search",
    name: "Depth-First Search",
    description:
      "Recursive or stack-driven exploration for connected components, paths, cycles, and tree traversals.",
    topics: ["trees", "graphs"],
  },
  {
    slug: "tree-recursion-diameter-path-dp",
    name: "Tree Diameter & Path DP",
    description:
      "Bottom-up subtree aggregation returning height/best-path while updating global diameter or max path sum.",
    topics: ["trees", "dynamic-programming"],
  },
  {
    slug: "tree-lca-binary-lifting",
    name: "LCA & Binary Lifting",
    description:
      "Lowest common ancestor queries and O(log N) k-th ancestor jumps via binary lifting tables.",
    topics: ["trees", "graphs"],
  },
  {
    slug: "binary-search-tree-operations-validation",
    name: "BST Operations & Validation",
    description:
      "Ordered tree invariants, inorder successor/predecessor, range pruning, and BST validation.",
    topics: ["trees", "binary-search-trees"],
  },
  {
    slug: "graph-cycle-detection-bipartite",
    name: "Cycle & Bipartite",
    description:
      "3-color DFS / parent tracking for cycle detection and 2-coloring BFS/DFS for bipartite checks.",
    topics: ["graphs"],
  },
  {
    slug: "graph-topological-sorting-dag",
    name: "Topological Sort (DAG)",
    description:
      "Kahn's indegree BFS and post-order DFS for dependency resolution and longest paths in DAGs.",
    topics: ["graphs", "queues"],
  },
  {
    slug: "graph-weighted-shortest-paths",
    name: "Shortest Paths (Dijkstra)",
    description:
      "Priority-queue relaxation (Dijkstra), Bellman-Ford negative edges, and Floyd-Warshall all-pairs shortest paths.",
    topics: ["graphs", "heaps-and-priority-queues"],
  },
  {
    slug: "graph-dsu-union-find-mst",
    name: "Union Find & MST",
    description:
      "Disjoint Set Union with path compression/rank for dynamic connectivity and Kruskal's Minimum Spanning Tree.",
    topics: ["graphs", "disjoint-set-union"],
  },
  {
    slug: "1d-dynamic-programming",
    name: "1D Linear DP",
    description:
      "Linear state recurrence where dp[i] transitions from a bounded set of prior states with O(1) space optimization.",
    topics: ["dynamic-programming"],
  },
  {
    slug: "dp-grid-matrix",
    name: "Grid & Matrix DP",
    description:
      "2D state tables over grids for path counting, min-cost traversal, and maximal square/rectangle submatrices.",
    topics: ["dynamic-programming", "arrays", "graphs"],
  },
  {
    slug: "dp-knapsack-subset-sum-coin-change",
    name: "Knapsack & Coin Change",
    description:
      "0/1 and unbounded capacity/target recurrences for subset sums, partitioning, and combination counting.",
    topics: ["dynamic-programming"],
  },
  {
    slug: "dp-lis-increasing-subsequence",
    name: "LIS Subsequence DP",
    description:
      "Longest increasing subsequence via O(N²) DP or O(N log N) patience-sorting binary search.",
    topics: ["dynamic-programming", "searching-and-binary-search"],
  },
  {
    slug: "dp-lcs-string-dp",
    name: "LCS & String DP",
    description:
      "Two-sequence DP for Longest Common Subsequence, Edit Distance, and palindromic substring/subsequence states.",
    topics: ["dynamic-programming", "strings"],
  },
  {
    slug: "dp-interval-partition",
    name: "Interval & Partition DP",
    description:
      "Range states dp[l][r] splitting intervals at k for matrix chain, burst balloons, and palindrome partitioning.",
    topics: ["dynamic-programming"],
  },
  {
    slug: "dp-tree-rerooting",
    name: "Tree DP & Rerooting",
    description:
      "Subtree DP combined with top-down rerooting passes to compute answers from every node as root in O(N).",
    topics: ["dynamic-programming", "trees"],
  },
  {
    slug: "dp-bitmask",
    name: "Bitmask DP",
    description:
      "Subset-state DP using integer bitmasks for TSP, assignment problems, and small-N state compression.",
    topics: ["dynamic-programming", "bit-manipulation"],
  },
  {
    slug: "dp-digit-dp",
    name: "Digit DP",
    description:
      "Digit-by-digit bounded counting with tight/leading-zero flags over large numeric ranges [L, R].",
    topics: ["dynamic-programming", "mathematical-algorithms"],
  },
  {
    slug: "heaps-and-priority-queues",
    name: "Two Heaps & Top-K",
    description:
      "Min/max heaps for running medians, K-way merging, top-K selection, and greedy event scheduling.",
    topics: ["heaps-and-priority-queues"],
  },
  {
    slug: "tries",
    name: "Tries & Bitwise XOR",
    description:
      "Prefix trees for dictionary autocomplete/word search and bitwise tries for maximum XOR queries.",
    topics: ["tries", "strings"],
  },
  {
    slug: "segment-trees-and-fenwick-trees",
    name: "Segment & Fenwick Trees",
    description:
      "Logarithmic point/range updates and range aggregate queries over mutable arrays.",
    topics: ["segment-trees-and-fenwick-trees", "arrays"],
  },
  {
    slug: "recursion-divide-conquer",
    name: "Divide & Conquer",
    description:
      "Recursive problem splitting into independent subproblems, merge sort counting, and fast exponentiation.",
    topics: ["recursion"],
  },
  {
    slug: "backtracking",
    name: "Backtracking Search",
    description:
      "Constraint-pruned state-space search over permutations, combinations, subsets, and N-Queens.",
    topics: ["backtracking", "trees"],
  },
  {
    slug: "greedy-algorithms",
    name: "Greedy & Intervals",
    description:
      "Exchange-argument optimal local choices for interval scheduling, jump games, and resource allocation.",
    topics: ["greedy-algorithms", "arrays"],
  },
  {
    slug: "bit-manipulation",
    name: "Bitmasks & XOR Basis",
    description:
      "Bitwise parity tricks, XOR cancellation, subset masks, and linear XOR basis.",
    topics: ["bit-manipulation"],
  },
  {
    slug: "mathematical-algorithms",
    name: "Combinatorics & Matrix Exp",
    description:
      "Modular nCr, inclusion-exclusion, pigeonhole principle, and matrix exponentiation.",
    topics: ["mathematical-algorithms"],
  },
  {
    slug: "number-theory",
    name: "Sieves, GCD & Mod Inverse",
    description:
      "Euclidean GCD, Sieve of Eratosthenes, prime factorization, and Fermat/extended-GCD modular inverses.",
    topics: ["number-theory"],
  },
  {
    slug: "computational-geometry",
    name: "Convex Hull & Sweep Line",
    description:
      "Cross-product orientation tests, convex hulls, closest pairs, and sweep-line intersections.",
    topics: ["computational-geometry"],
  },
  {
    slug: "advanced-range-query-algorithms",
    name: "Mo's & Sparse Table",
    description:
      "O(1) idempotent RMQ sparse tables, offline Mo's square-root decomposition, and lazy propagation.",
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
  yWave = 0.2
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

  // Level 1: The 9 Main Curriculum Topics arranged in a spacious 3D ring
  const mainPosBySlug = new Map<string, [number, number, number]>();
  const mainNodeIdBySlug = new Map<string, string>();
  const mainNameBySlug = new Map<string, string>();
  const topicNodeById = new Map<string, LearningMapNode>();

  NINE_MAIN_CURRICULUM_GROUPS.forEach((group, idx) => {
    const id = `topic-${group.slug}`;
    const pos = computeEllipsePosition(
      idx,
      NINE_MAIN_CURRICULUM_GROUPS.length,
      0,
      5.2,
      3.9,
      0.85
    );
    mainPosBySlug.set(group.slug, pos);
    mainNodeIdBySlug.set(group.slug, id);
    mainNameBySlug.set(group.slug, group.name);

    const topicNode: LearningMapNode = {
      id,
      label: `${group.numberLabel}. ${group.name === "Algorithms & Advanced Data Structures" ? "Algorithms & Adv." : group.name}`,
      subtitle: `Area ${group.numberLabel} · ${group.name}`,
      description: group.description,
      connections: [],
      level: 1,
      kind: "topic",
      position: pos,
      href: getMainGroupHref(group.slug),
    };
    nodes.push(topicNode);
    topicNodeById.set(id, topicNode);
  });

  // Level 2: Patterns distributed in 3D orbit shells around their parent area(s)
  const groupPatternCounter = new Map<string, number>();
  const staticDescBySlug = new Map(ALL_CURRICULUM_PATTERNS.map((p) => [p.slug, p.description]));
  const staticTopicsBySlug = new Map(ALL_CURRICULUM_PATTERNS.map((p) => [p.slug, p.topics]));

  const placePatternNode = (
    slug: string,
    name: string,
    description: string,
    linkedMainSlugs: string[],
    href: string
  ) => {
    const uniqueMainSlugs = Array.from(new Set(linkedMainSlugs));
    const primarySlug = uniqueMainSlugs[0] ?? "arrays";
    const isShared = uniqueMainSlugs.length > 1;

    let cx = 0;
    let cy = 0;
    let cz = 0;
    let count = 0;
    for (const mSlug of uniqueMainSlugs) {
      const p = mainPosBySlug.get(mSlug);
      if (p) {
        cx += p[0];
        cy += p[1];
        cz += p[2];
        count++;
      }
    }
    if (count > 0) {
      cx /= count;
      cy /= count;
      cz /= count;
    }

    const clusterKey = isShared ? `shared-${primarySlug}` : primarySlug;
    const localIdx = groupPatternCounter.get(clusterKey) ?? 0;
    groupPatternCounter.set(clusterKey, localIdx + 1);

    // Golden-angle 3D orbit shell around the parent area center
    const goldenAngle = localIdx * 2.3999632;
    const elevAngle = ((localIdx % 5) - 2) * 0.42;
    const orbitRadius = isShared ? 1.05 + (localIdx % 2) * 0.38 : 1.25 + (localIdx % 3) * 0.35;
    const px = Number((cx + Math.cos(goldenAngle) * Math.cos(elevAngle) * orbitRadius).toFixed(2));
    const py = Number((cy + Math.sin(elevAngle) * orbitRadius).toFixed(2));
    const pz = Number((cz + Math.sin(goldenAngle) * Math.cos(elevAngle) * orbitRadius).toFixed(2));

    const patNodeId = `pat-${slug}`;
    const linkedNames = uniqueMainSlugs.map((s) => mainNameBySlug.get(s) ?? s);

    nodes.push({
      id: patNodeId,
      label: name,
      subtitle: isShared
        ? `Shared Pattern · Bridges ${linkedNames.length} Topics`
        : `Pattern · ${linkedNames[0] ?? "Curriculum"}`,
      description,
      connections: linkedNames,
      level: 2,
      kind: "pattern",
      position: [px, py, pz],
      href,
      isSharedPattern: isShared,
    });

    for (const mSlug of uniqueMainSlugs) {
      const tNodeId = mainNodeIdBySlug.get(mSlug);
      if (tNodeId) {
        addEdge(tNodeId, patNodeId);
        const tNode = topicNodeById.get(tNodeId);
        if (tNode) tNode.connections.push(name);
      }
    }
  };

  if (useLive && input) {
    const topicById = new Map(input.topics.map((t) => [t.id, t]));
    const tpByPatternId = new Map<string, TopicPattern[]>();
    for (const tp of input.topicPatterns) {
      const list = tpByPatternId.get(tp.patternId) ?? [];
      list.push(tp);
      tpByPatternId.set(tp.patternId, list);
    }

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

      const desc =
        p.shortDescription?.trim() ||
        staticDescBySlug.get(p.slug) ||
        "Reusable algorithmic pattern connecting problem constraints to optimal time/space complexity.";

      placePatternNode(
        p.slug,
        p.name,
        desc,
        combinedMainSlugs,
        `/patterns/${primaryTopicSlug}/${p.slug}`
      );
    });

    return { nodes, edges };
  }

  ALL_CURRICULUM_PATTERNS.forEach((p) => {
    const primaryTopicSlug = p.topics[0] ?? "arrays";
    const mainSlugs = p.topics.map(toMainGroupSlug);
    placePatternNode(
      p.slug,
      p.name,
      p.description,
      mainSlugs,
      `/patterns/${primaryTopicSlug}/${p.slug}`
    );
  });

  return { nodes, edges };
}

const DEFAULT_GRAPH = buildLearningMapGraph();
export const LEARNING_MAP_NODES: LearningMapNode[] = DEFAULT_GRAPH.nodes;
export const LEARNING_MAP_EDGES: LearningMapEdge[] = DEFAULT_GRAPH.edges;
