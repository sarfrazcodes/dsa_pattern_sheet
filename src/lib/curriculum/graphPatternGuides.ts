import type { ExtendedPatternGuide } from "./queuePatternGuides";

export const GRAPH_PATTERN_GUIDES: Record<string, ExtendedPatternGuide> = {
  "graph-dfs-connected-components": {
    mentalModel:
      "Imagine exploring a dark maze with chalk and a ball of string: you mark each room (`visited[u] = true`) the moment you step in, follow one corridor as deep as it goes, and only backtrack when every outgoing door leads to an already-chalked room.",
    whenNotToUse: [
      "When you need the shortest path (minimum edges) in an unweighted graph — DFS can wander down a long path first; use BFS.",
      "When edges have non-uniform weights and you need minimum cost — use Dijkstra or Bellman-Ford.",
      "When graph depth can reach 10^5 in recursion-limited environments — use an explicit `std::stack<int>` iterative DFS.",
    ],
    variations: [
      {
        name: "Recursive & Iterative Component DFS",
        summary: "Outer loop `0..n-1` launching DFS from each unvisited vertex to count/measure disconnected components (LC 2368, CF 893C).",
      },
      {
        name: "2D Grid Flood Fill & Border-Seeded DFS",
        summary: "Treat `(r, c)` as vertices; either count/sum islands (LC 200, 695, CF 1829E) or seed from borders/oceans (LC 130, 417).",
      },
      {
        name: "Graph Cloning & DAG Backtracking",
        summary: "Clone cyclic graphs via `unordered_map<Node*, Node*>` (LC 133) or push/pop path states in DAGs (LC 797).",
      },
      {
        name: "Tarjan's Bridge DFS & Priority-Guided Traversal",
        summary: "Track `disc[u]` and `low[u]` for bridges (LC 1192), or combine reachability with a min-heap for lexicographic order (CF 1106D).",
      },
    ],
    requiredStl: [
      "`vector<vector<int>> adj(n)` (or `n + 1` for 1-based Codeforces inputs)",
      "`vector<bool> visited(n, false)` or in-place grid mutation",
      "`stack<int>` for iterative DFS; `priority_queue<int, vector<int>, greater<int>>` for CF 1106D",
      "`unordered_map<Node*, Node*>` for cloning graphs (LC 133)",
    ],
    correctnessReasoning:
      "Marking `visited[u] = true` before recursing guarantees each vertex is entered at most once and each edge is examined at most twice (undirected) or once (directed). Therefore total work is strictly O(V + E), and every vertex reachable from `start` is guaranteed to be visited before the outer DFS returns.",
    edgeCases: [
      "Disconnected graph with isolated vertices (`adj[i].empty()`): always wrap DFS in `for (int i = 0; i < n; i++)`.",
      "Self-loops and parallel edges: handled naturally when `visited[neighbor]` is checked before recursing.",
      "Call-stack overflow on a 10^5-node path graph: convert recursive DFS to iterative `stack<int>`.",
      "CF 1106D: standard DFS cannot guarantee lexicographically smallest walk — a min-heap of discovered neighbors is required.",
    ],
    interviewApplications: [
      "Grid island counting, max area, perimeter, and ocean water flow (LC 200, 695, 463, 417)",
      "Graph cloning and reachability with restrictions (LC 133, 841, 2368)",
      "Network reliability and single-point-of-failure bridge detection (LC 1192)",
    ],
    advancedVariations: [
      "Tarjan's Bridges & Articulation Points (`low[v] > disc[u]`) (LC 1192)",
      "Euler Tour entry/exit timestamps (`tin[u]`, `tout[u]`) for subtree/component queries",
      "Maze leaf pruning keeping `(s - k)` connected cells (CF 377A)",
    ],
    patternCombinations: [
      "DFS + Min-Heap for lexicographic graph exploration (CF 1106D)",
      "DFS + Backtracking for all-paths enumeration (LC 797)",
      "DFS + Tarjan low-link values for critical connections (LC 1192)",
    ],
    practiceRoadmap: [
      "1. Foundations: LC 463, 200, 695, 841, CF 500A, 1829E — basic grid flood-fill and reachability.",
      "2. Intermediate: LC 130, 133, 417, 797, 2368, CF 893C — reverse border DFS, cloning, and component min-cost.",
      "3. Advanced: LC 1192, CF 1106D, 377A — Tarjan bridges, min-heap traversal, and leaf pruning.",
    ],
  },

  "graph-bfs-multisource-shortest-path": {
    mentalModel:
      "Drop pebbles simultaneously at every source vertex in still water: each concentric ripple advances by exactly 1 edge per step, so the very first ripple to touch any vertex establishes its minimum-edge shortest distance.",
    whenNotToUse: [
      "When edges have arbitrary non-negative weights (e.g. travel times `w > 1`) — use Dijkstra's algorithm.",
      "When edges can have negative weights — use Bellman-Ford.",
      "When you only need reachability or subtree/component aggregation on deep trees — DFS uses O(H) vs BFS O(W) memory.",
    ],
    variations: [
      {
        name: "Single-Source Unweighted Shortest Path",
        summary: "Standard FIFO queue computing `dist[v]` and optional `parent[v]` for path reconstruction (LC 1091, CF 601A).",
      },
      {
        name: "Multi-Source Wave BFS",
        summary: "Seed ALL initial sources into `queue` at `dist = 0` before popping (LC 994, 542, CF 1283D).",
      },
      {
        name: "Implicit & State-Space BFS",
        summary: "Vertices are states `(node, lastColor)` (LC 1129), `(r, c, remK)` (LC 1293), `(box, player)` (LC 1263), or word/lock strings (LC 127, 752).",
      },
      {
        name: "0-1 BFS with Deque",
        summary: "When moves cost 0 or 1 (CF 1063B Labyrinth), `push_front` 0-cost edges and `push_back` 1-cost edges in O(V + E).",
      },
    ],
    requiredStl: [
      "`queue<int>` or `queue<tuple<int,int,int>>` for standard/state BFS",
      "`deque<pair<int,int>>` for 0-1 BFS (CF 1063B)",
      "`vector<int> dist(n, -1)` initialized to `-1` (serves as both visited flag and distance)",
      "`unordered_set<string>` / `set<pair<int,int>>` for sparse/string state spaces (LC 127, 752, CF 242C)",
    ],
    correctnessReasoning:
      "By induction on distance `d`, the FIFO queue always contains vertices at distance `d` followed by vertices at distance `d + 1`. Because edges have uniform weight 1, the first time `v` is discovered (`dist[v] == -1`) must come from a minimum-distance predecessor `u`, so `dist[v] = dist[u] + 1` is guaranteed optimal.",
    edgeCases: [
      "Marking visited on pop instead of push causes exponential duplicate pushes and TLE/MLE.",
      "State-space BFS (LC 1129, 1293): `visited[node]` alone is wrong because arriving with a different color or more remaining `k` opens new paths.",
      "Word Ladder / Bus Routes (LC 127, 815): clear/mark processed buckets or routes so they are never iterated twice.",
      "CF 1063B Labyrinth: minimize left-moves via 0-1 BFS, then deduce right-moves `R = L + (c - startC)`.",
    ],
    interviewApplications: [
      "Simultaneous spread & nearest-target grids (LC 994, 542)",
      "Shortest transformation sequences & puzzle solvers (LC 127, 752, 909)",
      "Multi-constraint state-space shortest paths (LC 815, 1129, 1263, 1293)",
    ],
    advancedVariations: [
      "Bidirectional BFS meeting in the middle (optimizes LC 127 Word Ladder)",
      "0-1 BFS Deque for `{0, 1}` edge costs (CF 1063B, LC 1263)",
      "Sparse coordinate hashing for huge 10^9 × 10^9 grids (CF 242C)",
    ],
    patternCombinations: [
      "BFS + Bitmask / Extra State Dimension (LC 1129, 1293)",
      "0-1 BFS Deque + Grid Coordinate Tracking (CF 1063B, LC 1263)",
      "Complement Graph BFS (CF 601A)",
    ],
    practiceRoadmap: [
      "1. Core BFS: LC 994, 542, 1091, CF 520B — multi-source & 8-directional grid BFS.",
      "2. Implicit & State BFS: LC 127, 752, 909, 1129, CF 601A — state tuples and implicit neighbors.",
      "3. Hard State & 0-1 BFS: LC 815, 1263, 1293, CF 242C, 1063B, 1283D — route pruning, 0-1 deque, sparse BFS.",
    ],
  },

  "graph-cycle-detection-bipartite": {
    mentalModel:
      "In an undirected graph, walking into any visited room that isn't the door you just stepped through means you've walked in a loop. In a directed graph, you only have a cycle if you walk into a room whose door is STILL propped open on your current path (Grey), not an already-finished room (Black). And a graph is 2-colorable iff every loop has even length.",
    whenNotToUse: [
      "When you need the actual linear dependency order of a DAG — use Topological Sorting (Kahn's Algorithm).",
      "When edges are weighted and you need minimum cost — use Dijkstra / Bellman-Ford.",
    ],
    variations: [
      {
        name: "Undirected Parent-Tracked DFS / DSU",
        summary: "Pass `(node, parent)` in DFS (LC 1559, CF 977E) or check `find(u) == find(v)` in DSU (LC 684).",
      },
      {
        name: "Directed 3-Color DFS (White / Grey / Black)",
        summary: "`state = 0` unvisited, `1` in active recursion stack, `2` finished; hitting `state == 1` proves a back-edge cycle (LC 802, 2360).",
      },
      {
        name: "2-Coloring Bipartite Check (BFS / DFS)",
        summary: "Assign `color[v] = 1 - color[u]` across every component; any edge with `color[u] == color[v]` reveals an odd cycle (LC 785, 886, CF 862B, 1093D, 1144F, 1702E).",
      },
      {
        name: "Component Size & Functional Graph Analysis",
        summary: "Count cross-component pairs (LC 2316), single-source malware components (LC 924), or rooted-tree + 1 edge (LC 685).",
      },
    ],
    requiredStl: [
      "`vector<int> color(n, -1)` for 2-coloring and 3-color DFS (`0, 1, 2`)",
      "`queue<int>` for BFS 2-coloring across disconnected components",
      "`DSU` (`parent`, `sz`) for incremental undirected cycle detection (LC 684)",
    ],
    correctnessReasoning:
      "A graph is bipartite if and only if it contains no odd-length cycles. Assigning alternating colors `0` and `1` along a BFS spanning forest colors every tree edge validly; a non-tree edge connecting two vertices of the same color closes a cycle of odd length `2k + 1`, proving non-bipartiteness.",
    edgeCases: [
      "Recursive call bug: always recurse into `neighbor` with parent `node` (`dfs(neighbor, node, ...)`), never `dfs(node, node, ...)`.",
      "Disconnected graphs: always loop `for (int i = 0; i < n; i++)` so an odd cycle in component #2 is not missed.",
      "Directed graphs: a single `visited` boolean falsely flags DAG diamond merges (`0->1->3`, `0->2->3`) as cycles — 3 states (`0, 1, 2`) are mandatory.",
      "LC 685 (Redundant Connection II): a node with in-degree 2 creates two candidate edges; test removing the later one first.",
    ],
    interviewApplications: [
      "Conflict partitioning & two-team / two-set feasibility (LC 785, 886, CF 1702E)",
      "Deadlock & circular dependency detection (LC 802, 684, 685)",
      "Component impact & reachability pair counting (LC 2316, 924)",
    ],
    advancedVariations: [
      "Bipartite edge orientation: direct all edges from color 0 to color 1 (CF 1144F)",
      "Combinatorial parity counting `2^a + 2^b` per bipartite component (CF 1093D)",
      "Functional graph cycle-length measurement via entry timestamps (LC 2360)",
    ],
    patternCombinations: [
      "2-Coloring + Combinatorics (CF 862B, 1093D)",
      "3-Color DFS + Functional Graph Timestamps (LC 2360)",
      "DSU + Directed In-degree-2 Casework (LC 685)",
    ],
    practiceRoadmap: [
      "1. Core 2-Coloring & Connectivity: LC 1971, 785, 886, 2316, CF 862B.",
      "2. Cycle Detection Variants: LC 684, 802, 1559, CF 977E, 1702E — grid cycles, degree-2 components, 3-color DFS.",
      "3. Hard Structural & Counting: LC 685, 2360, 924, CF 1093D, 1144F.",
    ],
  },

  "graph-topological-sorting-dag": {
    mentalModel:
      "Think of a university course catalog: you can only enroll in courses whose prerequisites are all satisfied (`indegree == 0`). Each time you complete a course, you cross it off every downstream course's prerequisite list until either all courses finish (valid DAG) or a circular prerequisite deadlock remains (`order.size() < n`).",
    whenNotToUse: [
      "On undirected graphs — topological order is only defined for directed acyclic graphs (exception: tree leaf-trimming in LC 310 peels degree-1 leaves).",
      "When edges have non-uniform weights and cycles exist — use Dijkstra or Bellman-Ford.",
    ],
    variations: [
      {
        name: "Kahn's Algorithm (BFS Indegree Peeling)",
        summary: "Queue-based peeling of 0-indegree nodes; naturally detects cycles via `order.size() != n` (LC 207, 210, 2115).",
      },
      {
        name: "DFS Post-Order Reversal",
        summary: "Append node after all outgoing neighbors finish (`state == 2`), then reverse the list; handles cycle checks via `state == 1`.",
      },
      {
        name: "DAG Dynamic Programming & Critical Path",
        summary: "Propagate `dp[v] = max(dp[v], dp[u] + w)` along topological order (LC 2050, 1857, 329, CF 919D, 1572A).",
      },
      {
        name: "Two-Level & Leaf-Trimming Peeling",
        summary: "Sort both groups and items (LC 1203), peel tree leaves (`deg == 1`) inward to centroids (LC 310), or merge DSU equality classes before topo sort (CF 1131D).",
      },
    ],
    requiredStl: [
      "`vector<int> indegree(n, 0)` and `vector<vector<int>> adj(n)`",
      "`queue<int>` (or `priority_queue` for lexicographically smallest topo order)",
      "`vector<array<int, 26>> dp` for character-frequency DAG DP (LC 1857, CF 919D)",
      "`bitset` or `vector<vector<bool>>` for DAG reachability (LC 1462)",
    ],
    correctnessReasoning:
      "Every finite DAG has at least one vertex with in-degree 0 (otherwise walking backwards forever would repeat a vertex, forming a cycle). Removing a 0-indegree vertex preserves the DAG property on the remaining subgraph, so Kahn's algorithm outputs all `n` vertices iff no directed cycle exists.",
    edgeCases: [
      "Reversing `[a, b]` prerequisite direction (`b -> a` vs `a -> b`) — always verify which one must happen first.",
      "Lexicographical prefix trap (CF 510C): if `s1` is longer than `s2` and `s2` is a prefix of `s1`, no ordering is valid (`Impossible`).",
      "Duplicate edges in input can inflate `indegree` if not careful, though Kahn's handles parallel edges as long as every edge is stored in `adj[u]`.",
      "Unordered/ungrouped items in LC 1203: assign unique synthetic group IDs before running group-level topological sort.",
    ],
    interviewApplications: [
      "Task scheduling, recipe crafting & build dependency resolution (LC 207, 210, 2115)",
      "Critical-path project duration & matrix longest increasing path (LC 2050, 329)",
      "Alphabet/order inference from sorted strings (CF 510C)",
    ],
    advancedVariations: [
      "Orienting undirected edges in a mixed graph without creating cycles using topo positions (CF 1385E)",
      "DSU equality contraction + DAG longest path for `<, >, =` grids (CF 1131D)",
      "Counting minimum reading passes via topological DP (CF 1572A)",
    ],
    patternCombinations: [
      "Topological Sort + 26-Letter DAG DP (LC 1857, CF 919D)",
      "DSU + Topological Sort (CF 1131D)",
      "Reversed-Graph Kahn's Peeling (LC 802)",
    ],
    practiceRoadmap: [
      "1. Core Kahn's & Peeling: LC 207, 210, 2115, 310, 802, CF 510C.",
      "2. DAG DP & Reachability: LC 1462, 2050, 329, CF 919D.",
      "3. Hard Multi-Layer & Mixed Graphs: LC 1203, 1857, CF 1385E, 1572A, 1131D.",
    ],
  },

  "graph-weighted-shortest-paths": {
    mentalModel:
      "Dijkstra is a greedy wave expanding in order of total accumulated cost: the cheapest unvisited node on the priority queue's frontier can never be improved later because all remaining edges are non-negative. If negative edges exist, you drop the greedy assumption and relax all edges `V - 1` times via Bellman-Ford.",
    whenNotToUse: [
      "On unweighted graphs — plain BFS is O(V + E) without the `log V` heap factor.",
      "Never use standard Dijkstra when negative edge weights exist — use Bellman-Ford (or Floyd-Warshall for all-pairs).",
      "Never confuse a Shortest Path Tree with a Minimum Spanning Tree — they optimize completely different objectives.",
    ],
    variations: [
      {
        name: "Standard & Path-Reconstructing Dijkstra",
        summary: "Min-heap `(dist, node)` with stale-entry skip `if (d != dist[u]) continue;` and `parent[]` tracking (LC 743, CF 20C).",
      },
      {
        name: "Modified Metric Dijkstra (Max-Prob / Minimax / Way-Counting)",
        summary: "Maximize product of probabilities (LC 1514), minimize max step `max(d, w)` (LC 1631), or count shortest paths `ways[v]` (LC 1976).",
      },
      {
        name: "State-Space & Multi-Source Dijkstra",
        summary: "Track `(cost, node, time)` (LC 1928), seed all nodes with `dist[i] = a[i]` (CF 938D), or run 3 Dijkstras meeting in the middle (LC 2203).",
      },
      {
        name: "Bellman-Ford, Floyd-Warshall & 0-1 / Constrained BFS",
        summary: "Bellman-Ford `k+1` rounds for stop limits (LC 787); Floyd-Warshall `O(V³)` all-pairs (LC 1334); `(prev, curr)` state BFS for forbidden triplets (CF 59E).",
      },
    ],
    requiredStl: [
      "`priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>>`",
      "`const long long INF = 4e18;` and `vector<long long> dist(n, INF)`",
      "`vector<vector<pair<int,int>>> adj(n)`",
      "`vector<vector<long long>> dist(n, vector<long long>(n, INF))` for Floyd-Warshall",
    ],
    correctnessReasoning:
      "With non-negative edge weights, when `u` is popped with the minimum tentative distance `d == dist[u]`, any alternative path to `u` through another unpopped vertex `x` already has cost `dist[x] >= d`, and subsequent non-negative edges cannot reduce it below `d`. Thus `dist[u]` is permanently optimal.",
    edgeCases: [
      "Omitting `if (d != dist[u]) continue;` re-expands stale heap entries and can blow up to O(E²).",
      "32-bit `int` overflow when summing edge weights up to 10^9 — always use `long long` (`4e18`).",
      "CF 59E (Shortest Path): forbidden triplets `(a, b, c)` require state `(prev, curr)` in BFS, not just `curr`.",
      "LC 787 (Cheapest Flights Within K Stops): in Bellman-Ford, copy `dist` to `temp` each round so edges don't chain within 1 stop.",
    ],
    interviewApplications: [
      "Network latency, routing, and threshold-city queries (LC 743, 1334, 1976)",
      "Constrained travel with stops, time budgets, or effort limits (LC 787, 1631, 1928)",
      "Multi-source ticket/meeting-point optimization (LC 2203, CF 938D)",
    ],
    advancedVariations: [
      "Subdivided edge coverage clamping (LC 882) & binary-search/dual Dijkstra edge-weight tuning (LC 2699)",
      "Shortest-path tree edge-weight minimization (CF 545E) & redundant train removal (CF 449B)",
      "Triplet-forbidden state BFS (CF 59E)",
    ],
    patternCombinations: [
      "Dijkstra + DP Way Counting (LC 1976)",
      "3-Way Meet-in-the-Middle Dijkstra (LC 2203)",
      "Multi-Source Super-Node Dijkstra (CF 938D)",
    ],
    practiceRoadmap: [
      "1. Core Algorithms: LC 743, 787, 1514, 1631, 1334, CF 20C — Dijkstra, Bellman-Ford, Floyd-Warshall.",
      "2. State & Counting Variants: LC 1976, 1928, CF 938D, 59E.",
      "3. Hard Optimization: LC 2203, 882, 2699, CF 545E, 449B.",
    ],
  },

  "graph-dsu-union-find-mst": {
    mentalModel:
      "Each component is a kingdom led by a single representative (`parent[x] == x`). Path compression makes every citizen point directly to the king on lookup, and union by size always merges the smaller kingdom under the larger one. Kruskal's MST simply sorts roads by cost and builds the cheapest road network that unites all kingdoms without creating cycles.",
    whenNotToUse: [
      "On directed graphs for cycle detection or reachability — DSU is strictly for undirected equivalence / connectivity.",
      "When you need shortest distances from a specific source — use Dijkstra; MST minimizes total edge weight, not single-source distances.",
    ],
    variations: [
      {
        name: "Dynamic Connectivity & Equivalence Grouping",
        summary: "Count components (LC 547, 1319), merge accounts/indices (LC 721, 1202), or subdivide grid cells (LC 959).",
      },
      {
        name: "Cycle Detection & Redundant Edge Pairing",
        summary: "Detect first edge where `find(u) == find(v)` (LC 684) or pair cycle edges with disconnected roots (CF 25D).",
      },
      {
        name: "Kruskal's & Prim's Minimum Spanning Tree",
        summary: "Sort edges by weight + DSU (LC 1584), dual DSU for Alice & Bob (LC 1579), or force-include/exclude edges (LC 1489).",
      },
      {
        name: "Offline Queries & Equal-Weight MST Batching",
        summary: "Sort queries + edges by weight limit (LC 1697), or batch equal-weight edges for MST uniqueness/classification (CF 1108F, 160D).",
      },
    ],
    requiredStl: [
      "`struct DSU` with `vector<int> parent, sz` (`find` with path compression, `unite` with union by size)",
      "`sort(edges.begin(), edges.end())` for Kruskal's O(E log E)",
      "`priority_queue` for Prim's MST on dense/implicit graphs",
    ],
    correctnessReasoning:
      "By the MST Cut Property, the lightest edge crossing any cut of the graph belongs to some MST. Kruskal's processes edges in non-decreasing weight order and accepts `(u, v)` iff `u` and `v` lie in different components — which is the lightest edge crossing the cut separating `comp(u)` from the rest of the graph.",
    edgeCases: [
      "Comparing `parent[a] == parent[b]` instead of `find(a) == find(b)` — `parent` may be stale before path compression runs.",
      "MST vs Shortest Path Tree: they are NOT interchangeable (MST minimizes sum of tree edges; SPT minimizes `dist[v]` from `src`).",
      "CF 160D (Edges in MST): equal-weight edges must be processed as a batch; edges connecting already-united components are 'none', bridges in the contracted batch graph are 'any', and non-bridges are 'at least one'.",
      "LC 1319: check `connections.size() >= n - 1` upfront before counting `components - 1`.",
    ],
    interviewApplications: [
      "Network connectivity, redundant cables & account merging (LC 547, 684, 721, 1319)",
      "Minimum-cost network wiring & dual-traversal edge removal (LC 1584, 1579)",
      "Offline threshold connectivity queries (LC 1697)",
    ],
    advancedVariations: [
      "Critical & pseudo-critical MST edge classification (LC 1489)",
      "Equal-weight Kruskal batching + Tarjan bridges (CF 1108F, 160D)",
      "Component clique & power-sum decomposition (CF 771A, 1139C)",
    ],
    patternCombinations: [
      "DSU + Offline Query Sorting (LC 1697)",
      "DSU + Tarjan Bridges on Contracted Batches (CF 160D)",
      "DSU + Component Sorting (LC 1202)",
    ],
    practiceRoadmap: [
      "1. Core DSU: LC 547, 684, 721, 1319, 1202, CF 771A, 1139C.",
      "2. MST & Grid DSU: LC 1584, 959, 1579, CF 25D.",
      "3. Hard Offline & MST Classification: LC 1697, 1489, CF 1108F, 160D.",
    ],
  },
};
