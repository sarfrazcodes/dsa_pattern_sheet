import type { ExtendedPatternGuide } from "./queuePatternGuides";

export interface AlgoAdvancedMeta {
  topicSlug: string;
  topicPatternSlug: string;
  introduction: string;
  detailedExplanation: string;
  howItWorks: string;
  whenToUse: string;
  recognitionClues: string[];
  problemKeywords: string[];
  visualDryRun: string;
  stepByStepAlgorithm: string[];
  cppTemplate: string;
  timeComplexity: string;
  spaceComplexity: string;
  commonMistakes: string[];
}

export const ALGO_ADVANCED_META: Record<string, AlgoAdvancedMeta> = {
  "hashing-collision-composite-keys": {
    topicSlug: "hash-tables-and-hashing",
    topicPatternSlug: "hashing-collision-composite-keys",
    introduction:
      "Hash Tables map arbitrary keys to array buckets in O(1) expected time. Mastering collision resolution (separate chaining vs open addressing), custom pair/composite hashes, and anti-hash-blowup guards turns O(N²) lookups into linear-time solutions.",
    detailedExplanation:
      "In C++, `unordered_map` uses separate chaining with a prime/power-of-2 bucket count. Adversarial inputs (especially on Codeforces) can trigger O(N) collisions against `std::hash<int>` unless you mix bits with `splitmix64`. Composite keys (slopes, pairs, frequency signatures) must normalize signs and GCDs before hashing.",
    howItWorks:
      "Compute `h = hash(key) % buckets`, store `(key, value)` in the bucket chain (or probe linearly/quadratically in open addressing), and rehash when load factor > 0.75.",
    whenToUse:
      "Use for O(1) expected frequency counting, prefix-sum complement lookups, grouping by canonical signatures, or composite-key deduplication.",
    recognitionClues: [
      "Need O(1) average lookup/insert/delete without sorted order.",
      "Group elements by anagram signature, slope fraction, or subtree ID.",
      "Prefix-sum or XOR complement counting in O(N).",
    ],
    problemKeywords: ["hash map", "splitmix64", "collision", "composite key", "frequency map", "rolling hash"],
    visualDryRun: "key=(dy=-2, dx=4) -> gcd=2 -> normalized (-1, 2) -> hash64((-1<<32)^2) -> bucket[idx]",
    stepByStepAlgorithm: [
      "Normalize composite keys (e.g. divide slope by gcd, keep dx >= 0).",
      "Use `splitmix64` custom hash struct in Codeforces to prevent anti-hash blowup.",
      "Check load factor / reserve capacity (`mp.reserve(n)`) to avoid mid-loop rehashing.",
    ],
    cppTemplate: `struct CustomHash {
    static uint64_t splitmix64(uint64_t x) {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
    size_t operator()(uint64_t x) const {
        static const uint64_t FIXED_RANDOM = chrono::steady_clock::now().time_since_epoch().count();
        return splitmix64(x + FIXED_RANDOM);
    }
};`,
    timeComplexity: "O(1) expected per op; O(N) worst-case without randomized hash",
    spaceComplexity: "O(N)",
    commonMistakes: [
      "Using `unordered_map<long long, int>` on Codeforces without `splitmix64` (hacks cause TLE).",
      "Hashing floating-point slopes instead of GCD-reduced integer pairs.",
    ],
  },

  "bst-ordered-operations-validation": {
    topicSlug: "binary-search-trees",
    topicPatternSlug: "bst-ordered-operations-validation",
    introduction:
      "A Binary Search Tree maintains the invariant `left.vals < node.val < right.vals`, enabling O(H) search, insert, delete, predecessor/successor, LCA, and sorted inorder traversal.",
    detailedExplanation:
      "Validation requires passing ancestor `(minVal, maxVal)` bounds rather than checking immediate children. Deletion of a 2-child node swaps with its inorder successor (leftmost node in `right` subtree). Balanced BSTs (AVL / Red-Black / `std::set`) keep `H = O(log N)`.",
    howItWorks:
      "Branch left when `target < node->val` and right when `target > node->val`; inorder traversal yields keys in strictly ascending sorted order.",
    whenToUse:
      "Use when maintaining dynamic sorted order, finding kth smallest/largest, predecessor/successor, or range pruning.",
    recognitionClues: [
      "Inorder traversal must be strictly increasing.",
      "Predecessor/successor, kth smallest, or LCA using key comparisons.",
    ],
    problemKeywords: ["BST", "inorder", "successor", "kth smallest", "validate BST", "balanced BST"],
    visualDryRun: "Validate(node=5, min=-INF, max=+INF) -> left(1, -INF, 5), right(7, 5, +INF)",
    stepByStepAlgorithm: [
      "Pass `long long` / `null` bounds during validation.",
      "Use iterative stack inorder for O(H + k) kth-smallest queries.",
      "On delete with 2 children, replace value with inorder successor and delete successor.",
    ],
    cppTemplate: `bool isValidBST(TreeNode* root, long long low = LLONG_MIN, long long high = LLONG_MAX) {
    if (!root) return true;
    if (root->val <= low || root->val >= high) return false;
    return isValidBST(root->left, low, root->val) && isValidBST(root->right, root->val, high);
}`,
    timeComplexity: "O(H) search/insert/delete; O(N) validation/recovery",
    spaceComplexity: "O(H)",
    commonMistakes: [
      "Checking only `left->val < root->val < right->val` instead of full ancestor bounds.",
      "Using `INT_MIN`/`INT_MAX` instead of `LLONG_MIN`/`LLONG_MAX` when node values can equal `INT_MIN`.",
    ],
  },

  "heaps-priority-queues-k-way": {
    topicSlug: "heaps-and-priority-queues",
    topicPatternSlug: "heaps-priority-queues-k-way",
    introduction:
      "Heaps maintain the dynamic minimum or maximum in O(log N) per push/pop and O(1) peek, powering Top-K selection, Two-Heap running medians, K-way merging, and regret-based greedy algorithms.",
    detailedExplanation:
      "Heapify builds a binary heap in O(N) bottom-up. Two-Heap balances a max-heap (`low`) and min-heap (`high`) so `low.size() >= high.size()` and `low.size() - high.size() <= 1`, giving O(1) median. Regret greedy (LC 630, 1642, CF 1526C2) pushes choices into a heap and refunds the worst choice when a constraint is violated.",
    howItWorks:
      "Use `priority_queue<T>` (max-heap) or `priority_queue<T, vector<T>, greater<T>>` (min-heap) with custom comparators when ordering pairs/structs.",
    whenToUse:
      "Use for Top-K, Kth largest/smallest, K-way merge, running median, event simulation, or regret-greedy scheduling.",
    recognitionClues: [
      "Repeatedly extract the current min or max element.",
      "Merge K sorted lists/arrays or maintain a running median.",
      "Greedy with undo/regret when budget/HP/deadline is exceeded.",
    ],
    problemKeywords: ["min heap", "max heap", "priority_queue", "two heaps", "k-way merge", "regret greedy"],
    visualDryRun: "Two-Heaps add(5, 1, 3): low(max)=[3,1], high(min)=[5] -> median = low.top() = 3",
    stepByStepAlgorithm: [
      "Choose min-heap (size k for Top-K largest) or max-heap (for regret greedy).",
      "For Two-Heaps: push to `low`, move `low.top()` to `high`, rebalance if `high.size() > low.size()`.",
      "Keep custom comparator strict weak ordering (`a > b` for min-heap).",
    ],
    cppTemplate: `struct MedianFinder {
    priority_queue<int> low;
    priority_queue<int, vector<int>, greater<int>> high;
    void addNum(int num) {
        low.push(num);
        high.push(low.top());
        low.pop();
        if (high.size() > low.size()) {
            low.push(high.top());
            high.pop();
        }
    }
    double findMedian() {
        return low.size() > high.size() ? low.top() : (low.top() + high.top()) / 2.0;
    }
};`,
    timeComplexity: "O(log N) per push/pop, O(1) peek, O(N) heapify",
    spaceComplexity: "O(N) or O(K)",
    commonMistakes: [
      "Forgetting `priority_queue` in C++ is a MAX-heap by default (comparator returns `true` when `a` has LOWER priority).",
    ],
  },

  "tries-prefix-bitwise": {
    topicSlug: "tries",
    topicPatternSlug: "tries-prefix-bitwise",
    introduction:
      "Tries (Prefix Trees) store strings or 30/60-bit integers character-by-character (or MSB-to-LSB), enabling O(L) prefix lookup, wildcard search, and O(log A) maximum XOR queries.",
    detailedExplanation:
      "Each node holds fixed child pointers (`next[26]` or `next[2]` for Bitwise Trie) plus metadata like `passCount` and `endCount` (enabling O(L) deletion by decrementing counts!). In Bitwise Trie, inserting MSB-to-LSB lets a query greedily pick the opposite bit `1 ^ bit` at each level to maximize XOR.",
    howItWorks:
      "Start at `root`, walk/create `node->next[c]` for each character/bit, and update prefix/end counters along the path.",
    whenToUse:
      "Use for prefix autocomplete, dictionary matching with wildcards, multi-word grid search, or max/min/range-count XOR queries.",
    recognitionClues: [
      "Prefix matching, autocomplete, or word dictionary.",
      "Maximum XOR of two numbers or XOR >= k queries.",
    ],
    problemKeywords: ["Trie", "prefix tree", "bitwise trie", "maximum XOR", "wildcard"],
    visualDryRun: "Bitwise Trie insert 5(101), 2(010): query 3(011) -> bit2 picks 1(5), bit1 picks 0, bit0 picks 1 -> 3^5=6",
    stepByStepAlgorithm: [
      "Use flat vector-backed Trie nodes (`vector<array<int, 2>>`) in CP for speed and zero pointer overhead.",
      "Track `cnt` on each node for deletion and subtree-count queries (CF 706D, 665E).",
      "For Bitwise Trie, iterate bits from MSB (`29` or `30`) down to `0`.",
    ],
    cppTemplate: `struct BitTrie {
    struct Node { int nxt[2] = {-1, -1}; int cnt = 0; };
    vector<Node> tr{Node{}};
    void update(int x, int delta) {
        int cur = 0;
        for (int b = 30; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (tr[cur].nxt[bit] == -1) {
                tr[cur].nxt[bit] = (int)tr.size();
                tr.push_back(Node{});
            }
            cur = tr[cur].nxt[bit];
            tr[cur].cnt += delta;
        }
    }
    int maxXor(int x) const {
        int cur = 0, ans = 0;
        for (int b = 30; b >= 0; b--) {
            int bit = (x >> b) & 1, want = bit ^ 1;
            if (tr[cur].nxt[want] != -1 && tr[tr[cur].nxt[want]].cnt > 0) {
                ans |= (1 << b);
                cur = tr[cur].nxt[want];
            } else {
                cur = tr[cur].nxt[bit];
            }
        }
        return ans;
    }
};`,
    timeComplexity: "O(L) per string op; O(log A) per Bitwise Trie op",
    spaceComplexity: "O(total characters) or O(N log A)",
    commonMistakes: [
      "Allocating `new Node()` millions of times on the heap instead of a flat `vector<Node>`.",
      "Forgetting `cnt > 0` check after deleting elements from a Bitwise Trie.",
    ],
  },

  "dsu-connectivity-mst": {
    topicSlug: "disjoint-set-union",
    topicPatternSlug: "dsu-connectivity-mst",
    introduction:
      "Disjoint Set Union (DSU) maintains dynamic equivalence classes in O(α(N)) amortized time per union/find via path compression and union by size/rank.",
    detailedExplanation:
      "Path compression flattens parent chains during `find(x)` while union by size attaches smaller trees under larger ones. Beyond basic connectivity, DSU tracks component sizes/edge counts (CF 771A), powers Kruskal's MST and offline edge-limit queries (LC 1697), and classifies critical MST edges (CF 160D).",
    howItWorks:
      "`find(x)` returns `parent[x] = find(parent[x])`; `unite(a, b)` merges roots if `find(a) != find(b)`.",
    whenToUse:
      "Use for dynamic undirected connectivity, cycle detection, equivalence merging, Kruskal's MST, or offline threshold queries.",
    recognitionClues: [
      "Merge groups/accounts or check if two nodes are connected.",
      "Kruskal's MST or offline edge-weight queries.",
    ],
    problemKeywords: ["DSU", "Union Find", "path compression", "Kruskal", "dynamic connectivity"],
    visualDryRun: "unite(1,2)->root 1(sz=2); unite(3,4)->root 3(sz=2); unite(2,4)->find(2)=1, find(4)=3 -> root 1(sz=4)",
    stepByStepAlgorithm: [
      "Initialize `parent[i] = i` and `sz[i] = 1`.",
      "Always call `find(u)` rather than reading `parent[u]` directly.",
      "For offline queries (LC 1697), sort both edges and queries by weight threshold.",
    ],
    cppTemplate: `struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }
    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a;
        sz[a] += sz[b];
        return true;
    }
};`,
    timeComplexity: "O(α(N)) amortized per operation",
    spaceComplexity: "O(N)",
    commonMistakes: [
      "Reading `parent[x]` directly instead of `find(x)`.",
      "Using DSU on directed graphs for reachability/cycle detection.",
    ],
  },

  "segtree-fenwick-lazy-queries": {
    topicSlug: "segment-trees-and-fenwick-trees",
    topicPatternSlug: "segtree-fenwick-lazy-queries",
    introduction:
      "Segment Trees and Fenwick Trees (BIT) support O(log N) point/range updates and O(log N) range aggregate queries (sum, min, max, GCD, bracket matching) over mutable arrays.",
    detailedExplanation:
      "A Fenwick Tree uses `idx += idx & -idx` for prefix sums in ~10 lines with half the memory. A Segment Tree stores a binary tree over `[0..n-1]` supporting arbitrary associative monoids (like `Sereja and Brackets` `(matched, open, close)` or `Xenia and Bit Operations`) and **Lazy Propagation** for O(log N) range updates.",
    howItWorks:
      "Push pending `lazy[node]` tags down to children before recursing into partial overlaps; pull `tree[node] = merge(tree[2*node], tree[2*node+1])` on the way back up.",
    whenToUse:
      "Use when arrays are mutable and require interleaved updates and range queries (sum, min/max, inversions, or custom monoids).",
    recognitionClues: [
      "Point or range updates interleaved with range queries.",
      "Count smaller elements after self / reverse pairs (Fenwick + compression).",
      "Range add/assign with range min/max/sum (Lazy Segment Tree).",
    ],
    problemKeywords: ["Segment Tree", "Fenwick Tree", "BIT", "lazy propagation", "coordinate compression"],
    visualDryRun: "SegTree [1,3,5,7]: root=16 -> L=[1,3](4), R=[5,7](12). Update idx 1 += 2 -> L=6, root=18",
    stepByStepAlgorithm: [
      "Allocate `4 * n` for Segment Tree (`n + 1` 1-indexed for Fenwick).",
      "Coordinate-compress values up to `10^9` via `sort + unique + lower_bound`.",
      "In Lazy SegTree, always `push(node, l, r)` before descending to children.",
    ],
    cppTemplate: `struct Fenwick {
    int n;
    vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int idx, long long delta) {
        for (; idx <= n; idx += idx & -idx) bit[idx] += delta;
    }
    long long sum(int idx) const {
        long long res = 0;
        for (; idx > 0; idx -= idx & -idx) res += bit[idx];
        return res;
    }
    long long rangeSum(int l, int r) const { return sum(r) - sum(l - 1); }
};`,
    timeComplexity: "O(N) build, O(log N) update and query",
    spaceComplexity: "O(N) (4N for SegTree, N+1 for BIT)",
    commonMistakes: [
      "Using 0-based index `0` in a Fenwick Tree (`0 += 0 & -0` loops infinitely!).",
      "Forgetting `push()` during query in Lazy Segment Tree.",
    ],
  },

  "binary-search-parametric-rotated": {
    topicSlug: "searching-and-binary-search",
    topicPatternSlug: "binary-search-parametric-rotated",
    introduction:
      "Binary Search bisects any monotonic predicate in O(log Range) steps—covering rotated arrays, 2D matrices, kth-smallest counting, and parametric Binary Search on the Answer.",
    detailedExplanation:
      "Beyond searching sorted indices, parametric search asks: 'If X is feasible, is every X' > X also feasible?' When `check(mid)` is monotonic, binary search finds the exact minimum feasible (or maximum feasible) answer in O(log(Range) × cost(check)).",
    howItWorks:
      "Maintain invariant `[low, high]` containing the boundary; test `mid = low + (high - low) / 2` and shrink the half proven infeasible.",
    whenToUse:
      "Use for O(log N) search in rotated/2D sorted spaces, minimize-the-maximum / maximize-the-minimum, or kth-smallest value by counting `<= mid`.",
    recognitionClues: [
      "Minimize the maximum or maximize the minimum / median.",
      "Monotonic feasibility predicate `check(X)`.",
      "Kth smallest in multiplication table / pair distances.",
    ],
    problemKeywords: ["binary search", "parametric search", "monotonic predicate", "rotated array", "kth smallest"],
    visualDryRun: "Min feasible in [1..100]: mid=50 (true)->ans=50, hi=49; mid=25 (false)->lo=26...",
    stepByStepAlgorithm: [
      "Verify monotonicity of `check(x)` before applying binary search.",
      "Use `low + (high - low) / 2` to prevent signed overflow.",
      "Choose `ans` tracking pattern (`if (check(mid)) ans = mid, hi = mid - 1`) to avoid off-by-one infinite loops.",
    ],
    cppTemplate: `long long binarySearchMin(long long low, long long high, auto check) {
    long long ans = high;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        if (check(mid)) {
            ans = mid;
            high = mid - 1;
        } else {
            low = mid + 1;
        }
    }
    return ans;
}`,
    timeComplexity: "O(log(Range) × cost(check))",
    spaceComplexity: "O(1)",
    commonMistakes: [
      "Infinite loop with `low = mid` when `mid` rounds down.",
      "Applying binary search when `check(x)` is NOT monotonic.",
    ],
  },

  "sorting-custom-comparators-inversions": {
    topicSlug: "sorting-algorithms",
    topicPatternSlug: "sorting-custom-comparators-inversions",
    introduction:
      "Sorting establishes canonical order in O(N log N) (or O(N) via Counting/Radix/Bucket Sort), enabling custom comparator transformations, interval merging, Quickselect, and inversion counting.",
    detailedExplanation:
      "Comparison sorts (Merge Sort, Heap Sort, Introsort) have an Ω(N log N) lower bound; non-comparison sorts (Counting, Radix, Bucket) run in O(N + K) on bounded keys. Merge Sort naturally counts inversions (`i < j` with `a[i] > a[j]`) in O(N log N). Custom comparators MUST satisfy strict weak ordering (`comp(x, x) == false`).",
    howItWorks:
      "Define a transitive, irreflexive comparator `comp(a, b)` (or bucket/radix key), sort, and exploit the resulting monotonic order.",
    whenToUse:
      "Use for interval problems, custom concatenation/rearrangement ordering, inversion counting, or O(N) pigeonhole bucket gaps.",
    recognitionClues: [
      "Custom ordering between pairs `(a + b > b + a)`.",
      "Count inversions or crossings in O(N log N).",
      "O(N) maximum gap or bounded-range bucket sort.",
    ],
    problemKeywords: ["merge sort", "quickselect", "comparator", "inversions", "bucket sort", "radix sort"],
    visualDryRun: "Merge [2, 5] & [1, 3]: 1 < 2 -> +2 inversions (2, 5); 3 < 5 -> +1 inversion (5) -> total 3",
    stepByStepAlgorithm: [
      "Ensure custom comparator returns `false` on equality (`a < b`, never `<=`).",
      "Use Merge Sort or Fenwick Tree for inversion counts.",
      "Use randomized Quickselect for O(N) average order statistics.",
    ],
    cppTemplate: `long long mergeCount(vector<int>& a, int l, int r) {
    if (r - l <= 1) return 0;
    int m = l + (r - l) / 2;
    long long inv = mergeCount(a, l, m) + mergeCount(a, m, r);
    vector<int> tmp;
    int i = l, j = m;
    while (i < m && j < r) {
        if (a[i] <= a[j]) tmp.push_back(a[i++]);
        else { inv += (m - i); tmp.push_back(a[j++]); }
    }
    while (i < m) tmp.push_back(a[i++]);
    while (j < r) tmp.push_back(a[j++]);
    copy(tmp.begin(), tmp.end(), a.begin() + l);
    return inv;
}`,
    timeComplexity: "O(N log N) comparison sort; O(N + K) bucket/radix",
    spaceComplexity: "O(N) Merge Sort; O(1) Heap Sort",
    commonMistakes: [
      "Using `<=` instead of `<` in `std::sort` comparator (undefined behavior / segfault!).",
      "32-bit `int` overflow on inversion counts (`n*(n-1)/2` reaches `5×10^9` for `n = 10^5`).",
    ],
  },

  "recursion-divide-and-conquer": {
    topicSlug: "recursion",
    topicPatternSlug: "recursion-divide-and-conquer",
    introduction:
      "Recursion and Divide & Conquer decompose a problem into smaller self-similar subproblems, solve them cleanly at base cases, and combine their results.",
    detailedExplanation:
      "Analyzing recursive algorithms via the Master Theorem (`T(n) = aT(n/b) + f(n)`) distinguishes O(log N) binary exponentiation, O(N log N) divide-and-conquer (like CF 559B Equivalent Strings), and O(2^N) branching where memoization is required.",
    howItWorks:
      "Establish a base case, split the input (by midpoint, operator, or invalid character), recurse on subproblems, and merge results.",
    whenToUse:
      "Use for recursive-descent expression parsing, binary exponentiation, tree/quadtree construction, and divide-and-conquer splitting.",
    recognitionClues: [
      "Self-similar structure across halves or nested parentheses.",
      "Split problem at a minimum element or invalid character.",
      "Compute `f(n, k)` by mapping `k` back to `(n - 1)`.",
    ],
    problemKeywords: ["recursion", "divide and conquer", "Master theorem", "recursive descent", "memoization"],
    visualDryRun: "EquivalentStrings(\"abba\"): split \"ab\",\"ba\" -> canon(\"ab\")=\"ab\", canon(\"ba\")=\"ab\" -> \"abab\"",
    stepByStepAlgorithm: [
      "Define exact base case first to guarantee termination.",
      "Avoid recomputing overlapping subproblems by memoizing.",
      "Use `long long` exponent negation guard (`-(long long)n`) for `INT_MIN` in `Pow(x, n)`.",
    ],
    cppTemplate: `double myPow(double x, long long n) {
    if (n == 0) return 1.0;
    if (n < 0) return 1.0 / myPow(x, -n);
    double half = myPow(x, n / 2);
    return (n % 2 == 0) ? half * half : half * half * x;
}`,
    timeComplexity: "Varies by recurrence: O(log N) to O(N log N)",
    spaceComplexity: "O(recursion depth)",
    commonMistakes: [
      "Negating `INT_MIN` (`-2147483648`) in 32-bit `int` causes signed overflow.",
      "Passing large strings/vectors by value instead of `const&` or index bounds `[l, r)`.",
    ],
  },

  "backtracking-constraint-pruning": {
    topicSlug: "backtracking",
    topicPatternSlug: "backtracking-constraint-pruning",
    introduction:
      "Backtracking explores a decision tree of subsets, permutations, or constraint assignments, undoing each choice on return and pruning invalid/duplicate branches early.",
    detailedExplanation:
      "Effective backtracking relies on **pruning**: sorting candidates to skip duplicates (`if (i > start && a[i] == a[i-1]) continue`), checking bitmask conflicts in O(1) (N-Queens/Sudoku), breaking symmetric empty buckets (LC 698), and bounding remaining capacity.",
    howItWorks:
      "At `dfs(state)`: if goal reached, record solution; else loop valid candidates, apply choice, recurse, and undo choice (backtrack).",
    whenToUse:
      "Use when asked for ALL valid subsets/permutations/partitions, or solving constraint-satisfaction puzzles (N-Queens, Sudoku, Word Search).",
    recognitionClues: [
      "Return all valid combinations, permutations, or partitions.",
      "N-Queens, Sudoku, or grid word search.",
      "Small N with heavy pruning / branch-and-bound.",
    ],
    problemKeywords: ["backtracking", "pruning", "N-Queens", "Sudoku", "subsets", "permutations"],
    visualDryRun: "N-Queens row 0: try col 0 -> mark col[0], diag1, diag2 -> row 1 skips col 0, 1 -> backtrack",
    stepByStepAlgorithm: [
      "Sort input when duplicates exist and skip `i > start && nums[i] == nums[i-1]`.",
      "Use O(1) bitmasks or boolean arrays for conflict checks.",
      "Prune symmetric branches (e.g. `if (bucket[j] == 0) break;` in k-partition).",
    ],
    cppTemplate: `void backtrack(int idx, vector<int>& nums, vector<int>& cur, vector<vector<int>>& res) {
    res.push_back(cur);
    for (int i = idx; i < (int)nums.size(); i++) {
        if (i > idx && nums[i] == nums[i - 1]) continue;
        cur.push_back(nums[i]);
        backtrack(i + 1, nums, cur, res);
        cur.pop_back();
    }
}`,
    timeComplexity: "Exponential worst-case (e.g. O(2^N), O(N!)), heavily reduced by pruning",
    spaceComplexity: "O(N) recursion stack",
    commonMistakes: [
      "Forgetting to undo state (`pop_back()` / restore grid cell) after recursive call.",
      "Generating duplicate combinations by not sorting and skipping equal siblings.",
    ],
  },

  "greedy-exchange-scheduling": {
    topicSlug: "greedy-algorithms",
    topicPatternSlug: "greedy-exchange-scheduling",
    introduction:
      "Greedy algorithms make a locally optimal choice at each step without reconsidering past decisions—valid only when proven via an Exchange Argument or Greedy-Choice Property.",
    detailedExplanation:
      "Always verify why greedy works (and test a counterexample where it fails, like 0/1 Knapsack or general Coin Change!). Classic valid patterns include interval scheduling (sort by end time), two-city exchange (`costA - costB`), and regret greedy with a priority queue (LC 630).",
    howItWorks:
      "Sort by the exchange-argument key (or track running reachability/tank), commit to the best local step, and prove no swap can improve the result.",
    whenToUse:
      "Use for interval scheduling, jump reachability, exchange-argument sorting, or regret-greedy deadline scheduling.",
    recognitionClues: [
      "Interval selection/arrows (sort by end coordinate).",
      "Exchange argument comparing `costA - costB`.",
      "Farthest reachable index / gas station tank reset.",
    ],
    problemKeywords: ["greedy", "exchange argument", "interval scheduling", "regret greedy", "activity selection"],
    visualDryRun: "Intervals sorted by end: [1,2], [2,3], [1,3] -> keep [1,2], keep [2,3], skip [1,3]",
    stepByStepAlgorithm: [
      "Identify the exchange key and test small counterexamples before coding.",
      "Sort by end time for non-overlapping intervals; sort by deadline for Course Schedule III.",
      "If greedy fails on a 3-element counterexample, switch to DP.",
    ],
    cppTemplate: `int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end(), [](const auto& a, const auto& b) {
        return a[1] < b[1];
    });
    int kept = 1, prevEnd = intervals[0][1];
    for (int i = 1; i < (int)intervals.size(); i++) {
        if (intervals[i][0] >= prevEnd) {
            kept++;
            prevEnd = intervals[i][1];
        }
    }
    return (int)intervals.size() - kept;
}`,
    timeComplexity: "O(N log N) with sorting; O(N) for linear pass",
    spaceComplexity: "O(1) auxiliary",
    commonMistakes: [
      "Sorting intervals by `start` instead of `end` in activity selection.",
      "Applying greedy without proving the exchange argument (e.g. on 0/1 Knapsack).",
    ],
  },

  "bit-manipulation-xor-basis": {
    topicSlug: "bit-manipulation",
    topicPatternSlug: "bit-manipulation-xor-basis",
    introduction:
      "Bit Manipulation operates directly on binary representations—leveraging XOR self-cancellation (`x ^ x = 0`), bitmasks, submask iteration, and Linear XOR Basis over GF(2).",
    detailedExplanation:
      "Key identities: `x & -x` isolates the lowest set bit; `x & (x - 1)` clears it. A **Linear XOR Basis** of size 30/60 stores independent basis vectors so any subset XOR is spanned in O(log A) time (CF 1101G, 959F).",
    howItWorks:
      "Test bits with `(mask >> b) & 1`, set with `mask | (1 << b)`, and insert into XOR basis by reducing `x` against existing basis pivots from MSB to LSB.",
    whenToUse:
      "Use for single/missing number XOR tricks, bitmask sets, submask enumeration, or subset-XOR basis queries.",
    recognitionClues: [
      "Numbers appear k times except one/two.",
      "Subset XOR span, rank, or zero-XOR-less partition.",
      "Bitwise AND/OR/XOR over ranges or prefixes.",
    ],
    problemKeywords: ["XOR", "bitmask", "XOR basis", "GF(2)", "popcount", "submask"],
    visualDryRun: "XOR Basis insert(5=101, 3=011): basis[2]=101, basis[1]=011 -> rank=2 (4 spanned XORs)",
    stepByStepAlgorithm: [
      "Use `1LL << b` when shifting >= 31 bits.",
      "Wrap `(mask & (1 << b))` in parentheses to avoid operator precedence bugs.",
      "For XOR basis, reduce `x ^= basis[b]` whenever bit `b` is set and `basis[b]` exists.",
    ],
    cppTemplate: `struct XorBasis {
    int basis[31]{};
    int rank = 0;
    bool insert(int x) {
        for (int b = 30; b >= 0; b--) {
            if (!((x >> b) & 1)) continue;
            if (!basis[b]) { basis[b] = x; rank++; return true; }
            x ^= basis[b];
        }
        return false;
    }
};`,
    timeComplexity: "O(1) bitwise ops; O(log A) per XOR basis insert",
    spaceComplexity: "O(log A) for XOR basis",
    commonMistakes: [
      "Operator precedence `mask & 1 << b == 0` instead of `(mask & (1 << b)) == 0`.",
      "Undefined behavior shifting a signed 32-bit `1 << 31`.",
    ],
  },

  "math-combinatorics-matrix-exp": {
    topicSlug: "mathematical-algorithms",
    topicPatternSlug: "math-combinatorics-matrix-exp",
    introduction:
      "Mathematical Algorithms combine binary modular exponentiation, modular inverses, combinatorics (`nCr`), inclusion-exclusion, and Matrix Exponentiation to solve recurrences for `N <= 10^18` in O(K³ log N).",
    detailedExplanation:
      "By Fermat's Little Theorem (for prime `MOD`), `a^(-1) ≡ a^(MOD - 2) (mod MOD)`. Precomputing `fact[i]` and `invFact[i]` answers `C(n, r) mod MOD` in O(1). When a linear recurrence `dp[n] = sum(c_i * dp[n - i])` has `n <= 10^18`, raising the `K × K` companion matrix to power `n` via binary exponentiation computes the exact answer in O(K³ log N).",
    howItWorks:
      "Use `modPow(base, exp, mod)` for powers and inverses; multiply `K × K` matrices modulo `MOD` (or `MOD - 1` in exponent space for CF 1182E).",
    whenToUse:
      "Use for `n <= 10^18` linear recurrences, binomial coefficients `C(n, r) mod P`, inclusion-exclusion, or expected-value linearity.",
    recognitionClues: [
      "N up to 10^18 on a linear recurrence (Matrix Exponentiation).",
      "Count combinations/permutations modulo 10^9 + 7 or 998244353.",
    ],
    problemKeywords: ["matrix exponentiation", "combinatorics", "nCr", "modPow", "modular inverse", "Fermat"],
    visualDryRun: "modPow(2, 10, 1e9+7): 10=1010_2 -> multiply result by 2^2 and 2^8 -> 1024",
    stepByStepAlgorithm: [
      "Always take `(a % MOD + MOD) % MOD` before multiplying; cast to `long long`.",
      "Precompute `fact[0..N]` and `invFact[N] = modPow(fact[N], MOD - 2)` then walk down `invFact[i-1] = invFact[i] * i % MOD`.",
      "Use Matrix Exponentiation when `n > 10^7` and transition matrix size `K <= 100`.",
    ],
    cppTemplate: `long long modPow(long long base, long long exp, long long mod) {
    long long res = 1;
    base %= mod;
    while (exp > 0) {
        if (exp & 1) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}`,
    timeComplexity: "O(log exp) modPow; O(K³ log N) Matrix Exp; O(N) nCr precomp",
    spaceComplexity: "O(N) factorials; O(K²) matrix",
    commonMistakes: [
      "Multiplying two `10^9` numbers in 32-bit `int` before `% MOD`.",
      "Using `MOD` instead of `MOD - 1` when reducing exponents by Fermat's Little Theorem (CF 1182E).",
    ],
  },

  "number-theory-sieves-gcd-crt": {
    topicSlug: "number-theory",
    topicPatternSlug: "number-theory-sieves-gcd-crt",
    introduction:
      "Number Theory focuses on integer divisibility, primes, Sieve of Eratosthenes & Smallest Prime Factor (SPF), Euclidean GCD/LCM, Euler's Totient `φ(n)`, and Chinese Remainder Theorem.",
    detailedExplanation:
      "A precomputed SPF sieve (`spf[x]`) factors any `x <= 10^7` in O(log x) time. Bézout's identity states `ax + by = c` has integer solutions iff `gcd(a, b) | c`. Euler's Totient `φ(n)` counts integers `1..n` coprime to `n`, directly solving `gcd(a + x, m) = gcd(a, m)` (CF 1295D).",
    howItWorks:
      "Run Sieve up to `MAXA` storing `spf[x]`; factorize by dividing `x /= spf[x]`. Use `std::gcd` / Extended Euclid for coprime/modular inverses.",
    whenToUse:
      "Use for prime counting, fast factorization of many array elements, GCD/LCM properties, or coprime counting.",
    recognitionClues: [
      "Factorize up to 10^5 numbers <= 10^7 (SPF sieve).",
      "GCD/LCM relationships across array pairs or subsequences.",
      "Coprime counting or Bézout's identity.",
    ],
    problemKeywords: ["sieve", "SPF", "GCD", "LCM", "Euler totient", "Bézout", "CRT"],
    visualDryRun: "SPF[12]=2 -> 12/2=6, SPF[6]=2 -> 6/2=3, SPF[3]=3 -> primes={2^2, 3^1}",
    stepByStepAlgorithm: [
      "Start inner sieve loop at `i * i` (use `long long` for `i * i`).",
      "For multiple queries, precompute `spf[x]` once instead of O(sqrt(x)) per number.",
      "Use `a / gcd(a, b) * b` to avoid intermediate overflow in LCM.",
    ],
    cppTemplate: `vector<int> buildSpf(int maxN) {
    vector<int> spf(maxN + 1);
    iota(spf.begin(), spf.end(), 0);
    for (long long i = 2; i * i <= maxN; i++) {
        if (spf[i] == i) {
            for (long long j = i * i; j <= maxN; j += i) {
                if (spf[j] == j) spf[j] = (int)i;
            }
        }
    }
    return spf;
}`,
    timeComplexity: "O(N log log N) sieve; O(log x) factorization with SPF",
    spaceComplexity: "O(N)",
    commonMistakes: [
      "Overflowing `int` in `i * i` inside the sieve loop.",
      "Multiplying array elements together before factorizing (overflows `long long`).",
    ],
  },

  "string-matching-kmp-z-aho-suffix": {
    topicSlug: "string-matching-algorithms",
    topicPatternSlug: "string-matching-kmp-z-aho-suffix",
    introduction:
      "Linear-time String Matching avoids O(N × M) backtracking using KMP prefix functions (`lps`), Z-arrays, Rolling Hash (Rabin-Karp), Aho-Corasick multi-pattern automata, and Suffix Arrays.",
    detailedExplanation:
      "KMP's `lps[i]` records the longest proper prefix of `s[0..i]` that is also a suffix. The Z-array `Z[i]` records the LCP of `s` and `s[i..]` in O(N). Combined with Digit/String DP, KMP acts as a DFA avoiding forbidden substrings; Aho-Corasick extends KMP failure links across a Trie of patterns.",
    howItWorks:
      "Maintain `[l, r]` Z-box (or KMP fallback pointer `j = lps[j - 1]`) so the right boundary advances monotonically in O(N) total time.",
    whenToUse:
      "Use for O(N + M) pattern search, border/period detection, Z-box LCP sums, multi-pattern stream matching, or echo/duplicate substring hashing.",
    recognitionClues: [
      "Longest prefix that is also a suffix (border) or string period.",
      "Sum of LCPs of suffixes with the full string (Z-algorithm).",
      "Match multiple patterns simultaneously in a stream (Aho-Corasick).",
    ],
    problemKeywords: ["KMP", "Z-algorithm", "Rabin-Karp", "Aho-Corasick", "LPS", "suffix array"],
    visualDryRun: "Z(\"abacaba\"): Z=[0,0,1,0,3,0,1] -> Z[4]=3 matches \"aba\" prefix!",
    stepByStepAlgorithm: [
      "Use `s = pattern + '#' + text` (with a unique `'#'` separator) for clean KMP/Z matching.",
      "Always use 64-bit double hashing `(h1, h2)` when relying on Rabin-Karp.",
      "For border frequency counting (CF 432D), propagate `cnt[lps[i-1]] += cnt[i]` backwards.",
    ],
    cppTemplate: `vector<int> zFunction(const string& s) {
    int n = (int)s.size();
    vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; i++) {
        if (i <= r) z[i] = min(r - i + 1, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }
    }
    return z;
}`,
    timeComplexity: "O(N + M) for KMP and Z-algorithm",
    spaceComplexity: "O(N + M)",
    commonMistakes: [
      "Omitting `'#'` separator when concatenating `pattern + text`.",
      "Single 32-bit rolling hash colliding under birthday paradox.",
    ],
  },

  "geometry-convex-hull-sweep": {
    topicSlug: "computational-geometry",
    topicPatternSlug: "geometry-convex-hull-sweep",
    introduction:
      "Computational Geometry solves 2D/3D spatial problems using integer vector cross products (avoiding floating-point precision loss), orientation tests, Andrew's Monotone Chain Convex Hull, and Sweep-Line event processing.",
    detailedExplanation:
      "Given vectors `AB` and `AC`, the 2D cross product `(B.x - A.x)*(C.y - A.y) - (B.y - A.y)*(C.x - A.x)` is positive for counter-clockwise (left turn), negative for clockwise (right turn), and 0 for collinear—using exact `long long` integer arithmetic! Andrew's Monotone Chain sorts points by `(x, y)` and builds lower and upper hulls in O(N log N).",
    howItWorks:
      "Sort points lexicographically; pop hull points whenever `cross(hull[k-2], hull[k-1], p) < 0` (or `<= 0` to drop collinear interior points).",
    whenToUse:
      "Use for Convex Hull, collinearity/polygon containment, rectangle union/skyline sweep-lines, or polar-angle windows.",
    recognitionClues: [
      "Enclose points with minimum perimeter fence (Convex Hull).",
      "Sweep-line over x-intervals for skyline or union area.",
      "Orientation / point-in-convex-polygon test.",
    ],
    problemKeywords: ["convex hull", "cross product", "sweep line", "orientation", "monotone chain"],
    visualDryRun: "Lower hull: (0,0)->(2,0)->(3,2) CCW (+); if (2,1) turns CW (-), pop and keep outer hull",
    stepByStepAlgorithm: [
      "Keep all orientation/area calculations in `long long` (or `__int128` for 10^9 coords) instead of `double`.",
      "In Monotone Chain, handle duplicate points and collinear-only inputs cleanly.",
      "For Sweep-Line (LC 218, 850), process all events at the same x-coordinate together before emitting output.",
    ],
    cppTemplate: `struct Pt { long long x, y; };
long long cross(const Pt& a, const Pt& b, const Pt& c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}
vector<Pt> convexHull(vector<Pt> pts) {
    sort(pts.begin(), pts.end(), [](const Pt& a, const Pt& b) {
        return a.x < b.x || (a.x == b.x && a.y < b.y);
    });
    vector<Pt> h;
    for (const auto& p : pts) {
        while (h.size() >= 2 && cross(h[h.size()-2], h.back(), p) < 0) h.pop_back();
        h.push_back(p);
    }
    for (int i = (int)pts.size() - 2, t = (int)h.size() + 1; i >= 0; i--) {
        while ((int)h.size() >= t && cross(h[h.size()-2], h.back(), pts[i]) < 0) h.pop_back();
        h.push_back(pts[i]);
    }
    if (h.size() > 1) h.pop_back();
    return h;
}`,
    timeComplexity: "O(N log N) for Convex Hull and Sweep Line",
    spaceComplexity: "O(N)",
    commonMistakes: [
      "Using `double` cross products when `long long` is exact.",
      "Multiplying 10^9 coordinates in 32-bit `int` during `cross()`.",
    ],
  },

  "advanced-range-mo-sparse-persistent": {
    topicSlug: "advanced-range-query-algorithms",
    topicPatternSlug: "advanced-range-mo-sparse-persistent",
    introduction:
      "Advanced Range Queries handle static idempotent O(1) RMQ (Sparse Table), offline frequency/XOR queries in O((N + Q)√N) (Mo's Algorithm), Small-to-Large tree merging (DSU on Tree), and historical/kth-order queries (Persistent Segment Tree / Wavelet Tree).",
    detailedExplanation:
      "Mo's Algorithm sorts offline `[L, R]` queries by `(L / B, R)` with block size `B ≈ sqrt(N)` (using odd-even Hilbert/snake ordering on `R` to halve pointer movement). DSU on Tree (Sack) keeps the heavy child's frequency map and merges light children in O(N log N) total. Persistent Segment Trees share unchanged O(log N) nodes per version for kth-smallest or majority queries.",
    howItWorks:
      "Choose the right tool: Sparse Table for static min/max/GCD; Mo's for offline range frequency/XOR; Persistent SegTree for online kth-order/majority; DSU on Tree for subtree frequency.",
    whenToUse:
      "Use when basic Fenwick/SegTree cannot maintain non-associative range frequencies, offline O(1) RMQ is needed, or subtree frequency maps exceed O(N²).",
    recognitionClues: [
      "Offline `[L, R]` queries on non-associative frequency functions (Mo's).",
      "Static range min/max/GCD in O(1) per query (Sparse Table).",
      "Subtree dominating color / distinct count queries (DSU on Tree).",
      "Online range majority / kth-smallest (Persistent SegTree / Wavelet Tree).",
    ],
    problemKeywords: ["Mo's algorithm", "Sparse Table", "Persistent Segment Tree", "DSU on Tree", "Wavelet Tree"],
    visualDryRun: "Mo's [L,R] moves L and R smoothly by sorting blocks L/sqrt(N): add/remove updates freq[x]^2 * x in O(1)",
    stepByStepAlgorithm: [
      "In Mo's, always expand (`L--`, `R++`) BEFORE shrinking (`L++`, `R--`) so `L <= R + 1` never goes negative.",
      "Use odd/even block reversal (`(L/B & 1) ? r1 > r2 : r1 < r2`) to cut Mo's runtime in half.",
      "In DSU on Tree, clear light-child data when `keep == false`.",
    ],
    cppTemplate: `struct MoQuery { int l, r, idx; };
void runMo(int n, vector<MoQuery>& qs, auto add, auto remove, vector<long long>& ans, auto getAns) {
    int B = max(1, (int)sqrt(n));
    sort(qs.begin(), qs.end(), [B](const MoQuery& a, const MoQuery& b) {
        int ba = a.l / B, bb = b.l / B;
        if (ba != bb) return ba < bb;
        return (ba & 1) ? (a.r > b.r) : (a.r < b.r);
    });
    int curL = 0, curR = -1;
    for (const auto& q : qs) {
        while (curL > q.l) add(--curL);
        while (curR < q.r) add(++curR);
        while (curL < q.l) remove(curL++);
        while (curR > q.r) remove(curR--);
        ans[q.idx] = getAns();
    }
}`,
    timeComplexity: "O(N log N) build + O(1) RMQ (Sparse Table); O((N + Q)√N) Mo's; O(N log N) DSU on Tree",
    spaceComplexity: "O(N log N) Sparse Table / Persistent SegTree; O(N) Mo's",
    commonMistakes: [
      "Shrinking `[curL, curR]` before expanding in Mo's causes temporary `curL > curR` invalid states.",
      "Using `int` instead of `long long` in Mo's frequency-squared sums (CF 86D).",
    ],
  },
};

export const ALGO_ADVANCED_GUIDES: Record<string, ExtendedPatternGuide> = {
  "hashing-collision-composite-keys": {
    mentalModel: "A hash table is an array of buckets indexed by a scrambled integer fingerprint; good hashing spreads keys evenly so each bucket holds ~1 item.",
    whenNotToUse: ["When you need sorted range queries (`lower_bound`, predecessor) — use `std::set`/`map` or BST."],
    variations: [
      { name: "Randomized Anti-Hack Hashing", summary: "`splitmix64` + `steady_clock` salt defeats adversarial Codeforces collisions." },
      { name: "Composite Key Normalization", summary: "Reduce `(dy, dx)` by GCD and canonicalize signs before packing into `uint64_t`." },
      { name: "Rolling Hash (Rabin-Karp)", summary: "Double-mod polynomial prefix hashes for O(1) substring equality." },
    ],
    requiredStl: ["`unordered_map<K, V, CustomHash>`", "`unordered_set<K, CustomHash>`", "`mp.reserve(n)`"],
    correctnessReasoning: "With a 64-bit randomized hash, expected bucket chain length is O(load factor) = O(1), and double hashing keeps collision probability < 10^-18.",
    edgeCases: ["Rehashing mid-loop if `reserve()` is omitted.", "Negative `dy/dx` sign normalization in slope keys."],
    interviewApplications: ["O(1) random set (LC 380)", "Subarray sum/XOR complements (LC 560, CF 1398C)", "Duplicate subtree IDs (LC 652)"],
    advancedVariations: ["26-bit parity mask hashing (CF 1800F)", "Open addressing linear probing"],
    patternCombinations: ["Prefix Sum + HashMap", "Binary Search + Rolling Hash (LC 1044)"],
    practiceRoadmap: ["1. Medium: LC 49, 128, 560, 525, 380, CF 1398C.", "2. Hard: LC 149, 1044, 2306, CF 1800F."],
  },
  "bst-ordered-operations-validation": {
    mentalModel: "Every node splits the key space: everything in its left subtree is strictly smaller, and everything in its right subtree is strictly larger.",
    whenNotToUse: ["When keys are unsorted static data or only O(1) exact lookup is needed — use a Hash Table."],
    variations: [
      { name: "Bound-Validated BST", summary: "Pass `(low, high)` ancestor bounds top-down (LC 98)." },
      { name: "Iterative Inorder / Kth Smallest", summary: "Explicit stack yields sorted order lazily in O(H + k) (LC 173, 230)." },
      { name: "Bottom-Up Subtree BST DP", summary: "Return `(isBST, min, max, sum)` from children (LC 1373)." },
    ],
    requiredStl: ["`TreeNode*` with `LLONG_MIN`/`LLONG_MAX` bounds", "`std::set` / `std::map` (Red-Black Tree)"],
    correctnessReasoning: "BST invariant guarantees inorder traversal visits keys in strictly increasing order and search/insert/delete touch at most 1 node per level.",
    edgeCases: ["Node values equal to `INT_MIN` or `INT_MAX`.", "Adjacent swapped nodes in Recover BST produce 1 inversion instead of 2."],
    interviewApplications: ["Validate/Recover/Delete BST (LC 98, 99, 450)", "BST Iterator & Kth Smallest (LC 173, 230)"],
    advancedVariations: ["Combinatorial BST interleaving (LC 1569)", "Ordered tree-value DSU merging (CF 915F)"],
    patternCombinations: ["BST + Post-order DP (LC 1373)", "BST + Combinatorics (LC 1569)"],
    practiceRoadmap: ["1. Medium: LC 98, 230, 450, 235, 99, 173, 1008, 1382.", "2. Hard: LC 1373, 1569, CF 1005E1, 1156D, 915F."],
  },
  "heaps-priority-queues-k-way": {
    mentalModel: "A heap is a tournament bracket keeping the winner at the root in O(log N) per update.",
    whenNotToUse: ["When you need to search/delete arbitrary middle elements — use a balanced BST (`std::set`) or indexed heap."],
    variations: [
      { name: "Size-K Min-Heap", summary: "Keep Top-K largest elements in O(N log K) (LC 215, 347)." },
      { name: "Two-Heap Running Median", summary: "Max-heap lower half + min-heap upper half (LC 295)." },
      { name: "Regret Greedy Heap", summary: "Take greedily and pop worst past choice when budget is exceeded (LC 630, 1642, CF 1526C2)." },
    ],
    requiredStl: ["`priority_queue<int>` (max)", "`priority_queue<int, vector<int>, greater<int>>` (min)"],
    correctnessReasoning: "Heap property `parent <= children` (min-heap) guarantees root is always the global minimum across all remaining elements.",
    edgeCases: ["C++ `priority_queue` comparator is inverted relative to `std::sort`.", "Empty heap `.top()` access."],
    interviewApplications: ["Median stream (LC 295)", "Merge K lists & K pairs (LC 23, 373)", "IPO & Task Scheduler (LC 502, 621)"],
    advancedVariations: ["Slope-trick convex DP with heaps (CF 865D, 713C)", "3D perimeter Dijkstra heap (LC 407)"],
    patternCombinations: ["Sorting + Min-Heap (LC 1383, 502)", "Heap + Regret Greedy (CF 1526C2)"],
    practiceRoadmap: ["1. Medium: LC 215, 347, 373, 621, 1642, CF 1526C2, 1106D.", "2. Hard: LC 295, 23, 502, 407, 1383, CF 1428E, 865D, 713C."],
  },
  "tries-prefix-bitwise": {
    mentalModel: "A Trie factors shared prefixes into a single tree path so N words sharing a prefix only store it once.",
    whenNotToUse: ["When exact whole-word lookup is all you need — a Hash Table has lower constant factor."],
    variations: [
      { name: "26-Letter Prefix Trie", summary: "Standard insert/search/startsWith and wildcard DFS (LC 208, 211, 212)." },
      { name: "Bitwise MSB-to-LSB Trie", summary: "Greedily choose opposite bit `b ^ 1` for max XOR or count `>= k` (LC 421, 1707, CF 706D, 665E)." },
    ],
    requiredStl: ["Flat `vector<Node>` Trie", "`cnt` / `endCnt` counters for deletion"],
    correctnessReasoning: "Maximizing higher-order bits (`2^30` > `sum_{0..29} 2^b`) guarantees greedy MSB-to-LSB selection is globally optimal for XOR.",
    edgeCases: ["Calling `maxXor` on an empty Trie.", "Forgetting `cnt > 0` after deletions (CF 706D)."],
    interviewApplications: ["Autocomplete & Word Search II (LC 208, 212, 1268)", "Max XOR queries (LC 421, 1707)"],
    advancedVariations: ["XORed MEX on Bitwise Trie (CF 842D)", "Count pairs with XOR >= k (CF 665E)"],
    patternCombinations: ["Trie + Backtracking (LC 212)", "Offline Sorting + Bitwise Trie (LC 1707)"],
    practiceRoadmap: ["1. Medium: LC 208, 211, 421, 1268, 648, 677.", "2. Hard: LC 212, 1707, 745, 336, CF 706D, 282E, 842D, 923C, 665E."],
  },
  "dsu-connectivity-mst": {
    mentalModel: "Each set is a rooted tree; `find` flattens paths to the root, and `unite` attaches the smaller tree under the larger one.",
    whenNotToUse: ["For directed reachability or directed cycles — use DFS / Kahn's Topological Sort."],
    variations: [
      { name: "Standard Connectivity & Cycle Detection", summary: "Count components and detect redundant edges (LC 547, 684, 1319)." },
      { name: "Kruskal's MST & Offline Queries", summary: "Sort edges/queries by weight and unite incrementally (LC 1584, 1697, 1489)." },
    ],
    requiredStl: ["`vector<int> p, sz`", "`iota` initialization"],
    correctnessReasoning: "Path compression + union by size bounds amortized cost per op to O(α(N)) <= 5 for all practical N.",
    edgeCases: ["Reading `p[x]` instead of `find(x)`.", "Checking `edges >= n - 1` before returning `components - 1` (LC 1319)."],
    interviewApplications: ["Accounts Merge & Provinces (LC 721, 547)", "Kruskal MST & Edge-Limited Paths (LC 1584, 1697)"],
    advancedVariations: ["Equal-weight Kruskal batching + bridges (CF 1108F, 160D)", "Clique verification (CF 771A)"],
    patternCombinations: ["Offline Sort + DSU (LC 1697)", "Kruskal + Tarjan Bridges (CF 160D)"],
    practiceRoadmap: ["1. Medium: LC 547, 684, 721, 1319, 1584, 959, 1202, CF 771A, 1139C.", "2. Hard: LC 1579, 1697, 1489, CF 25D, 1108F, 160D."],
  },
  "segtree-fenwick-lazy-queries": {
    mentalModel: "Decompose any range `[L, R]` into O(log N) pre-aggregated power-of-2 segments so updates and queries only touch one path per endpoint.",
    whenNotToUse: ["On static arrays with no updates — Prefix Sums (sum) or Sparse Table (min/max/GCD) are faster and simpler."],
    variations: [
      { name: "Fenwick Tree (BIT)", summary: "Compact O(log N) prefix sums & coordinate-compressed inversion counting (LC 307, 315, 327, 493)." },
      { name: "Monoid & Lazy Segment Tree", summary: "Custom node merges (CF 380C, LC 2213) and lazy range updates (LC 699, CF 52C)." },
    ],
    requiredStl: ["`vector<long long> bit(n + 1)`", "`vector<Node> tree(4 * n)`", "Coordinate compression `sort + unique + lower_bound`"],
    correctnessReasoning: "Any interval `[L, R]` splits into at most `2 * log2(N)` canonical segment tree nodes, and lazy tags defer subtree updates until needed.",
    edgeCases: ["0-indexing a Fenwick Tree causes an infinite loop at `idx = 0`.", "Missing `push()` in lazy queries."],
    interviewApplications: ["Count Smaller After Self & Range Sum (LC 315, 327, 307)", "My Calendar III & Falling Squares (LC 732, 699)"],
    advancedVariations: ["Dynamic SegTree for 10^9 coordinates (LC 715, 732)", "Circular RMQ (CF 52C)"],
    patternCombinations: ["Coordinate Compression + BIT (LC 315, 493)", "SegTree + Monoid Merge (CF 380C)"],
    practiceRoadmap: ["1. Medium: LC 307, CF 339D.", "2. Hard: LC 315, 327, 493, 699, 715, 732, 2407, 2213, 1649, CF 380C, 474F, 52C, 61E."],
  },
  "binary-search-parametric-rotated": {
    mentalModel: "Whenever `f(x)` flips from `false` to `true` at a single threshold, testing the midpoint `mid` eliminates half of the remaining candidates.",
    whenNotToUse: ["When the predicate is not monotonic (e.g. unimodal ternary search or arbitrary array)."],
    variations: [
      { name: "Rotated & Peak Array Search", summary: "Identify the sorted half or rising slope (LC 33, 153, 162)." },
      { name: "Parametric Binary Search on Answer", summary: "Bisect answer space with a greedy `check(mid)` (LC 875, 1011, 410, CF 1201C, 1486D)." },
      { name: "Kth-Smallest Counting Search", summary: "Count elements `<= mid` in sorted matrix / pair distances (LC 719, 668)." },
    ],
    requiredStl: ["`low + (high - low) / 2`", "`std::lower_bound` / `std::upper_bound`"],
    correctnessReasoning: "Monotonicity guarantees that if `check(mid)` is true, no value `> mid` can be the minimum feasible answer (and vice versa).",
    edgeCases: ["Signed overflow in `(low + high) / 2`.", "Infinite loop with `low = mid` when `high == low + 1`."],
    interviewApplications: ["Rotated search & Median of Two Arrays (LC 33, 4)", "Koko Bananas & Split Array (LC 875, 410)"],
    advancedVariations: ["+1/-1 prefix-min median check (CF 1486D)", "Odd-even subsequence parametric check (CF 1370D)"],
    patternCombinations: ["Binary Search + Two Pointers (LC 719)", "Binary Search + Greedy Check (CF 1118D2)"],
    practiceRoadmap: ["1. Medium: LC 33, 153, 162, 240, 875, 1011, CF 1201C, 1118D2, 778A.", "2. Hard: LC 4, 410, 719, 668, CF 1370D, 1486D."],
  },
  "sorting-custom-comparators-inversions": {
    mentalModel: "Ordering elements by the exact algebraic quantity that governs their interaction turns O(N²) pairwise checks into O(N log N) scans.",
    whenNotToUse: ["When original index order must be preserved and cannot be restored via `(val, idx)` pairs."],
    variations: [
      { name: "Merge Sort & Inversion Counting", summary: "Count cross-half inversions during merge (LC 912, CF 1676H2)." },
      { name: "Custom Comparator & Rearrangement", summary: "Sort by `(a+b) > (b+a)` or contribution weight (LC 179, 406, CF 1165E)." },
      { name: "Bucket / Pigeonhole Sort", summary: "O(N) buckets for Maximum Gap & Contains Duplicate III (LC 164, 220)." },
    ],
    requiredStl: ["`std::sort` with strict weak `<` comparator", "`std::nth_element` for O(N) Quickselect"],
    correctnessReasoning: "Sorting aligns elements monotonically so greedy scans, two pointers, or bucket bounds hold.",
    edgeCases: ["Using `<=` in `std::sort` comparator causes undefined behavior.", "Inversion counts exceeding 32-bit `int`."],
    interviewApplications: ["Merge Intervals & Largest Number (LC 56, 179)", "Maximum Gap & Wiggle Sort II (LC 164, 324)"],
    advancedVariations: ["Rearrangement inequality weighting (CF 1165E)", "Modulo-m prefix after sorting (CF 1253C)"],
    patternCombinations: ["Sorting + Two Pointers (CF 1324D)", "Sorting + Fenwick Inversions (CF 1676H2)"],
    practiceRoadmap: ["1. Medium: LC 912, 75, 56, 179, 148, 164, 324, 406, CF 1676H2, 1253C, 1399D, 1165E, 1324D.", "2. Hard: LC 220, 1354."],
  },
  "recursion-divide-and-conquer": {
    mentalModel: "Solve a problem of size N by trusting the function to solve size N/2 (or smaller sub-expressions) and combining the returned answers.",
    whenNotToUse: ["When subproblems overlap heavily without memoization — convert to DP."],
    variations: [
      { name: "Halving Divide & Conquer", summary: "Binary exponentiation & canonical string halving (LC 50, CF 559B, 1385D)." },
      { name: "Recursive Descent Parsing", summary: "Evaluate nested calculators, formulas, and encoded strings (LC 224, 394, 726)." },
    ],
    requiredStl: ["`const string&` / index bounds `[l, r)`", "`unordered_map` memoization for overlapping splits (LC 241, 894)"],
    correctnessReasoning: "Structural induction: if base cases hold and every recursive call strictly shrinks the problem size, termination and correctness follow.",
    edgeCases: ["`INT_MIN` negation overflow in `Pow(x, n)`.", "Deep recursion stack overflow."],
    interviewApplications: ["Pow(x,n), Basic Calculator, Number of Atoms (LC 50, 224, 726)", "Different Ways to Add Parentheses (LC 241)"],
    advancedVariations: ["Interactive D&C second-max search (CF 1486C2)", "Minimum-plank fence painting D&C (CF 448C)"],
    patternCombinations: ["Recursion + Memoization (LC 241, 894)", "D&C + Canonical Hashing (CF 559B)"],
    practiceRoadmap: ["1. Medium: LC 50, 241, 395, 394, 779, 894, 1545, 427, CF 1385D, 768B, 559B.", "2. Hard: LC 224, 726, CF 1486C2, 448C."],
  },
  "backtracking-constraint-pruning": {
    mentalModel: "Walk a tree of partial assignments: the instant a partial assignment violates a constraint or duplicates a sibling, prune the entire subtree.",
    whenNotToUse: ["When N > 20 without strong pruning and only an optimal count/value is needed — use DP."],
    variations: [
      { name: "Combinatorial Generation", summary: "Subsets, permutations, combination sum with sibling duplicate skipping (LC 78, 46, 39, 40)." },
      { name: "Constraint Satisfaction & Pruning", summary: "N-Queens, Sudoku, K-equal-sum buckets (LC 51, 37, 698)." },
    ],
    requiredStl: ["Bitmasks for row/col/box conflicts", "`sort` for duplicate & descending pruning"],
    correctnessReasoning: "Exhaustive search with sound pruning never discards a valid completion, guaranteeing completeness and correctness.",
    edgeCases: ["Forgetting to restore state on return.", "Symmetric empty-bucket re-exploration in LC 698."],
    interviewApplications: ["Subsets, Permutations, Word Search (LC 78, 46, 79)", "N-Queens & Sudoku Solver (LC 51, 37)"],
    advancedVariations: ["3-way Meet-in-the-Middle backtracking (CF 525E)", "Minimum-removal parentheses pruning (LC 301)"],
    patternCombinations: ["Backtracking + Bitmasks (LC 37, 51)", "Backtracking + Meet-in-the-Middle (CF 525E)"],
    practiceRoadmap: ["1. Medium: LC 78, 46, 39, 40, 131, 79, 698, CF 1515D, 1395C, 1364C.", "2. Hard: LC 51, 37, 301, CF 525E, 1154E."],
  },
  "greedy-exchange-scheduling": {
    mentalModel: "Commit to the choice that leaves the largest feasible future state—and prove by swapping two adjacent choices that no other order beats it.",
    whenNotToUse: ["When local choices fail on a 3-element counterexample (use DP)."],
    variations: [
      { name: "Interval & Reachability Greedy", summary: "End-time sorting & farthest-jump layers (LC 55, 45, 435, 452)." },
      { name: "Exchange Argument & Regret", summary: "Two-city cost difference (LC 1029) & heap-regret scheduling (LC 630)." },
    ],
    requiredStl: ["`std::sort`", "`priority_queue` for regret greedy (LC 630)"],
    correctnessReasoning: "Exchange argument: any optimal solution differing from the greedy choice can be transformed into the greedy choice without worsening cost.",
    edgeCases: ["Sorting by start instead of end in interval scheduling.", "Negative circular wrap in Gas Station (LC 134)."],
    interviewApplications: ["Jump Game I/II, Gas Station, Candy (LC 55, 45, 134, 135)", "Course Schedule III & Patching Array (LC 630, 330)"],
    advancedVariations: ["Constructive prime-edge graph (CF 1178D)", "Degree-3 MEX capping (CF 1325C)"],
    patternCombinations: ["Greedy + Max-Heap (LC 630)", "Greedy + Two-Pass (LC 135)"],
    practiceRoadmap: ["1. Medium: LC 55, 45, 134, 435, 452, 763, 1029, CF 1348B, 1363C, 1409D, 1178D, 1325C.", "2. Hard: LC 135, 630, 330."],
  },
  "bit-manipulation-xor-basis": {
    mentalModel: "Treat integers as 30/60-dimensional vectors over GF(2) where XOR is vector addition without carries.",
    whenNotToUse: ["When arithmetic carries matter and bits interact across positions."],
    variations: [
      { name: "Bitwise Invariants & Masks", summary: "XOR cancellation, lowest-set-bit `x & -x`, 26-bit masks (LC 137, 260, 318)." },
      { name: "Linear XOR Basis (GF(2))", summary: "Gaussian elimination over bits for subset XOR span (CF 1101G, 959F, 895C)." },
    ],
    requiredStl: ["`__builtin_popcount`", "`XorBasis` array of size 31/62"],
    correctnessReasoning: "Every subset XOR is a unique linear combination of the basis vectors; rank `r` yields `2^r` distinct spanned values, each `2^(n - r)` times.",
    edgeCases: ["Operator precedence of `&` vs `==`.", "Signed shift `1 << 31` UB."],
    interviewApplications: ["Single Number II/III (LC 137, 260)", "Puzzle Submasks & XOR Queries (LC 1178, 1310)"],
    advancedVariations: ["Offline XOR Basis (CF 959F)", "19-prime parity bitmask / basis (CF 895C)"],
    patternCombinations: ["Prefix XOR + Linear Basis (CF 1101G)", "Submask Enumeration + Bitmask (LC 1178)"],
    practiceRoadmap: ["1. Medium: LC 137, 260, 201, 318, 1310, 1442, 1239, 2429, CF 1362C.", "2. Hard: LC 1178, 1611, CF 1101G, 959F, 895C, 1491D."],
  },
  "math-combinatorics-matrix-exp": {
    mentalModel: "Replace O(N) repeated steps with O(log N) binary squaring over integers or transition matrices.",
    whenNotToUse: ["When `N <= 10^6` and a simple O(N) DP loop is already fast enough."],
    variations: [
      { name: "Modular Arithmetic & Combinatorics", summary: "`modPow`, `invFact`, Stars & Bars (LC 1735, CF 1359E)." },
      { name: "Matrix Exponentiation", summary: "Raise `K × K` transition matrix to power `N` in O(K³ log N) (LC 1220, CF 1117D, 1182E)." },
    ],
    requiredStl: ["`modPow`", "`fact[]` / `invFact[]`", "`Matrix` struct"],
    correctnessReasoning: "Matrix multiplication is associative, so binary exponentiation computes `M^N` in `O(log N)` matrix products.",
    edgeCases: ["32-bit overflow before `% MOD`.", "Fermat exponent reduction uses `MOD - 1`, not `MOD` (CF 1182E)."],
    interviewApplications: ["Permutation Sequence & Super Pow (LC 60, 372)", "Ways to Make Product & Pickup/Delivery (LC 1735, 1359)"],
    advancedVariations: ["Exponent-space Matrix Exp (CF 1182E)", "Stirling numbers (LC 1866)"],
    patternCombinations: ["Prime Factorization + Stars & Bars (LC 1735)", "Matrix Exp + Fermat's Little Theorem (CF 1182E)"],
    practiceRoadmap: ["1. Medium: LC 62, 372, CF 131C.", "2. Hard: LC 60, 149, 224, 891, 1359, 1220, 1866, 1735, CF 1117D, 1182E, 1359E, 1260D."],
  },
  "number-theory-sieves-gcd-crt": {
    mentalModel: "Every integer decomposes uniquely into prime powers; sieves precompute prime structure once so queries reduce to exponent arithmetic.",
    whenNotToUse: ["When numbers are up to `10^18` (use `O(sqrt(N))` trial division or Pollard's Rho instead of an O(N) sieve)."],
    variations: [
      { name: "Sieve & Smallest Prime Factor (SPF)", summary: "Factorize numbers up to `10^7` in O(log x) (LC 952, CF 1366D)." },
      { name: "GCD, Bézout & Euler's Totient", summary: "Coprime counting & divisor-LCM identities (LC 1250, CF 1295D, 1349A)." },
    ],
    requiredStl: ["`vector<int> spf`", "`std::gcd` / `std::lcm`"],
    correctnessReasoning: "Every composite `x` has a prime factor `<= sqrt(x)`, so sieving up to `sqrt(N)` marks all composites.",
    edgeCases: ["`i * i` overflow in sieve.", "Handling `n = 1` (neither prime nor composite)."],
    interviewApplications: ["Count Primes & Good Array (LC 204, 1250)", "Factor Graph Connectivity (LC 952, 1627)"],
    advancedVariations: ["Euler's Totient `phi(m / g)` (CF 1295D)", "2nd-min prime exponent for pairwise LCM GCD (CF 1349A)"],
    patternCombinations: ["SPF Sieve + DSU (LC 952)", "Harmonic Sieve + DSU (LC 1627)"],
    practiceRoadmap: ["1. Medium: LC 204, 1492, 2507, 2521, 2607, CF 1165D, 1349A, 1444A.", "2. Hard: LC 1250, 952, 1819, 2183, 1627, CF 1366D, 1295D."],
  },
  "string-matching-kmp-z-aho-suffix": {
    mentalModel: "Never re-compare characters you already know match: KMP jumps via border lengths (`lps`), and Z-algorithm reuses `[l, r]` prefix boxes.",
    whenNotToUse: ["When character order doesn't matter (anagrams/multisets) — use Sliding Window frequency maps."],
    variations: [
      { name: "KMP Prefix Function (`lps`)", summary: "Exact match, borders, periods, and KMP-automaton DP (LC 214, 1392, 1397, CF 126B, 471D)." },
      { name: "Z-Algorithm & Rolling Hash", summary: "O(N) suffix-prefix LCPs (LC 2223, 3031, CF 432D, 149E) and echo hashing (LC 1316)." },
    ],
    requiredStl: ["`lps` / `z` vector", "Double-mod Rolling Hash"],
    correctnessReasoning: "In Z-algorithm, `r` only moves rightward across `[0..N-1]`, bounding total character comparisons to `2N`.",
    edgeCases: ["Missing `'#'` separator in `pattern + '#' + text`.", "Single-hash collisions."],
    interviewApplications: ["Shortest Palindrome & Happy Prefix (LC 214, 1392)", "Stream Aho-Corasick & Z-scores (LC 1032, 2223)"],
    advancedVariations: ["Forward + Reverse Z-algorithm (CF 149E)", "Difference-array KMP (CF 471D)"],
    patternCombinations: ["Digit DP + KMP Automaton (LC 1397)", "Binary Search + Rolling Hash (LC 1044)"],
    practiceRoadmap: ["1. Medium: LC 686, CF 126B.", "2. Hard: LC 214, 1392, 1316, 1044, 1397, 1032, 2223, 3031, 3036, CF 432D, 471D, 1200E, 149E."],
  },
  "geometry-convex-hull-sweep": {
    mentalModel: "Represent lines and turns with exact integer cross products `(x1*y2 - y1*x2)` and sweep a vertical line across sorted x-events.",
    whenNotToUse: ["Avoid floating-point `double` slopes/angles whenever exact integer cross products work."],
    variations: [
      { name: "Andrew's Monotone Chain Convex Hull", summary: "Lower + upper hull in O(N log N) (LC 587, CF 166B)." },
      { name: "Sweep-Line Events", summary: "Track active y-intervals/heights at sorted x-events (LC 218, 850)." },
    ],
    requiredStl: ["`long long` cross product", "`multiset` / `priority_queue` for sweep-line"],
    correctnessReasoning: "Maintaining `cross >= 0` along sorted points guarantees every vertex turns monotonically without self-intersection.",
    edgeCases: ["Collinear boundary points on convex hull (LC 587 keeps them; CF 166B requires strictly inside).", "Integer overflow in `cross()`."],
    interviewApplications: ["Skyline, Rectangle Area II, Erect the Fence (LC 218, 850, 587)", "Max Points on a Line (LC 149)"],
    advancedVariations: ["Point-in-convex-polygon O(log N) binary search (CF 166B)", "Radius-sorted sweep + BIT (CF 1045G)"],
    patternCombinations: ["Sweep Line + Fenwick Tree (CF 1045G)", "Polar Angle Sort + Sliding Window (LC 1610)"],
    practiceRoadmap: ["1. Medium: LC 223, 836, 973, 1401.", "2. Hard: LC 587, 149, 391, 850, 218, 1610, CF 166B, 280A, 1045G, 618D, 993B."],
  },
  "advanced-range-mo-sparse-persistent": {
    mentalModel: "When standard SegTrees can't merge non-associative frequencies, reorder offline queries into √N blocks (Mo's) or share O(log N) versioned tree paths (Persistent SegTree).",
    whenNotToUse: ["When updates are interleaved with queries and Mo's without time-dimension doesn't apply — use SegTree/BIT."],
    variations: [
      { name: "Mo's Offline √N Algorithm", summary: "Sort `[L, R]` by `(L/B, R)` with snake parity (CF 86D, 220B, 617E)." },
      { name: "Sparse Table & DSU on Tree", summary: "O(1) idempotent RMQ and O(N log N) Sack subtree merging (CF 600E)." },
      { name: "Persistent / Wavelet / SegTree Walk", summary: "Online range order statistics & majority (LC 1157, 2286, CF 840D)." },
    ],
    requiredStl: ["`sqrt(N)` block sorting", "2D `st[K][N]` Sparse Table", "Flat persistent node pool"],
    correctnessReasoning: "Sorting by `L/B` bounds `L` movement to `O(Q√N)` and `R` movement per block to `O(N)`, giving `O((N + Q)√N)` total.",
    edgeCases: ["Shrinking `[curL, curR]` before expanding in Mo's.", "32-bit overflow in `freq^2 * val` (CF 86D)."],
    interviewApplications: ["Online Majority & Concert Ticket Walk (LC 1157, 2286)", "2D Dominance Max Queries (LC 2736)"],
    advancedVariations: ["Persistent SegTree kth/majority (CF 840D)", "DSU on Tree Sack (CF 600E)"],
    patternCombinations: ["Prefix XOR + Mo's Algorithm (CF 617E)", "Offline Sort + BIT (LC 2736)"],
    practiceRoadmap: ["1. Hard LC: 1521, 2276, 1157, 2286, 2569, 2940, 2736, 3072, 2926, 2659.", "2. Hard CF: 86D, 220B, 617E, 600E, 840D."],
  },
};
