export interface DpConceptDef {
  num: number;
  term: string;
  explanation: string;
}

export const DP_FUNDAMENTAL_CONCEPTS: DpConceptDef[] = [
  { num: 1, term: "What is Dynamic Programming?", explanation: "Solving complex problems by breaking them into overlapping subproblems and storing each subproblem's result once." },
  { num: 2, term: "Why DP Exists", explanation: "Naive recursion recomputes identical subtrees exponentially; DP collapses exponential trees into polynomial DAGs." },
  { num: 3, term: "Overlapping Subproblems", explanation: "The same subproblem state (e.g. F(3) in F(5)) is reached via multiple distinct recursion paths." },
  { num: 4, term: "Optimal Substructure", explanation: "An optimal solution to a problem can be constructed from optimal solutions of its smaller subproblems." },
  { num: 5, term: "Recursive Thinking", explanation: "Express the problem at state S in terms of choices that transition to smaller states S'." },
  { num: 6, term: "Recursion vs DP", explanation: "Recursion explores a call tree (repeating work); DP evaluates a DAG of unique states." },
  { num: 7, term: "Memoization (Top-Down)", explanation: "Keep natural recursive structure and cache each computed state in a table/map on first visit." },
  { num: 8, term: "Tabulation (Bottom-Up)", explanation: "Iteratively fill a DP table from base cases upward in topological dependency order." },
  { num: 9, term: "Top-Down vs Bottom-Up", explanation: "Top-down only visits reachable states; bottom-up avoids recursion overhead and enables space compression." },
  { num: 10, term: "State Definition", explanation: "The exact minimal parameters needed so the future depends ONLY on the current state, not how you got there." },
  { num: 11, term: "State Transitions", explanation: "The recurrence equation connecting dp[state] to its predecessor or successor states." },
  { num: 12, term: "Base Cases", explanation: "Smallest trivial subproblems (empty prefix, 0 capacity, length 1) anchored before transitions run." },
  { num: 13, term: "Transition Ordering", explanation: "Evaluating dependencies before dependents (e.g. length-first in Interval DP, backward w in 0/1 Knapsack)." },
  { num: 14, term: "DP Dimensions", explanation: "Number of parameters in the state (1D sequence, 2D grid/two-strings, 3D/bitmask/digit)." },
  { num: 15, term: "State-Space Design", explanation: "Choosing compact state dimensions (e.g. height difference in Tallest Billboard instead of two huge sums)." },
  { num: 16, term: "Dependency Graphs", explanation: "Every valid DP forms a Directed Acyclic Graph (DAG); cycles in transitions mean the state is invalid." },
  { num: 17, term: "Space Optimisation", explanation: "Keeping only the last 1–2 rows or variables when transitions only look back a fixed offset." },
  { num: 18, term: "Rolling Arrays", explanation: "Alternating `curr` and `prev` rows (or `dp[i & 1]`) to drop O(N × W) space to O(W)." },
  { num: 19, term: "State Compression", explanation: "Packing boolean subsets into integer bitmasks or digit multisets into LCM divisors." },
  { num: 20, term: "Solution Reconstruction", explanation: "Storing parent/choice pointers or walking backwards through the DP table to output the actual sequence/path." },
  { num: 21, term: "DP on Sequences", explanation: "Prefix/suffix states, take-or-skip, and LIS/LCS over arrays and strings." },
  { num: 22, term: "DP on Grids", explanation: "2D coordinate states combining top/left/diagonal or reverse health transitions." },
  { num: 23, term: "DP on Intervals", explanation: "Range states dp[l][r] solved in increasing interval length order." },
  { num: 24, term: "DP on Trees", explanation: "Bottom-up post-order subtree aggregation and two-DFS rerooting." },
  { num: 25, term: "DP on Subsets (Bitmask)", explanation: "Using 0..(2^N - 1) masks for small N ≤ 20." },
  { num: 26, term: "Digit DP", explanation: "Counting integers in [L, R] up to 10^18+ using (pos, tight, started, state)." },
  { num: 27, term: "Complexity Analysis", explanation: "Time = (Number of States) × (Transition Work per State); Space = Table Size." },
  { num: 28, term: "Common DP Mistakes", explanation: "Wrong loop order (0/1 vs Unbounded), missing base cases, 32-bit overflow, or caching tight=1 across [L, R]." },
  { num: 29, term: "How to Recognise DP", explanation: "Look for count ways, min/max cost, feasibility, overlapping choices, and constraints where greedy fails." },
  { num: 30, term: "Objectives Shape Transitions", explanation: "Counting sums transitions (+); Min/Max takes min/max; Feasibility uses logical OR (||)." },
];

export const FIVE_STEP_DP_METHOD = [
  { step: 1, title: "Define dp[state]", detail: "Write one exact sentence for what dp[state] represents (e.g. max loot from 0..i)." },
  { step: 2, title: "Derive Transitions", detail: "Identify the last decision at `state` and express dp[state] from smaller subproblems." },
  { step: 3, title: "Set Base Cases", detail: "Anchor empty/trivial states (`dp[0]`, `dp[0][0]`, `i == n`)." },
  { step: 4, title: "Pick Computation Order", detail: "Ensure every subproblem is solved before any state that reads it (DAG order)." },
  { step: 5, title: "Extract Final Answer", detail: "Read `dp[n]`, `max(dp)`, or `solve(R) - solve(L - 1)`." },
];

export const FIBONACCI_IMPLEMENTATIONS = [
  {
    name: "Recursive (Exponential)",
    complexity: "O(2^N) time · O(N) stack",
    code: `int fibRec(int n) {\n    if (n <= 1) return n;\n    return fibRec(n - 1) + fibRec(n - 2);\n}`,
  },
  {
    name: "Memoized (Top-Down)",
    complexity: "O(N) time · O(N) space",
    code: `int fibMemo(int n, vector<int>& memo) {\n    if (n <= 1) return n;\n    if (memo[n] != -1) return memo[n];\n    return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);\n}`,
  },
  {
    name: "Tabulated (Bottom-Up)",
    complexity: "O(N) time · O(N) space",
    code: `int fibTab(int n) {\n    if (n <= 1) return n;\n    vector<int> dp(n + 1, 0);\n    dp[1] = 1;\n    for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];\n    return dp[n];\n}`,
  },
  {
    name: "Rolling Variables (O(1) Space)",
    complexity: "O(N) time · O(1) space",
    code: `int fibO1(int n) {\n    if (n <= 1) return n;\n    int prev2 = 0, prev1 = 1;\n    for (int i = 2; i <= n; i++) {\n        int curr = prev1 + prev2;\n        prev2 = prev1;\n        prev1 = curr;\n    }\n    return prev1;\n}`,
  },
];
