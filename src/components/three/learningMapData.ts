export type MapNodeKind = "topic" | "pattern" | "question";

export interface LearningMapNode {
  id: string;
  label: string;
  subtitle: string;
  kind: MapNodeKind;
  position: [number, number, number];
  href: string;
  external?: boolean;
}

export interface LearningMapEdge {
  from: string;
  to: string;
}

export const LEARNING_MAP_NODES: LearningMapNode[] = [
  // Major Topic Nodes
  {
    id: "topic-arrays",
    label: "Arrays",
    subtitle: "Data Structure · 2 Patterns",
    kind: "topic",
    position: [-3.2, 1.4, 0.4],
    href: "/topics/arrays",
  },
  {
    id: "topic-strings",
    label: "Strings",
    subtitle: "Data Structure · 2 Patterns",
    kind: "topic",
    position: [-1.4, 2.3, -1.2],
    href: "/topics/strings",
  },
  {
    id: "topic-ll",
    label: "Linked Lists",
    subtitle: "Data Structure · 2 Patterns",
    kind: "topic",
    position: [-2.8, -1.3, 1.1],
    href: "/topics/linked-lists",
  },
  {
    id: "topic-stacks",
    label: "Stacks",
    subtitle: "Data Structure · Monotonic",
    kind: "topic",
    position: [0.3, -2.0, 1.4],
    href: "/topics/stacks",
  },
  {
    id: "topic-trees",
    label: "Trees",
    subtitle: "Hierarchical · DFS & Subtree",
    kind: "topic",
    position: [2.6, 1.8, -0.8],
    href: "/topics/trees",
  },
  {
    id: "topic-graphs",
    label: "Graphs",
    subtitle: "Network · DFS & BFS",
    kind: "topic",
    position: [3.3, -0.4, 0.7],
    href: "/topics/graphs",
  },
  {
    id: "topic-bs",
    label: "Binary Search",
    subtitle: "Paradigm · Answer Bisection",
    kind: "topic",
    position: [0.2, 2.2, 1.6],
    href: "/topics/searching-and-binary-search",
  },
  {
    id: "topic-dp",
    label: "Dynamic Programming",
    subtitle: "Paradigm · Optimal Substructure",
    kind: "topic",
    position: [2.3, -2.1, -1.0],
    href: "/topics/dynamic-programming",
  },

  // Secondary Pattern Nodes
  {
    id: "pat-two-pointers",
    label: "Two Pointers",
    subtitle: "Shared Pattern · Arrays, Strings, Linked Lists",
    kind: "pattern",
    position: [-1.8, 0.4, 0.6],
    href: "/patterns/arrays/two-pointers",
  },
  {
    id: "pat-sliding-window",
    label: "Sliding Window",
    subtitle: "Shared Pattern · Arrays & Strings",
    kind: "pattern",
    position: [-1.7, 1.6, -0.3],
    href: "/patterns/arrays/sliding-window",
  },
  {
    id: "pat-fast-slow",
    label: "Fast & Slow Pointers",
    subtitle: "Pattern · Floyd's Cycle & Midpoint",
    kind: "pattern",
    position: [-1.4, -1.7, 0.5],
    href: "/patterns/linked-lists/fast-and-slow-pointers",
  },
  {
    id: "pat-monotonic-stack",
    label: "Monotonic Stack",
    subtitle: "Pattern · Next Greater / Histogram",
    kind: "pattern",
    position: [0.6, -1.1, 0.6],
    href: "/patterns/stacks/monotonic-stack",
  },
  {
    id: "pat-dfs",
    label: "Depth-First Search",
    subtitle: "Shared Pattern · Trees & Graphs",
    kind: "pattern",
    position: [2.0, 0.7, 0.0],
    href: "/patterns/graphs/depth-first-search",
  },
  {
    id: "pat-bfs",
    label: "Breadth-First Search",
    subtitle: "Pattern · Unweighted Shortest Path",
    kind: "pattern",
    position: [2.1, -0.7, 0.9],
    href: "/patterns/graphs/breadth-first-search",
  },
  {
    id: "pat-bs-answer",
    label: "Binary Search on Answer",
    subtitle: "Pattern · Monotonic Feasibility",
    kind: "pattern",
    position: [0.3, 1.2, 0.9],
    href: "/patterns/searching-and-binary-search/binary-search-on-answer",
  },
  {
    id: "pat-1d-dp",
    label: "1D Dynamic Programming",
    subtitle: "Pattern · Linear Recurrence",
    kind: "pattern",
    position: [1.4, -1.4, -0.7],
    href: "/patterns/dynamic-programming/1d-dynamic-programming",
  },

  // Question Leaf Nodes
  {
    id: "q-two-sum-ii",
    label: "Two Sum II",
    subtitle: "LeetCode #167 · Medium",
    kind: "question",
    position: [-2.6, 0.2, -0.5],
    href: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
    external: true,
  },
  {
    id: "q-min-subarray",
    label: "Min Size Subarray Sum",
    subtitle: "LeetCode #209 · Medium",
    kind: "question",
    position: [-0.6, 2.3, -0.6],
    href: "https://leetcode.com/problems/minimum-size-subarray-sum/",
    external: true,
  },
  {
    id: "q-ll-cycle",
    label: "Linked List Cycle",
    subtitle: "LeetCode #141 · Easy",
    kind: "question",
    position: [-2.0, -2.5, -0.2],
    href: "https://leetcode.com/problems/linked-list-cycle/",
    external: true,
  },
  {
    id: "q-daily-temps",
    label: "Daily Temperatures",
    subtitle: "LeetCode #739 · Medium",
    kind: "question",
    position: [0.9, -2.4, 2.1],
    href: "https://leetcode.com/problems/daily-temperatures/",
    external: true,
  },
  {
    id: "q-rotting-oranges",
    label: "Rotting Oranges",
    subtitle: "LeetCode #994 · Medium",
    kind: "question",
    position: [3.1, -1.3, 1.8],
    href: "https://leetcode.com/problems/rotting-oranges/",
    external: true,
  },
  {
    id: "q-koko",
    label: "Koko Eating Bananas",
    subtitle: "LeetCode #875 · Medium",
    kind: "question",
    position: [1.1, 2.0, 2.2],
    href: "https://leetcode.com/problems/koko-eating-bananas/",
    external: true,
  },
  {
    id: "q-house-robber",
    label: "House Robber",
    subtitle: "LeetCode #198 · Medium",
    kind: "question",
    position: [2.7, -2.6, -1.9],
    href: "https://leetcode.com/problems/house-robber/",
    external: true,
  },
];

export const LEARNING_MAP_EDGES: LearningMapEdge[] = [
  // Topic -> Pattern (showing many-to-many reuse)
  { from: "topic-arrays", to: "pat-two-pointers" },
  { from: "topic-strings", to: "pat-two-pointers" },
  { from: "topic-ll", to: "pat-two-pointers" },
  { from: "topic-arrays", to: "pat-sliding-window" },
  { from: "topic-strings", to: "pat-sliding-window" },
  { from: "topic-ll", to: "pat-fast-slow" },
  { from: "topic-stacks", to: "pat-monotonic-stack" },
  { from: "topic-trees", to: "pat-dfs" },
  { from: "topic-graphs", to: "pat-dfs" },
  { from: "topic-graphs", to: "pat-bfs" },
  { from: "topic-bs", to: "pat-bs-answer" },
  { from: "topic-dp", to: "pat-1d-dp" },

  // Pattern -> Question
  { from: "pat-two-pointers", to: "q-two-sum-ii" },
  { from: "pat-sliding-window", to: "q-min-subarray" },
  { from: "pat-fast-slow", to: "q-ll-cycle" },
  { from: "pat-monotonic-stack", to: "q-daily-temps" },
  { from: "pat-bfs", to: "q-rotting-oranges" },
  { from: "pat-bs-answer", to: "q-koko" },
  { from: "pat-1d-dp", to: "q-house-robber" },
];
