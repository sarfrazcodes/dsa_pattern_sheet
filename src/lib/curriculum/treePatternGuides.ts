import type { ExtendedPatternGuide } from "./queuePatternGuides";

export const TREE_PATTERN_GUIDES: Record<string, ExtendedPatternGuide> = {
  "tree-dfs-traversals-subtree-processing": {
    mentalModel:
      "Imagine exploring a branching cave system with a rope: Preorder records each room as you enter, Inorder records a binary room between its left and right corridors, and Postorder records after both child subtrees report back their sizes and totals.",
    whenNotToUse: [
      "When you need the minimum-edge distance to the nearest leaf or level-by-level grouping — use BFS.",
      "When recursion depth could reach 10^5 on a skewed tree — convert to iterative stack DFS.",
    ],
    variations: [
      { name: "Preorder / Inorder / Postorder (Recursive)", summary: "Top-down state propagation vs. sorted BST inorder vs. bottom-up subtree aggregation." },
      { name: "Iterative Stack DFS", summary: "Explicit `std::vector<TreeNode*>` or `(node, state)` stack avoiding call-stack overflow." },
      { name: "General / N-ary Tree DFS", summary: "Pass `parent` (`if (v == p) continue;`) across adjacency lists `adj[u]`." },
      { name: "Euler Tour & Timestamps", summary: "Record `tin[u]` and `tout[u]` to flatten subtrees into contiguous `[tin[u], tout[u]]` ranges (CF 1006E)." },
    ],
    requiredStl: [
      "`TreeNode*` (`left`, `right`, `val`) or `vector<vector<int>> adj`",
      "`std::vector<int> tin, tout, sz` for Euler Tour & subtree sizes",
      "`std::stack<TreeNode*>` / `vector<pair<TreeNode*, bool>>` for iterative DFS",
    ],
    correctnessReasoning:
      "In a rooted tree (connected acyclic graph), passing `parent` prevents revisiting ancestors, so every node and edge is traversed once in O(n) time. Postorder guarantees all children finish before the parent computes `sz[u] = 1 + sum(sz[v])`.",
    edgeCases: [
      "Empty tree (`root == nullptr`)",
      "Single-child internal node is NOT a leaf (`left == nullptr && right == nullptr`)",
      "Skewed tree of depth 10^5 causing recursion stack overflow (use iterative DFS)",
    ],
    interviewApplications: [
      "Tree serialization, structural comparison & mirroring (LC 100, 101, 226, 572)",
      "Root-to-leaf path sums & ancestor min/max tracking (LC 257, 437, 1026)",
      "Subtree leaf/color aggregation & Euler Tour queries (CF 1843D, 1676G, 1006E)",
    ],
    advancedVariations: [
      "DFS prefix-sum hash map on trees (LC 437)",
      "Euler Tour + Fenwick/Segment Tree for subtree updates",
    ],
    patternCombinations: [
      "DFS + Prefix Sum Hash Map (LC 437)",
      "DFS Euler Tour + Binary Lifting (CF 1006E, CF 208E)",
    ],
    practiceRoadmap: [
      "1. Easy: 144, 94, 145, 100, 101, 226, 572, 257, CF 1843D — traversal orders & basic subtree counts.",
      "2. Medium: 437, 1026, CF 1676G, 580C, 839C, 1006E — prefix-sum DFS, path constraints & Euler Tour.",
    ],
  },
  "tree-bfs-level-order-traversal": {
    mentalModel:
      "Think of a stone dropped at the root: each wave of `size = q.size()` processes every node at depth `d` before any node at depth `d + 1` leaves the queue.",
    whenNotToUse: [
      "When computing bottom-up subtree sizes or deep path DP — DFS uses O(h) memory vs. BFS O(w).",
      "On companion CF tree problems where parent pointers or greedy leaf counting solve it directly without a queue.",
    ],
    variations: [
      { name: "Standard Level-Order Snapshot", summary: "Capture `int size = q.size()` to isolate each depth wave (LC 102, 107, 637)." },
      { name: "Directional / View Waves", summary: "Zigzag parity indexing (LC 103) or last element per wave for Right View (LC 199)." },
      { name: "O(1)-Space Next-Pointer Chain", summary: "Use previously linked `next` pointers to traverse level `d+1` without a queue (LC 116, 117)." },
      { name: "Normalized Width Indexing", summary: "Subtract `levelStartIdx` before `2*idx` to prevent 64-bit overflow (LC 662)." },
    ],
    requiredStl: [
      "`std::queue<TreeNode*>` (or `queue<pair<TreeNode*, unsigned long long>>` for LC 662)",
      "`std::vector<vector<int>>` for level outputs",
    ],
    correctnessReasoning:
      "By FIFO induction, if the queue initially holds all nodes at depth `d`, popping `size = q.size()` nodes and pushing their children leaves the queue holding exactly all nodes at depth `d + 1`. Worst-case space is O(w) where `w` is max tree width (O(n) worst case).",
    edgeCases: [
      "Null root (`root == nullptr`)",
      "Overflow of `2 * idx` in deep trees in Maximum Width (LC 662)",
      "Missing children in incomplete trees when linking next pointers (LC 117)",
    ],
    interviewApplications: [
      "Minimum depth / nearest leaf in O(n) (LC 111)",
      "Tree level serialization, zigzag & right-side views (LC 102, 103, 199)",
      "Next-right sibling pointers & maximum tree width (LC 116, 117, 662)",
    ],
    advancedVariations: [
      "Multi-source BFS on unweighted graphs (covered in Queues/Graphs)",
      "Edge-index inversion waves (CF 1830A)",
    ],
    patternCombinations: [
      "BFS + Normalized Heap Indexing (LC 662)",
      "BFS + Parent Pointers / Greedy Reasoning (CF 115A, 1057A, 1905B)",
    ],
    practiceRoadmap: [
      "1. Easy: 637, 111, CF 115A, 1057A, 1905B, 902B — level snapshots & structural tree reasoning.",
      "2. Medium: 102, 107, 103, 199, 515, 116, 117, 662, CF 1830A — views, sibling links & width.",
    ],
  },
  "tree-recursion-diameter-path-dp": {
    mentalModel:
      "Every node acts like a local manager: it receives summary reports from its left and right subtrees, checks if the best global path bends right through itself (`left + right`), and sends only a single upward branch (`1 + max(left, right)`) to its own parent.",
    whenNotToUse: [
      "When you only need simple top-down traversal without combining child subtrees.",
      "When answering many arbitrary `(u, v)` path queries — use LCA / Binary Lifting instead.",
    ],
    variations: [
      { name: "Single-Return + Global Best", summary: "Return branch height/gain; update global diameter or max path sum with `L + R` (LC 543, 124)." },
      { name: "Sentinel Failure Return", summary: "Return `-1` on unbalanced subtree to prune in O(n) (LC 110)." },
      { name: "Multi-State Tree DP", summary: "Return `{include, exclude}` (LC 337) or 3-state `{needsCam, hasCam, covered}` (LC 968)." },
      { name: "Rerooting & Subtree Contribution DP", summary: "Shift root across edges in second DFS (`CF 1092F`, `CF 1324F`) or sum `sz[v]*(n - sz[v])` (`CF 1401D`)." },
    ],
    requiredStl: [
      "`std::pair<int, int>` / `std::array<int, 3>` for multi-state Tree DP returns",
      "`std::vector<long long>` for rerooting DP (`subSum`, `dp`, `ans`)",
    ],
    correctnessReasoning:
      "Any simple path in a tree has a unique highest node (LCA of its endpoints). Evaluating `leftGain + rightGain + node->val` at every node guarantees the global optimum is considered once while returning only the best downward single branch preserves valid paths.",
    edgeCases: [
      "All node values negative in Maximum Path Sum (initialize `globalMax = INT_MIN`, clamp child gains with `max(0, gain)`)",
      "Confusing edge count (diameter) with node count (height)",
      "64-bit `long long` overflow in CF edge-contribution & rerooting sums",
    ],
    interviewApplications: [
      "Tree height, balance & diameter (LC 104, 110, 543)",
      "Maximum path sum & longest univalue path (LC 124, 687)",
      "Independent set / camera cover Tree DP (LC 337, 968)",
    ],
    advancedVariations: [
      "Two-pass Rerooting Tree DP (CF 1324F, CF 1092F)",
      "Distance-k pair counting DP `dp[u][0..k]` (CF 161D)",
    ],
    patternCombinations: [
      "Tree DP + Rerooting (CF 1092F, CF 1324F)",
      "DFS Subtree Size + Greedy Prime Pairing (CF 1401D)",
    ],
    practiceRoadmap: [
      "1. Easy: 104, 110, 543, 112 — height, balance sentinel & diameter.",
      "2. Medium: 113, 337, 687, 1457, CF 2114E — multi-state DP & path parity.",
      "3. Hard: 124, 968, CF 1324F, 161D, 1401D, 1092F — max path sum, cameras & rerooting DP.",
    ],
  },
  "tree-lca-binary-lifting": {
    mentalModel:
      "Instead of climbing one parent step at a time (O(n)), Binary Lifting precomputes 1, 2, 4, 8, ..., 2^k-step highways (`up[u][k]`) so any ancestor or LCA query finishes in at most `log2(N)` jumps.",
    whenNotToUse: [
      "When you only need a single LCA query on a small binary tree — O(n) recursive postorder LCA is simpler.",
      "Never hardcode `LOG = 20` without verifying `2^LOG > N` (derive `LOG = floor(log2(max(1, N))) + 1`).",
    ],
    variations: [
      { name: "BST Ordering LCA", summary: "Walk down while both `p, q` are smaller or both larger than `root->val` (LC 235)." },
      { name: "Recursive Binary Tree LCA", summary: "Postorder returns non-null if subtree contains `p` or `q` (LC 236, 1644, 1676)." },
      { name: "Parent-Pointer Intersection", summary: "Equalize path lengths without depth array in O(1) space (LC 1650)." },
      { name: "2^k Binary Lifting Table", summary: "`up[u][j] = up[up[u][j-1]][j-1]` for O(log n) kth-ancestor & LCA (LC 1483, CF 519E, 208E)." },
    ],
    requiredStl: [
      "`vector<vector<int>> up(n + 1, vector<int>(LOG, root))` with safe root sentinel",
      "`vector<int> depth, tin, tout` for O(1) ancestor checks (`tin[u] <= tin[v] && tout[v] <= tout[u]`)",
    ],
    correctnessReasoning:
      "Every positive integer `k` has a unique binary representation, so jumping by set bits reaches any `k`-th ancestor in `O(log n)` steps. For LCA(u, v), equalizing depths and jumping `j` from `LOG - 1` down to `0` whenever `up[u][j] != up[v][j]` stops one step below the exact LCA.",
    edgeCases: [
      "Root sentinel: set `up[root][0] = root` (never `-1` if directly indexing `up[up[u][j-1]][j-1]`)",
      "One node is an ancestor of the other (`u == v` after depth alignment -> return `u`)",
      "Target node absent from tree (LC 1644 requires `foundP && foundQ`)",
    ],
    interviewApplications: [
      "Binary Tree & BST Lowest Common Ancestor (LC 235, 236, 1650, 1123)",
      "Kth Ancestor & Tree Distance queries (LC 1483, 1740, 2096)",
      "Tree difference arrays & midpoint/cousin queries (CF 191C, 519E, 208E, 1304E)",
    ],
    advancedVariations: [
      "Tree Difference Array (`diff[u]++, diff[v]++, diff[lca] -= 2`, CF 191C)",
      "Binary Lifting + Same-Depth Binary Search on Euler Tour (CF 208E)",
    ],
    patternCombinations: [
      "Binary Lifting + Euler Tour (CF 1328E, CF 208E)",
      "LCA + Tree Difference Array (CF 191C)",
    ],
    practiceRoadmap: [
      "1. Easy/Medium: 235, 236, 1644, 1650, 1676, 1123, 2096, 1740 — recursive & parent LCA.",
      "2. Hard: 1483, 2509, CF 1328E, 191C, 1304E, 519E, 208E — binary lifting & path/cousin queries.",
    ],
  },
  "binary-search-tree-operations-validation": {
    mentalModel:
      "A BST is a sorted array folded into a tree: every node in the left subtree is strictly smaller than `root->val`, every node in the right subtree is strictly larger, and an Inorder traversal unfolds the tree back into sorted order.",
    whenNotToUse: [
      "When keys are not ordered or you need guaranteed O(log n) worst-case without self-balancing (unbalanced BSTs degrade to O(n) chains).",
      "Note: CF 1354D (Multiset) is an adjacent order-statistics Fenwick/segment-tree challenge, not a BST implementation.",
    ],
    variations: [
      { name: "Subtree Range Validation", summary: "Pass `(long long low, long long high)` bounds down (LC 98, CF 797D)." },
      { name: "3-Case BST Deletion", summary: "Leaf (delete), 1 child (promote child), 2 children (replace with inorder successor)." },
      { name: "Inorder Sorted Traversal / Iterator", summary: "O(h)-space controlled inorder stack for `next()`, `kthSmallest`, and recovery (LC 173, 230, 99)." },
      { name: "Preorder Bound Construction & Balancing", summary: "Build BST in O(n) via upper bound (LC 1008) or rebuild balanced from inorder (LC 1382)." },
    ],
    requiredStl: [
      "`LLONG_MIN` and `LLONG_MAX` (`<climits>`) for safe subtree bounds",
      "`std::stack<TreeNode*>` for iterative BST iterator (LC 173)",
    ],
    correctnessReasoning:
      "Validating `low < root->val < high` and narrowing to `(low, root->val)` left and `(root->val, high)` right proves every ancestor constraint holds simultaneously across entire subtrees—something local parent-child checks fail to enforce.",
    edgeCases: [
      "32-bit `INT_MIN` / `INT_MAX` node values (must use `long long` bounds)",
      "Checking only `left->val < root->val < right->val` (fails on `[5,1,6,null,null,3,7]`)",
      "Adjacent vs. non-adjacent swapped nodes in Recover BST (LC 99)",
    ],
    interviewApplications: [
      "Search, insert & 3-case delete in BST (LC 700, 701, 450)",
      "Validate BST & find kth smallest / iterator (LC 98, 230, 173)",
      "Construct from preorder & balance skewed BST (LC 1008, 1382)",
    ],
    advancedVariations: [
      "Propagating valid search intervals on broken BSTs (CF 797D)",
      "Interval DP & combinatorics on BSTs (CF 1025D, CF 1929F)",
    ],
    patternCombinations: [
      "BST Inorder + Two Pointers / Recovery (LC 99, LC 1382)",
      "BST Interval Bounds + DFS (LC 98, CF 797D)",
    ],
    practiceRoadmap: [
      "1. Easy/Medium: 700, 108, 701, 98, 230, 450, 173, 1008, 1382 — core BST ops & invariants.",
      "2. Hard: 99, CF 1354D (adjacent), 797D, 1025D, 1929F, Gym 102916M — recovery, interval DP & broken BSTs.",
    ],
  },
};

