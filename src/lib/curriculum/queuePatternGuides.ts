export interface ExtendedPatternGuide {
  mentalModel: string;
  whenNotToUse: string[];
  variations: Array<{ name: string; summary: string }>;
  requiredStl: string[];
  correctnessReasoning: string;
  edgeCases: string[];
  interviewApplications: string[];
  advancedVariations: string[];
  patternCombinations: string[];
  practiceRoadmap: string[];
}

export const EXTENDED_PATTERN_GUIDES: Record<string, ExtendedPatternGuide> = {
  "queue-fundamentals-implementation-simulation": {
    mentalModel:
      "Think of a single-lane ticket counter: new arrivals join at the rear, and only the person at the front is served next. In a Circular Queue, the lane bends into a ring of capacity K so vacated front seats are immediately reused via (index + 1) % K.",
    whenNotToUse: [
      "When you need LIFO (most-recent-first) nesting or backtracking — use a Stack.",
      "When you need the largest or smallest priority element regardless of arrival order — use a Priority Queue (Heap).",
      "When greedy sorting by duration or deadline eliminates the need to simulate step-by-step (e.g., CF 545D).",
    ],
    variations: [
      { name: "Standard STL Queue", summary: "FIFO push/pop/front in O(1) backed by std::deque." },
      { name: "Circular Ring Buffer", summary: "Fixed-capacity array wrapping front and rear with (idx + 1) % cap and a size counter." },
      { name: "Queue via Two Stacks", summary: "Lazy transfer from inStack to outStack for O(1) amortized dequeue." },
      { name: "Round-Robin Simulation", summary: "Pop front participant, decrement remaining work, re-push to rear if unfinished." },
    ],
    requiredStl: [
      "std::queue<T> — push(), pop(), front(), back(), empty(), size()",
      "std::vector<T> — fixed-size circular buffer storage",
      "std::deque<T> — double-ended operations for Front-Middle-Back balancing",
    ],
    correctnessReasoning:
      "Every element enters at rear and advances strictly in arrival rank. Because no element can overtake an earlier arrival unless explicitly re-enqueued (round-robin), FIFO order is an invariant across all O(1) operations.",
    edgeCases: [
      "Underflow: calling front() or pop() when empty()",
      "Circular Queue full vs. empty ambiguity when front == rear (resolve with explicit count or 1 unused slot)",
      "Single-element queue where front and rear point to the same slot",
      "Large simulation counts (e.g., k up to 10^9) where O(1) math/Josephus beats literal simulation",
    ],
    interviewApplications: [
      "Task & CPU Round-Robin scheduling",
      "Rate limiters & sliding recent-request counters (LC 933)",
      "Bounded producer-consumer ring buffers",
      "Turn-based game and cafeteria simulations (LC 649, LC 1700)",
    ],
    advancedVariations: [
      "Lock-free single-producer single-consumer (SPSC) ring buffer",
      "Two-deque balanced Front-Middle-Back queue (LC 1670)",
      "Event-timeline greedy queue optimization (CF 767B)",
    ],
    patternCombinations: [
      "Queue + Greedy / Sorting (CF 545D, CF 1899E)",
      "Two Queues for round-by-round elimination (LC 649)",
      "Queue + Hash Set for sliding-window deduplication",
    ],
    practiceRoadmap: [
      "1. Easy: 225, 232, 933, 1700, 2073, CF 266B, CF 435A — master FIFO mechanics & STL queue.",
      "2. Medium: 622, 950, 649, 1823, 1670, CF 545D, CF 1899E — ring buffers, round-robin & greedy queue analysis.",
      "3. Hard: CF 767B — continuous-time arrival scheduling before queue gaps.",
    ],
  },
  "bfs-level-order-traversal": {
    mentalModel:
      "Imagine ripples spreading outward in still water from one or more stones dropped simultaneously. Every ring of distance d is completely explored before any node at distance d + 1 is processed.",
    whenNotToUse: [
      "When edges have unequal positive weights — use Dijkstra's algorithm instead of unweighted BFS.",
      "When you only need path existence with minimal memory on deep trees — DFS uses O(H) stack instead of O(W) width.",
      "When edge weights are strictly 0 or 1 — use 0-1 BFS with a deque.",
    ],
    variations: [
      { name: "Tree Level-Order BFS", summary: "Snapshot sz = q.size() each wave to group nodes by depth (LC 102, 103, 199)." },
      { name: "Single-Source Unweighted Shortest Path", summary: "Track dist[] initialized to -1; set dist[v] = dist[u] + 1 on enqueue." },
      { name: "Multi-Source BFS", summary: "Push all distance-0 sources into the queue before starting the loop (LC 994, 542, CF 1105D)." },
      { name: "State-Space / Sparse BFS", summary: "Use unordered_set or pair-set visited states when coordinates/words are sparse (LC 127, CF 242C)." },
    ],
    requiredStl: [
      "std::queue<int> or std::queue<pair<int,int>>",
      "std::vector<bool> / std::vector<int> dist(n, -1)",
      "std::unordered_set<string> for word/state-space BFS",
    ],
    correctnessReasoning:
      "By induction on distance d, the queue always holds nodes at distance d followed by nodes at distance d + 1. Marking visited[v] = true at enqueue time guarantees the first time v is reached is via a minimum-edge path and prevents duplicate pushes.",
    edgeCases: [
      "Start node equals target node (distance 0)",
      "Disconnected components or unreachable targets (return -1)",
      "Blocked start or destination cell in grid BFS (LC 1091)",
      "Multiple sources starting at t = 0 with zero initial fresh targets (LC 994)",
    ],
    interviewApplications: [
      "Shortest path in unweighted social/routing graphs",
      "Grid infection/distance spread (Rotting Oranges, 01 Matrix)",
      "Minimum-transformation word/lock puzzles (Word Ladder)",
      "Binary tree level-by-level serialization and views",
    ],
    advancedVariations: [
      "Bidirectional BFS (meet-in-the-middle for Word Ladder)",
      "Turn-based multi-source BFS with per-player speed limits (CF 1105D)",
      "Complement-graph BFS (CF 601A)",
    ],
    patternCombinations: [
      "BFS + Parent Array for shortest-path reconstruction",
      "BFS + Bitmask State for key/door grid puzzles",
      "BFS + Binary Search on Answer",
    ],
    practiceRoadmap: [
      "1. Easy: 111, 1971, 637 — learn level snapshots and basic visited-at-enqueue.",
      "2. Medium: 102, 103, 199, 994, 542, 1091, CF 520B, CF 601A, CF 1365D — multi-source & state-space BFS.",
      "3. Hard: 127, CF 242C, CF 1105D — sparse-coordinate and multi-player turn-based BFS.",
    ],
  },
  "deque-monotonic-queue": {
    mentalModel:
      "Picture a VIP waiting room for a sliding window: whenever a stronger candidate arrives at the back, weaker candidates in front of it can never win any future window — so they leave immediately. Meanwhile, anyone at the front whose ticket expired (idx <= i - k) steps out.",
    whenNotToUse: [
      "When you need arbitrary k-th order statistics in a window — use two heaps or an ordered multiset.",
      "When the window is static and offline — sparse tables or segment trees may be simpler.",
      "When edge weights are arbitrary positive integers (> 1) — use Dijkstra instead of 0-1 BFS.",
    ],
    variations: [
      { name: "Monotonic Decreasing Deque", summary: "Front holds the sliding-window maximum (LC 239)." },
      { name: "Monotonic Increasing Deque", summary: "Front holds the sliding-window minimum (LC 862, CF 1941E)." },
      { name: "Dual Min+Max Deques", summary: "Maintain both extrema simultaneously to bound max - min <= limit (LC 1438, 2762)." },
      { name: "0-1 BFS Deque", summary: "Push 0-weight transitions to push_front and 1-weight transitions to push_back (CF 1063B)." },
    ],
    requiredStl: [
      "std::deque<int> — push_back(), push_front(), pop_back(), pop_front(), front(), back()",
      "std::vector<long long> for prefix sums (LC 862) or DP states (LC 1696, 1425)",
    ],
    correctnessReasoning:
      "Each index i is pushed into the deque once and popped (from front or back) at most once, proving O(N) total time. Any element popped from the back is both older and strictly worse than arr[i], so it can never be optimal in any future window containing i.",
    edgeCases: [
      "k = 1 or k >= n",
      "Negative array values in subarray sum problems (requires prefix sums + increasing deque, LC 862)",
      "Long long overflow in prefix sums or DP transitions",
      "Empty deque checks before accessing dq.front() or dq.back()",
    ],
    interviewApplications: [
      "Real-time telemetry sliding-window max/min (LC 239)",
      "Bounded-step DP optimization (LC 1696, LC 1425, CF 1941E)",
      "Bounded-spread subarray counting (LC 1438, LC 2762)",
      "0-1 shortest paths in weighted grids (CF 1063B)",
    ],
    advancedVariations: [
      "Monotonic Deque + Prefix Sums for negative-weight shortest subarrays (LC 862)",
      "Deque + Fenwick Tree for inversion minimization (CF 1579E2)",
      "Linearized coordinate equation maximization (LC 1499)",
    ],
    patternCombinations: [
      "Monotonic Deque + Dynamic Programming (LC 1696, LC 1425, CF 1941E)",
      "Monotonic Deque + Two Pointers (LC 1438, LC 2762)",
      "0-1 BFS Deque + Grid Shortest Path (CF 1063B)",
    ],
    practiceRoadmap: [
      "1. Easy: 2810, CF 1579E1, CF 2128B — master push_front/push_back mechanics & greedy deque choices.",
      "2. Medium: 641, 1670, 1438, 1696, 2762, CF 1941E, CF 1579E2 — circular deque, dual deques & DP optimization.",
      "3. Hard: 239, 862, 1425, 1499, CF 1063B — prefix-sum deque, equation rewriting & 0-1 BFS.",
    ],
  },
};
