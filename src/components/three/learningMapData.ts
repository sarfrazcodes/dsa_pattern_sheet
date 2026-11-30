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

/**
 * Structured 3-tier architectural hierarchy:
 * Level 1 (y = +1.8): Main Topics
 * Level 2 (y =  0.0): Reusable Patterns (many-to-many with Topics)
 * Level 3 (y = -1.7): Curated Coding Problems
 */
export const LEARNING_MAP_NODES: LearningMapNode[] = [
  // Level 1: Topics
  {
    id: "topic-arrays",
    label: "Arrays",
    subtitle: "Level 1 · Data Structure · 2 Patterns",
    level: 1,
    kind: "topic",
    position: [-4.4, 1.85, 0.3],
    href: "/topics/arrays",
  },
  {
    id: "topic-strings",
    label: "Strings",
    subtitle: "Level 1 · Data Structure · 2 Patterns",
    level: 1,
    kind: "topic",
    position: [-2.6, 1.85, -1.1],
    href: "/topics/strings",
  },
  {
    id: "topic-ll",
    label: "Linked Lists",
    subtitle: "Level 1 · Data Structure · 2 Patterns",
    level: 1,
    kind: "topic",
    position: [-1.1, 1.85, 1.1],
    href: "/topics/linked-lists",
  },
  {
    id: "topic-stacks",
    label: "Stacks",
    subtitle: "Level 1 · Data Structure · Monotonic",
    level: 1,
    kind: "topic",
    position: [0.5, 1.85, -0.8],
    href: "/topics/stacks",
  },
  {
    id: "topic-trees",
    label: "Trees",
    subtitle: "Level 1 · Data Structure · DFS",
    level: 1,
    kind: "topic",
    position: [2.0, 1.85, 0.9],
    href: "/topics/trees",
  },
  {
    id: "topic-graphs",
    label: "Graphs",
    subtitle: "Level 1 · Data Structure · DFS & BFS",
    level: 1,
    kind: "topic",
    position: [3.6, 1.85, -0.4],
    href: "/topics/graphs",
  },
  {
    id: "topic-bs",
    label: "Binary Search",
    subtitle: "Level 1 · Algorithmic Paradigm",
    level: 1,
    kind: "topic",
    position: [-0.2, 2.25, 0.2],
    href: "/topics/searching-and-binary-search",
  },
  {
    id: "topic-dp",
    label: "Dynamic Programming",
    subtitle: "Level 1 · Algorithmic Paradigm",
    level: 1,
    kind: "topic",
    position: [4.6, 1.85, 0.9],
    href: "/topics/dynamic-programming",
  },

  // Level 2: Patterns
  {
    id: "pat-two-pointers",
    label: "Two Pointers",
    subtitle: "Level 2 · Shared Pattern (Arrays, Strings, Linked Lists)",
    level: 2,
    kind: "pattern",
    position: [-3.1, 0.05, 0.4],
    href: "/patterns/arrays/two-pointers",
  },
  {
    id: "pat-sliding-window",
    label: "Sliding Window",
    subtitle: "Level 2 · Shared Pattern (Arrays & Strings)",
    level: 2,
    kind: "pattern",
    position: [-3.9, 0.05, -0.9],
    href: "/patterns/arrays/sliding-window",
  },
  {
    id: "pat-fast-slow",
    label: "Fast & Slow Pointers",
    subtitle: "Level 2 · Cycle & Midpoint Pattern",
    level: 2,
    kind: "pattern",
    position: [-1.1, 0.05, 1.1],
    href: "/patterns/linked-lists/fast-and-slow-pointers",
  },
  {
    id: "pat-monotonic-stack",
    label: "Monotonic Stack",
    subtitle: "Level 2 · Next Greater / Boundary Pattern",
    level: 2,
    kind: "pattern",
    position: [0.6, 0.05, -0.7],
    href: "/patterns/stacks/monotonic-stack",
  },
  {
    id: "pat-bs-answer",
    label: "Binary Search on Answer",
    subtitle: "Level 2 · Monotonic Feasibility Predicate",
    level: 2,
    kind: "pattern",
    position: [-0.1, 0.25, 0.3],
    href: "/patterns/searching-and-binary-search/binary-search-on-answer",
  },
  {
    id: "pat-dfs",
    label: "Depth-First Search",
    subtitle: "Level 2 · Shared Pattern (Trees & Graphs)",
    level: 2,
    kind: "pattern",
    position: [2.4, 0.05, 0.3],
    href: "/patterns/graphs/depth-first-search",
  },
  {
    id: "pat-bfs",
    label: "Breadth-First Search",
    subtitle: "Level 2 · Unweighted Shortest Path",
    level: 2,
    kind: "pattern",
    position: [3.6, 0.05, -0.5],
    href: "/patterns/graphs/breadth-first-search",
  },
  {
    id: "pat-1d-dp",
    label: "1D Dynamic Programming",
    subtitle: "Level 2 · Linear State Recurrence",
    level: 2,
    kind: "pattern",
    position: [4.5, 0.05, 0.8],
    href: "/patterns/dynamic-programming/1d-dynamic-programming",
  },

  // Level 3: Curated Problems
  {
    id: "q-two-sum-ii",
    label: "Two Sum II",
    subtitle: "Level 3 · LeetCode #167 · Medium",
    level: 3,
    kind: "question",
    position: [-3.9, -1.65, 0.9],
    href: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
    external: true,
  },
  {
    id: "q-3sum",
    label: "3Sum",
    subtitle: "Level 3 · LeetCode #15 · Medium",
    level: 3,
    kind: "question",
    position: [-3.1, -1.75, 0.1],
    href: "https://leetcode.com/problems/3sum/",
    external: true,
  },
  {
    id: "q-container",
    label: "Container With Most Water",
    subtitle: "Level 3 · LeetCode #11 · Medium",
    level: 3,
    kind: "question",
    position: [-2.2, -1.65, 0.7],
    href: "https://leetcode.com/problems/container-with-most-water/",
    external: true,
  },
  {
    id: "q-min-subarray",
    label: "Min Size Subarray Sum",
    subtitle: "Level 3 · LeetCode #209 · Medium",
    level: 3,
    kind: "question",
    position: [-4.4, -1.65, -0.9],
    href: "https://leetcode.com/problems/minimum-size-subarray-sum/",
    external: true,
  },
  {
    id: "q-ll-cycle",
    label: "Linked List Cycle",
    subtitle: "Level 3 · LeetCode #141 · Easy",
    level: 3,
    kind: "question",
    position: [-1.1, -1.65, 1.2],
    href: "https://leetcode.com/problems/linked-list-cycle/",
    external: true,
  },
  {
    id: "q-daily-temps",
    label: "Daily Temperatures",
    subtitle: "Level 3 · LeetCode #739 · Medium",
    level: 3,
    kind: "question",
    position: [0.8, -1.65, -0.7],
    href: "https://leetcode.com/problems/daily-temperatures/",
    external: true,
  },
  {
    id: "q-koko",
    label: "Koko Eating Bananas",
    subtitle: "Level 3 · LeetCode #875 · Medium",
    level: 3,
    kind: "question",
    position: [-0.1, -1.55, 0.4],
    href: "https://leetcode.com/problems/koko-eating-bananas/",
    external: true,
  },
  {
    id: "q-islands",
    label: "Number of Islands",
    subtitle: "Level 3 · LeetCode #200 · Medium",
    level: 3,
    kind: "question",
    position: [2.3, -1.65, 0.4],
    href: "https://leetcode.com/problems/number-of-islands/",
    external: true,
  },
  {
    id: "q-rotting-oranges",
    label: "Rotting Oranges",
    subtitle: "Level 3 · LeetCode #994 · Medium",
    level: 3,
    kind: "question",
    position: [3.6, -1.65, -0.5],
    href: "https://leetcode.com/problems/rotting-oranges/",
    external: true,
  },
  {
    id: "q-house-robber",
    label: "House Robber",
    subtitle: "Level 3 · LeetCode #198 · Medium",
    level: 3,
    kind: "question",
    position: [4.6, -1.65, 0.9],
    href: "https://leetcode.com/problems/house-robber/",
    external: true,
  },
];

export const LEARNING_MAP_EDGES: LearningMapEdge[] = [
  // Level 1 -> Level 2
  { from: "topic-arrays", to: "pat-two-pointers" },
  { from: "topic-strings", to: "pat-two-pointers" },
  { from: "topic-ll", to: "pat-two-pointers" },
  { from: "topic-arrays", to: "pat-sliding-window" },
  { from: "topic-strings", to: "pat-sliding-window" },
  { from: "topic-ll", to: "pat-fast-slow" },
  { from: "topic-stacks", to: "pat-monotonic-stack" },
  { from: "topic-bs", to: "pat-bs-answer" },
  { from: "topic-trees", to: "pat-dfs" },
  { from: "topic-graphs", to: "pat-dfs" },
  { from: "topic-graphs", to: "pat-bfs" },
  { from: "topic-dp", to: "pat-1d-dp" },

  // Level 2 -> Level 3
  { from: "pat-two-pointers", to: "q-two-sum-ii" },
  { from: "pat-two-pointers", to: "q-3sum" },
  { from: "pat-two-pointers", to: "q-container" },
  { from: "pat-sliding-window", to: "q-min-subarray" },
  { from: "pat-fast-slow", to: "q-ll-cycle" },
  { from: "pat-monotonic-stack", to: "q-daily-temps" },
  { from: "pat-bs-answer", to: "q-koko" },
  { from: "pat-dfs", to: "q-islands" },
  { from: "pat-bfs", to: "q-rotting-oranges" },
  { from: "pat-1d-dp", to: "q-house-robber" },
];
