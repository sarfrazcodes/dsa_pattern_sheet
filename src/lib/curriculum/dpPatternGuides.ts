import type { ExtendedPatternGuide } from "./queuePatternGuides";

export const DP_PATTERN_GUIDES: Record<string, ExtendedPatternGuide> = {
  "dp-1d-linear-state-transitions": {
    mentalModel:
      "Stand at index `i` and look back a fixed number of steps: you only need to know the optimal answers for `i - 1`, `i - 2`, or a small finite mode (like rest/contest/gym) to decide the best action at `i`.",
    whenNotToUse: [
      "When decisions depend on an arbitrary-length subset sum or capacity — use Knapsack DP.",
      "When choices depend on two independent sequence indices — use 2D String/Grid DP.",
    ],
    variations: [
      { name: "Counting Ways (Fibonacci / Decode / Tiling)", summary: "Sum transitions from valid prior steps (LC 70, 91, 790, CF 474D)." },
      { name: "Take-or-Skip / Frequency Bucket", summary: "`max(dp[i-1], dp[i-2] + val[i])` on sequences or value buckets (LC 198, 213, 740, CF 455A)." },
      { name: "State-Machine Linear DP", summary: "Track `dp[i][mode]` across 2–3 daily/step modes (CF 698A Vacations, CF 545C Woodcutters)." },
      { name: "Jump / Exact-Segment 1D DP", summary: "Jump forward `i + brainpower[i] + 1` (LC 2140) or exact cut lengths (CF 189A)." },
    ],
    requiredStl: [
      "`vector<long long> dp(n + 1)` (use `long long` for sums/counts)",
      "2–3 rolling scalar variables (`prev2, prev1, curr`) for O(1) space",
      "`vector<int> prefix(n + 1)` for range-sum queries (CF 474D)",
    ],
    correctnessReasoning:
      "Each state `dp[i]` depends strictly on indices `< i` (or `> i` in backward DP). Thus the state dependency graph is a DAG, and evaluating in order guarantees every predecessor is finalized before it is read.",
    edgeCases: [
      "Circular arrays (House Robber II): solve `[0..n-2]` and `[1..n-1]` separately and take `max`.",
      "Zero characters in Decode Ways (`'0'` cannot stand alone; `'10'`/`'20'` only valid 2-digit).",
      "Single-element array `n == 1`.",
    ],
    interviewApplications: [
      "Climbing stairs, house robber, decode ways, and tiling (LC 70, 198, 213, 91, 790)",
      "Frequency aggregation + take/skip (LC 740, CF 455A)",
      "Daily activity state machines (CF 698A, 545C)",
    ],
    advancedVariations: [
      "Matrix exponentiation for linear recurrences when `n <= 10^18`",
      "Prefix-sum accelerated 1D DP (CF 474D)",
    ],
    patternCombinations: [
      "1D DP + Prefix Sums (CF 474D)",
      "1D DP + Frequency Bucketing (LC 740, CF 455A)",
    ],
    practiceRoadmap: [
      "1. Easy: LC 509, 70, 746, 1137 — basic linear recurrences & rolling variables.",
      "2. Medium: LC 198, 213, 91, 740, 2140, 790, CF 698A, 189A, 455A, 545C, 474D.",
    ],
  },

  "dp-grid-matrix": {
    mentalModel:
      "Every cell `(i, j)` in a grid collects the best path or total path count from the cells that can step into it—usually `(i - 1, j)` from above and `(i, j - 1)` from the left.",
    whenNotToUse: [
      "When movement is allowed in all 4 directions without cost monotonicity (cycles possible) — use BFS or Dijkstra.",
      "When grid dimensions exceed `10^4 × 10^4` with sparse cells — use sparse coordinate BFS/DP.",
    ],
    variations: [
      { name: "Path Counting & Obstacles", summary: "Sum top + left cells while zeroing blocked cells (LC 62, 63)." },
      { name: "Min/Max Path & Falling Path", summary: "Combine min/max across adjacent or non-same-column cells (LC 64, 120, 931, 1289, 2304)." },
      { name: "Reverse Health & Square Submatrices", summary: "Bottom-right to top-left health DP (LC 174) and `1 + min(up, left, diag)` squares (LC 221, 1277)." },
      { name: "Multi-Factor / 4-Corner / Modulo Grid DP", summary: "Track 2s vs 5s (CF 2B), 4-corner meeting (CF 429B), row-mod-k (CF 1433F), or parity return (CF 1517D)." },
    ],
    requiredStl: [
      "`vector<vector<long long>> dp(m, vector<long long>(n))`",
      "`vector<long long> prev(n), curr(n)` for O(n) rolling-row space",
    ],
    correctnessReasoning:
      "Restricted grid moves (right/down or row `i -> i+1`) strictly increase `i + j` or `i`, guaranteeing a DAG with no cycles.",
    edgeCases: [
      "Start `(0, 0)` or destination `(m-1, n-1)` is an obstacle (`grid[0][0] == 1`).",
      "Border row/col initialization must stop immediately at the first obstacle.",
      "In Dungeon Game (LC 174), health must stay `>= 1` at every step (`max(1, need - dungeon[i][j])`).",
    ],
    interviewApplications: [
      "Robot path counting & min-cost routing (LC 62, 63, 64)",
      "Maximal square detection & counting (LC 221, 1277)",
      "Reverse survival health DP (LC 174)",
    ],
    advancedVariations: [
      "Row `min1` & `min2` trick reducing O(N³) Falling Path II to O(N²) (LC 1289)",
      "4-directional DP meeting at `(i, j)` (CF 429B)",
    ],
    patternCombinations: [
      "Grid DP + Number Theory factors (CF 2B)",
      "Grid DP + Modulo Knapsack per row (CF 1433F)",
    ],
    practiceRoadmap: [
      "1. Core 2D: LC 62, 63, 64, 120, 931, 221, 1277, 2304.",
      "2. Hard & CP: LC 1289, 174, CF 2B, 429B, 1433F, 1353F, 1517D.",
    ],
  },

  "dp-knapsack-subset-sum-coin-change": {
    mentalModel:
      "You have a backpack of capacity `W`: for each item, decide whether to pack it (`dp[w - wt] + val`) or leave it (`dp[w]`). Loop `w` backwards so each item is packed once (0/1), or forwards so you can pack unlimited copies (Unbounded).",
    whenNotToUse: [
      "When `W` is up to `10^9` and `N <= 40` — use Meet-in-the-Middle instead of `O(N × W)` DP.",
      "When items have fractional quantities allowed — use Greedy by value/weight ratio.",
    ],
    variations: [
      { name: "0/1 Knapsack & Subset Sum", summary: "Backward capacity loop `W..wt[i]` (LC 416, 494, 1049, 2915, CF 1633D)." },
      { name: "Unbounded Knapsack / Coin Change", summary: "Forward capacity loop `c..amount` for min coins or combinations (LC 322, 518, CF 189A)." },
      { name: "2D / Multi-Constraint Knapsack", summary: "Two capacity dimensions `(m, n)` or `(members, profit)` (LC 474, 879, CF 687C, 837D)." },
      { name: "Difference-State Knapsack", summary: "Index DP by signed difference `diff = left - right` (LC 956, CF 366C)." },
    ],
    requiredStl: [
      "`vector<int> dp(W + 1)` or `bitset<MAXSUM>` for fast boolean subset sum",
      "`vector<vector<int>> dp` for 2-constraint knapsack",
    ],
    correctnessReasoning:
      "In 0/1 Knapsack, iterating `w` from `W` down to `wt[i]` ensures `dp[w - wt[i]]` has NOT yet been updated by item `i`, preserving the 2D recurrence `dp[i][w] = max(dp[i-1][w], dp[i-1][w-wt[i]] + val[i])`.",
    edgeCases: [
      "Target Sum (LC 494): `(total + target)` must be non-negative and even; otherwise return `0`.",
      "Coin Change (LC 322): initialize `dp` with `amount + 1` (not `INT_MAX` to avoid `+1` overflow).",
      "Zero-weight items or negative offsets (CF 366C).",
    ],
    interviewApplications: [
      "Coin change min-coins & combination counting (LC 322, 518)",
      "Equal subset partition & target sum (LC 416, 494, 1049)",
      "Multi-resource budgeting (LC 474, 879)",
    ],
    advancedVariations: [
      "Bitset-accelerated subset sum (`dp |= (dp << x)` in O(N × W / 64))",
      "Power-of-2 / Power-of-5 2D knapsack (CF 837D)",
    ],
    patternCombinations: [
      "BFS + 0/1 Knapsack (CF 1633D)",
      "Knapsack + Bitset Optimization (LC 1981)",
    ],
    practiceRoadmap: [
      "1. Core: LC 322, 518, 416, 494, 1049, 2915, CF 189A.",
      "2. Multi-D & Hard: LC 474, 879, 956, 1981, CF 1633D, 366C, 687C, 837D.",
    ],
  },

  "dp-lis-increasing-subsequence": {
    mentalModel:
      "Keep an array `tails` where `tails[k]` is the smallest possible ending value of an increasing subsequence of length `k + 1`. Smaller tails leave maximum room for future elements to extend them.",
    whenNotToUse: [
      "When the problem asks for a contiguous subarray — use Sliding Window or Kadane's.",
      "When you need the count of LIS (LC 673) without a Fenwick/SegTree — use O(n²) DP.",
    ],
    variations: [
      { name: "O(n²) Classic LIS & Counting", summary: "Compare all `j < i` for length, `count[i]` (LC 673), or arithmetic diff (LC 1027)." },
      { name: "O(n log n) Patience Sorting", summary: "`lower_bound` for strict `<` (LC 300, CF 340D) or `upper_bound` for `<=` (LC 1964, 2111)." },
      { name: "2D Envelope / Pair-Chain LIS", summary: "Sort `w` asc, `h` desc, then LIS on `h` (LC 354, 646, CF 4D)." },
      { name: "Segment Tree / Fenwick LIS & LCIS", summary: "Range-max query on value intervals (LC 2407, CF 474E) and hybrid LCIS (CF 10D)." },
    ],
    requiredStl: [
      "`vector<int> tails` + `std::lower_bound` / `std::upper_bound`",
      "`unordered_map<int, int>` for consecutive `+1` LIS (CF 977F)",
      "Segment Tree / Fenwick Tree for value-constrained LIS (LC 2407, CF 474E)",
    ],
    correctnessReasoning:
      "`tails` is always strictly increasing: if `a < b` could end length `k` and `k+1`, replacing `tails[idx]` with a smaller `x` preserves monotonicity and strictly improves extension potential.",
    edgeCases: [
      "2D envelopes (LC 354): equal widths MUST sort height descending so two equal-width envelopes never nest.",
      "Non-decreasing vs strictly increasing: `upper_bound` vs `lower_bound`.",
      "Reconstructing the actual LIS requires storing `parent[i]` and `tailIdx[len]`.",
    ],
    interviewApplications: [
      "Standard LIS, Number of LIS, Russian Doll Envelopes (LC 300, 673, 354)",
      "Mountain removal & k-increasing arrays (LC 1671, 2111)",
      "String chains & arithmetic subsequences (LC 1048, 1027)",
    ],
    advancedVariations: [
      "Coordinate-compressed Segment Tree LIS (CF 474E, LC 2407)",
      "Longest Common Increasing Subsequence (CF 10D)",
    ],
    patternCombinations: [
      "Sorting + Binary Search LIS (LC 354, CF 4D)",
      "Segment Tree + DP (LC 2407, CF 474E)",
    ],
    practiceRoadmap: [
      "1. Core: LC 300, 673, 646, 1048, CF 340D, 977F.",
      "2. 2D & Hard: LC 354, 1027, 1671, 1964, 2111, 2407, CF 4D, 474E, 10D.",
    ],
  },

  "dp-lcs-string-dp": {
    mentalModel:
      "Align prefixes `a[0..i-1]` and `b[0..j-1]` on a 2D grid: matching characters step diagonally `(i-1, j-1) -> (i, j)` for free/reward, while mismatches branch vertically or horizontally.",
    whenNotToUse: [
      "For exact contiguous pattern search — use KMP / Z-algorithm in O(N + M).",
      "When merging/clearing characters inside a single string — use Interval DP (`dp[l][r]`).",
    ],
    variations: [
      { name: "Classic LCS & Uncrossed Lines", summary: "`1 + dp[i-1][j-1]` on match, `max(dp[i-1][j], dp[i][j-1])` on mismatch (LC 1143, 1035, 583, 516)." },
      { name: "Edit Distance & Weighted Edits", summary: "Insert, delete, replace transitions (LC 72, 712)." },
      { name: "Counting & Matching (Distinct / Wildcard / Interleaving)", summary: "Sum ways on match (LC 115) or handle `'*'` / `'?'` (LC 44, 97)." },
      { name: "Multi-Substring / Automaton LCS", summary: "k disjoint common substrings (CF 682D) or KMP failure-link state in LCS (CF 346B)." },
    ],
    requiredStl: [
      "`vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0))`",
      "1D rolling row `vector<int> prev(m + 1), curr(m + 1)`",
      "KMP prefix table `lps` for automaton-augmented string DP (CF 346B)",
    ],
    correctnessReasoning:
      "Every transition strictly decreases `i`, `j`, or both, forming a DAG over `(i, j)` pairs from `(0, 0)` to `(n, m)`.",
    edgeCases: [
      "Empty string `i == 0` or `j == 0`: in Edit Distance, `dp[i][0] = i` and `dp[0][j] = j`; in Wildcard Matching, `'*'` can match an empty prefix.",
      "Distinct Subsequences (LC 115): intermediate counts can overflow 32-bit `int` even when the final answer fits.",
    ],
    interviewApplications: [
      "Diff utilities, DNA alignment & Edit Distance (LC 1143, 72, 583)",
      "Shortest Common Supersequence reconstruction (LC 1092)",
      "Wildcard & regex matching (LC 44, 115, 97)",
    ],
    advancedVariations: [
      "LCS + KMP Automaton avoiding forbidden substring (CF 346B)",
      "k-block disjoint common substrings (CF 682D)",
    ],
    patternCombinations: [
      "LCS + Path Reconstruction (LC 1092)",
      "String DP + KMP Automaton (CF 346B)",
    ],
    practiceRoadmap: [
      "1. Core: LC 1143, 72, 583, 1035, 516, 712, 97.",
      "2. Hard & CP: LC 1092, 115, 44, CF 118D, 682D, 346B.",
    ],
  },

  "dp-interval-partition": {
    mentalModel:
      "Instead of guessing which operation happens *first* inside `[l, r]`, ask which split or operation happens **last** at index `k`: that single choice cleanly separates `[l, r]` into two independent subintervals `[l, k]` and `[k+1, r]`.",
    whenNotToUse: [
      "When order of elements can be rearranged arbitrarily — try Sorting + Greedy or Knapsack.",
      "When `N = 10^5` and monotonicity fails — O(N³) or O(N²) interval DP will TLE.",
    ],
    variations: [
      { name: "True Interval DP (`dp[l][r]`)", summary: "Iterate by `len = 1..n` combining `[l, k]` and `[k+1, r]` (LC 312, 1547, 1039, 1000, 664, CF 607B, 1114D, 1132F)." },
      { name: "Prefix K-Partition DP (`dp[k][i]`)", summary: "Split `0..i` into `k` contiguous segments (LC 132, 1335, 410, 1478)." },
      { name: "Divide & Conquer DP Optimisation", summary: "When `opt(k, i) <= opt(k, i+1)`, optimize O(K × N²) to O(K × N log N) (CF 321E, 868F)." },
    ],
    requiredStl: [
      "`vector<vector<int>> dp(n, vector<int>(n, 0))`",
      "Prefix sums `pref` for O(1) interval cost queries",
      "Recursive `compute(k, l, r, optL, optR)` for D&C DP optimisation",
    ],
    correctnessReasoning:
      "Computing intervals in strictly increasing order of `len = r - l + 1` guarantees both `[l, k]` and `[k+1, r]` are finalized before `[l, r]` is evaluated.",
    edgeCases: [
      "Merge Stones (LC 1000): impossible unless `(n - 1) % (k - 1) == 0`.",
      "Burst Balloons (LC 312): pad `nums` with `1` at both ends and iterate open boundaries `(l, r)`.",
      "Flood Fill (CF 1114D): compress consecutive equal colors first to shrink `n`.",
    ],
    interviewApplications: [
      "Burst Balloons, Stick Cutting, Polygon Triangulation (LC 312, 1547, 1039)",
      "Palindrome Partitioning II & Job Scheduling (LC 132, 1335, 1478)",
      "Strange Printer & Merge Stones (LC 664, 1000)",
    ],
    advancedVariations: [
      "Divide & Conquer DP Optimisation (CF 321E, 868F)",
      "Mo-pointer incremental cost with D&C DP (CF 868F)",
    ],
    patternCombinations: [
      "Interval DP + Run-Length Compression (CF 1114D)",
      "Partition DP + Divide & Conquer Optimisation (CF 321E, 868F)",
    ],
    practiceRoadmap: [
      "1. Core Interval & Partition: LC 1039, 132, 312, 1547, 1335, 410.",
      "2. Hard & Optimised: LC 1000, 664, 1478, 87, CF 1114D, 1132F, 607B, 321E, 868F.",
    ],
  },

  "dp-tree-rerooting": {
    mentalModel:
      "First root the tree at node 0 and collect every child's subtree answer bottom-up (DFS 1). Then walk top-down (DFS 2): as you step from parent `u` to child `v`, `v`'s subtree moves 1 step closer and everything outside `v` moves 1 step farther.",
    whenNotToUse: [
      "When the graph has cycles — trees are connected acyclic graphs; use Graph DP or Bitmask/Shortest Path.",
    ],
    variations: [
      { name: "Bottom-Up Multi-State Tree DP", summary: "Return `[rob, skip]` or `[uncovered, cam, covered]` from children (LC 337, 968, CF 274B)." },
      { name: "Path / Diameter Tree DP", summary: "Combine top-2 child arms at each node while returning best single arm (LC 124, 2246, 1372)." },
      { name: "Two-DFS Rerooting DP", summary: "Compute answer for EVERY vertex as root in O(N) (LC 834, CF 1187E, 1324F, 1092F, 219D)." },
    ],
    requiredStl: [
      "`vector<vector<int>> adj(n)`",
      "`vector<long long> sz(n), dp(n), ans(n)`",
    ],
    correctnessReasoning:
      "DFS 1 computes exact rooted answers for node `0` in post-order. DFS 2 maintains the invariant that when entering `u`, `ans[u]` equals the true full-tree answer rooted at `u`, allowing O(1) transfer across each edge `(u, v)`.",
    edgeCases: [
      "Always guard `if (child == parent) continue;`.",
      "Use `long long` for distance sums and weighted tree costs (LC 834, CF 1092F).",
      "In directed-edge rerooting (CF 219D), stepping along a forward edge `u -> v` adds `+1` reversal, while a reverse edge `v -> u` subtracts `-1`.",
    ],
    interviewApplications: [
      "House Robber III, Binary Tree Cameras, Max Path Sum (LC 337, 968, 124)",
      "Sum of Distances in Tree & Subtree Removal Queries (LC 834, 2458)",
      "Trip Price Minimization & Different Adjacent Chars (LC 2646, 2246)",
    ],
    advancedVariations: [
      "Weighted rerooting (CF 1092F, LC 2538)",
      "Directed-edge reversal rerooting (CF 219D)",
    ],
    patternCombinations: [
      "Tree DP + LCA / Path Counting (LC 2646)",
      "Rerooting DP + Subtree Clamping (CF 1324F)",
    ],
    practiceRoadmap: [
      "1. Bottom-Up Tree DP: LC 337, 968, 124, 1372, CF 274B.",
      "2. Rerooting & Hard: LC 834, 2246, 2458, 2538, 2646, 2973, CF 1187E, 1324F, 1092F, 219D.",
    ],
  },

  "dp-bitmask": {
    mentalModel:
      "When `N <= 20`, pack the entire set of used items or visited nodes into a single integer `mask` where bit `i` is `1` if item `i` is in the subset. Iterating `mask = 0..(1<<N)-1` automatically visits smaller subsets before larger ones.",
    whenNotToUse: [
      "When `N > 22` (unless masking a smaller dimension like 10 digits or 14 people) — `2^N` exceeds memory/time limits.",
    ],
    variations: [
      { name: "TSP & Path/Cycle Bitmask DP", summary: "`dp[mask][last]` for Hamiltonian paths/cycles (LC 847, CF 580D, 11D)." },
      { name: "Set Cover / Assignment / Lowest-Unset-Bit", summary: "Always cover the first unset bit to eliminate duplicate orderings (LC 691, 1125, 1434, 1879, CF 8C)." },
      { name: "Submask Enumeration & Remainder Mask", summary: "Loop `sub = (sub - 1) & mask` in O(3^N) (LC 1494, 1655) or `(mask, rem)` (CF 401D)." },
      { name: "SOS DP (Sum over Subsets)", summary: "Propagate mask values bit-by-bit in O(B × 2^B) (CF 165E)." },
    ],
    requiredStl: [
      "`1 << n` bit shifts (use `1LL << i` if `n >= 31`)",
      "`__builtin_popcount(mask)` / `__builtin_ctz(mask)`",
    ],
    correctnessReasoning:
      "Adding an element sets a 0-bit to 1, strictly increasing the integer value `mask < (mask | (1 << i))`. Hence linear iteration `0 .. (1 << n) - 1` is a valid topological order.",
    edgeCases: [
      "Operator precedence: always write `(mask & (1 << i))`, never `mask & 1 << i == 0`.",
      "CF 11D (cycle counting): anchor each cycle at its lowest-index vertex `start = __builtin_ctz(mask)` to count each undirected cycle once (then divide by 2).",
    ],
    interviewApplications: [
      "Smallest Sufficient Team, Stickers to Spell Word, Shortest Path All Nodes (LC 1125, 691, 847)",
      "Worker-job XOR matching & N-operations GCD pairing (LC 1879, 1799)",
    ],
    advancedVariations: [
      "SOS DP over 22-bit masks (CF 165E)",
      "Lowest-unset-bit pruning turning O(N! ) into O(N × 2^N) (CF 8C)",
    ],
    patternCombinations: [
      "BFS + Bitmask State (LC 847)",
      "Submask Enumeration + Bitmask DP (LC 1494, 1655)",
    ],
    practiceRoadmap: [
      "1. Core Masks: LC 464, 847, 1879, 2152, CF 580D.",
      "2. Set Cover & Submasks: LC 691, 1125, 1434, 1655, 1799, 1494, CF 8C, 11D, 401D, 165E.",
    ],
  },

  "dp-digit-dp": {
    mentalModel:
      "Build numbers digit-by-digit from left to right. A `tight` flag tells you whether you are still hugging the upper bound `N` (`limit = digits[pos]`), while `started` tells you whether you have placed a non-zero digit yet (so leading zeros don't count as real zeros).",
    whenNotToUse: [
      "When `N <= 10^6` — a simple loop or sieve is faster and simpler.",
    ],
    variations: [
      { name: "Count & Sum Digit Properties", summary: "Track `onesCount`, `digitSum`, or `nonZeroCount` (LC 233, 2719, CF 1036C)." },
      { name: "Distinct / Parity / Stepping Digits", summary: "10-bit `usedMask` or parity mask with `started` leading-zero guard (LC 1012, 2376, 2801, CF 855E, 1073E)." },
      { name: "Divisibility & LCM State Compression", summary: "Track `rem % k` (LC 2827, CF 628D) or `lcm(usedDigits)` among 48 divisors of 2520 (CF 55D)." },
    ],
    requiredStl: [
      "`string digits = to_string(N)`",
      "`long long memo[20][2][state]` (cache only `!tight` or clear `memo` per `solve`)",
    ],
    correctnessReasoning:
      "Every `d <= limit` transitions strictly to `pos + 1`, forming a DAG of length `<= 20`. Caching `!tight` states makes `solve(N)` reusable across any upper bound `N`.",
    edgeCases: [
      "NEVER reuse `memo` with `tight == 1` across `solve(R)` and `solve(L - 1)` — `tight == 1` depends on `digits`!",
      "Leading zeros (`!started && d == 0`) must NOT set bit `0` in `usedMask` or check `|d - prev| == 1`.",
      "When `L` is a huge string (LC 2719, 2801), compute `solve(R) - solve(L) + isValid(L)` instead of subtracting 1 from a string.",
    ],
    interviewApplications: [
      "Counting integers with unique digits, digit sums, or stepping properties (LC 2376, 1012, 2719, 2801)",
      "Binary Digit DP without consecutive ones (LC 600, 3007)",
    ],
    advancedVariations: [
      "LCM-2520 compression (CF 55D)",
      "Returning `(count, sum)` pairs from Digit DP (CF 1073E)",
    ],
    patternCombinations: [
      "Digit DP + 10-bit Bitmask (LC 1012, 2376, CF 855E, 1073E)",
      "Digit DP + Binary Search on Answer (LC 3007)",
    ],
    practiceRoadmap: [
      "1. Core Digit DP: LC 233, 600, 902, 2376, 1012, CF 1036C.",
      "2. Hard & CP: LC 2719, 2801, 2827, 2999, 3007, CF 628D, 55D, 855E, 1073E.",
    ],
  },
};
