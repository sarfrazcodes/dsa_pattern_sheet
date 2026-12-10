import { buildChallenge, type OptionSpec } from "./helpers";
import type { RawPatternRecognitionChallenge } from "../patternRecognition";

const A: Record<string, OptionSpec> = {
  hash: { slug: "hashing-frequency-counting", name: "Hashing and Frequency Counting" },
  bst: { slug: "binary-search-tree-operations-validation", name: "Binary Search Tree Operations & Validation" },
  heap: { slug: "heaps-and-priority-queues", name: "Heaps, Priority Queues & Two-Heap Patterns" },
  trie: { slug: "tries", name: "Tries & Bitwise Prefix Trees" },
  dsu: { slug: "graph-dsu-union-find-mst", name: "DSU, Union Find and Minimum Spanning Tree" },
  segtree: { slug: "segment-trees-and-fenwick-trees", name: "Segment Trees, Fenwick Trees & Lazy Propagation" },
  rec: { slug: "recursion-divide-conquer", name: "Recursion & Divide and Conquer" },
  backtrack: { slug: "backtracking", name: "Backtracking & Constraint-Pruned Search" },
  bsearch: { slug: "binary-search-on-arrays", name: "Binary Search on Arrays" },
  sorting: { slug: "sorting-and-partitioning", name: "Sorting and Partitioning" },
  greedy: { slug: "greedy-algorithms", name: "Greedy Algorithms & Exchange Arguments" },
  bit: { slug: "bit-manipulation", name: "Bit Manipulation, Masks & XOR Basis" },
  math: { slug: "mathematical-algorithms", name: "Mathematical Algorithms, Combinatorics & Matrix Exp" },
  num: { slug: "number-theory", name: "Number Theory, Sieves, Primes & Modular Inverses" },
  geom: { slug: "computational-geometry", name: "Computational Geometry, Cross Product & Convex Hull" },
  strmatch: { slug: "string-matching-kmp-z-rolling-hash", name: "String Matching, KMP, Z-Algorithm & Rolling Hash" },
  advrange: { slug: "advanced-range-query-algorithms", name: "Sparse Table, Mo's Algorithm & Persistent Trees" },
};

export const ALGO_ADVANCED_EXPANSION_CHALLENGES: RawPatternRecognitionChallenge[] = [
  // 1. hash-tables-and-hashing
  buildChallenge({
    id: "pr-algo-35",
    topicSlug: "hash-tables-and-hashing",
    topicPatternSlug: "hashing-collision-composite-keys",
    correct: A.hash,
    distractors: [A.sorting, A.bst, A.trie],
    correctSlot: 0,
    title: "Valid Sudoku (Row / Col / 3x3 Box Composite Hashing)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/valid-sudoku/",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Validate that a partially filled `9 x 9` Sudoku board contains no duplicate digits `1..9` inside any row, column, or `(r/3, c/3)` sub-box in one traversal.",
    keySignals: [
      "Three orthogonal uniqueness buckets checked concurrently per non-empty cell: `rowMask[r]`, `colMask[c]`, `boxMask[(r/3)*3 + c/3]`.",
    ],
    whyCorrect:
      "Composite region key encoding / bitset hashing catches conflicts across rows, columns, and 3x3 blocks in a single O(81) sweep.",
    distractorNotes: {
      "sorting-and-partitioning": "Checking 27 separate sorted arrays takes redundant passes.",
      "binary-search-tree-operations-validation": "Unordered constraint bucket checking, no range/successor queries.",
      "tries": "Single-digit presence checks need no prefix branching.",
    },
    relatedConcepts: ["composite bucket keys", "bitmask uniqueness"],
    completeApproach:
      "1. Maintain three size-9 bitmask (or bool[9][9]) tables.\n2. At filled `(r, c)`, test & set bit `(1 << digit)` in `row[r]`, `col[c]`, `box[(r/3)*3 + c/3]`.",
    timeComplexity: "O(1) (81 cells)",
    spaceComplexity: "O(1)",
    commonTrap: "Computing 3x3 box ID wrongly as `r/3 + c/3` (which collides distinct diagonal boxes like `(0,1)` and `(1,0)`!).",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-36",
    topicSlug: "hash-tables-and-hashing",
    topicPatternSlug: "hashing-collision-composite-keys",
    correct: A.hash,
    distractors: [A.heap, A.sorting, A.bsearch],
    correctSlot: 1,
    title: "Insert Delete GetRandom O(1)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/insert-delete-getrandom-o1/",
    difficulty: "medium",
    questionStyle: "data-structure-choice",
    promptScenario:
      "Support `insert(val)`, `remove(val)`, and uniformly random `getRandom()` ALL in average O(1) time.",
    keySignals: [
      "Hash table supports O(1) lookup/remove, NOT uniform random indexing; Dynamic Array supports O(1) random indexing, NOT O(1) middle deletion.",
      "Swap-with-last trick on `array` synced with `val -> arrayIndex` HashMap unlocks O(1) across all three ops!",
    ],
    whyCorrect:
      "Pairing a contiguous array (for O(1) random index draw) with a `value -> arrayIndex` HashMap (for swap-with-last O(1) deletion) achieves average O(1) all-around.",
    distractorNotes: {
      "heaps-and-priority-queues": "Heaps cost O(log n) mutation and cannot sample uniformly in O(1).",
      "sorting-and-partitioning": "Maintaining sorted order slows insertions to O(n) or O(log n).",
      "binary-search-on-arrays": "Binary search trees cost O(log n).",
    },
    relatedConcepts: ["swap-with-last O(1) remove", "index-mapped array"],
    completeApproach:
      "1. `insert`: append to `vec`, record `idxMap[val] = vec.size - 1`.\n2. `remove`: copy `last = vec.back()` into `vec[idxMap[val]]`, update `idxMap[last]`, pop back, erase `val`.",
    timeComplexity: "O(1) average per op",
    spaceComplexity: "O(n)",
    commonTrap: "Updating `idxMap[val]` erase AFTER `idxMap[last]` assignment breaks ONLY IF `val == last` if erased in wrong order (erase `val` last after updating `last` -> safe, wait: if `val == last`, erase `val` LAST actually deletes `val` cleanly as intended!).",
    displayOrder: 4,
  }),

  // 2. binary-search-trees
  buildChallenge({
    id: "pr-algo-37",
    topicSlug: "binary-search-trees",
    topicPatternSlug: "bst-ordered-operations-validation",
    correct: A.bst,
    distractors: [A.heap, A.hash, A.segtree],
    correctSlot: 2,
    title: "My Calendar I (Interval Non-Overlap TreeMap / BST)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/my-calendar-i/",
    difficulty: "medium",
    questionStyle: "data-structure-choice",
    promptScenario:
      "Handle dynamic online `book(start, end)` intervals up to `1000` calls, rejecting any interval overlapping an existing booking in O(log n) time per booking.",
    keySignals: [
      "Need nearest predecessor start (`floorEntry`) and nearest successor start (`ceilingEntry`) around incoming `start` dynamically.",
    ],
    whyCorrect:
      "An ordered BST / TreeMap (`lower_bound(start)`) checks strictly two adjacent bookings—successor and predecessor—in O(log n) per online event.",
    distractorNotes: {
      "heaps-and-priority-queues": "A heap cannot binary search arbitrary incoming `[start, end)` gaps.",
      "hashing-frequency-counting": "Hash maps lack `lower_bound` predecessor/successor ordering.",
      "segment-trees-and-fenwick-trees": "Coordinate range `[0, 10^9]` fits a dynamic balanced BST cleanly without dynamic segment-tree pointer overhead.",
    },
    relatedConcepts: ["TreeMap lower_bound", "predecessor/successor overlap"],
    completeApproach:
      "1. Maintain ordered map/BST `endOf[start] = end`.\n2. Find `nxt = map.lower_bound(start)`: reject if `nxt` starts `< end` or `prev(nxt)` ends `> start`; else insert.",
    timeComplexity: "O(log n) per book",
    spaceComplexity: "O(n)",
    commonTrap: "Checking half-open intervals `[s1, e1)` vs `[s2, e2)` using `<=` instead of `<` rejects adjacent valid touches like `[10, 20)` followed by `[20, 30)`.",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-38",
    topicSlug: "binary-search-trees",
    topicPatternSlug: "bst-ordered-operations-validation",
    correct: A.bst,
    distractors: [A.bsearch, A.sorting, A.rec],
    correctSlot: 3,
    title: "Predecessor and Successor in BST (O(h) Space)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/predecessor-and-successor/1",
    difficulty: "medium",
    questionStyle: "pattern-from-statement",
    promptScenario:
      "Find both the inorder predecessor (largest key < `K`) and successor (smallest key > `K`) in a BST even when `K` itself may NOT exist in the tree.",
    keySignals: [
      "Descending BST path while recording candidate bounds in O(1) space: whenever moving left (`root.val > K`), update `suc = root`; whenever moving right (`root.val < K`), update `pre = root`.",
    ],
    whyCorrect:
      "Exploiting BST search direction updates candidate `pre` / `suc` along the single root-to-leaf descent cleanly in O(h) time and O(1) space.",
    distractorNotes: {
      "binary-search-on-arrays": "Operates on linked BST pointers without array random access.",
      "sorting-and-partitioning": "BST is already hierarchically ordered.",
      "recursion-divide-conquer": "Single-path BST property avoids inspecting both children.",
    },
    relatedConcepts: ["inorder predecessor", "O(1)-space BST search"],
    completeApproach:
      "1. For successor: descend from root setting `suc = cur, cur = cur.left` when `cur.key > K`, else `cur = cur.right`.\n2. Mirror symmetrically for predecessor.",
    timeComplexity: "O(h)",
    spaceComplexity: "O(1)",
    commonTrap: "Stopping when `cur.key == K` forgets to walk `cur.left`'s rightmost child for predecessor and `cur.right`'s leftmost child for successor!",
    displayOrder: 4,
  }),

  // 3. heaps-and-priority-queues
  buildChallenge({
    id: "pr-algo-39",
    topicSlug: "heaps-and-priority-queues",
    topicPatternSlug: "heaps-priority-queues-k-way",
    correct: A.heap,
    distractors: [A.sorting, A.greedy, A.bsearch],
    correctSlot: 0,
    title: "Kth Largest Element in a Stream",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
    difficulty: "easy",
    questionStyle: "complexity-driven",
    promptScenario:
      "Design a streaming class supporting dynamic `add(val)` returning the `k`-th largest element seen across all insertions so far in O(log k) per `add`.",
    keySignals: [
      "Streaming arrivals prevent one-shot static QuickSelect.",
      "Keeping a size-`k` MIN-HEAP automatically traps the top `k` largest elements so `minHeap.top()` IS the `k`-th largest!",
    ],
    whyCorrect:
      "Evicting the smallest element whenever a Min-Heap exceeds capacity `k` preserves exact top-`k` candidates in O(log k) per update and O(k) memory.",
    distractorNotes: {
      "sorting-and-partitioning": "Re-sorting on every stream insert costs O(n log n) per call.",
      "greedy-algorithms": "Requires maintaining a dynamic order statistic priority queue.",
      "binary-search-on-arrays": "Inserting into a sorted array shifts elements O(n).",
    },
    relatedConcepts: ["size-K min-heap", "streaming order statistic"],
    completeApproach:
      "1. Maintain min-heap `pq`.\n2. On `add(val)`: push `val`; if `pq.size() > k`, `pq.pop()`.\n3. Return `pq.top()`.",
    timeComplexity: "O(log k) per add",
    spaceComplexity: "O(k)",
    commonTrap: "Instinctively using a MAX-HEAP keeps ALL `n` items instead of bounded size-`k` MIN-HEAP!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-40",
    topicSlug: "heaps-and-priority-queues",
    topicPatternSlug: "heaps-priority-queues-k-way",
    correct: A.heap,
    distractors: [A.greedy, A.bsearch, A.sorting],
    correctSlot: 1,
    title: "Minimum Cost of Ropes (Huffman Merge Queue - GFG)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/minimum-cost-of-ropes-1587115620/1",
    difficulty: "easy",
    questionStyle: "data-structure-choice",
    promptScenario:
      "Repeatedly connect ANY two ropes of costs `a` and `b` by paying `a + b`, inserting the combined rope back until 1 remains. Minimize total cost.",
    keySignals: [
      "Static initial sort breaks because newly summed ropes `(a + b)` change ordering dynamically after every merge!",
      "Must dynamically extract the two current smallest lengths repeatedly -> Min-Heap.",
    ],
    whyCorrect:
      "Huffman greedy merging requires dynamically extracting the global minimum pair and re-inserting their sum in O(log n) per step.",
    distractorNotes: {
      "greedy-algorithms": "Greedy choice is pairing shortest two ropes, yet a Priority Queue / Min-Heap is essential to maintain dynamic re-inserted totals.",
      "binary-search-on-arrays": "Dynamic insertions fail array locality.",
      "sorting-and-partitioning": "Sorting once fails when new combined lengths grow larger than unmerged items.",
    },
    relatedConcepts: ["Huffman merging", "dynamic re-insertion min-heap"],
    completeApproach:
      "1. Heapify all lengths into min-heap.\n2. While `pq.size() > 1`: pop smallest `a, b`; add `a + b` to `totalCost`; push `a + b`.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    commonTrap: "Overflowing 32-bit `int` when summing cumulative rope lengths up to `10^5 * 10^6`.",
    displayOrder: 4,
  }),

  // 4. tries
  buildChallenge({
    id: "pr-algo-41",
    topicSlug: "tries",
    topicPatternSlug: "tries-prefix-bitwise",
    correct: A.trie,
    distractors: [A.hash, A.bst, A.strmatch],
    correctSlot: 2,
    title: "Implement Trie (Prefix Tree) (`startsWith` Query)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/implement-trie-prefix-tree/",
    difficulty: "medium",
    questionStyle: "data-structure-choice",
    promptScenario:
      "Build a dictionary supporting `insert(word)`, `search(word)`, AND fast `startsWith(prefix)` prefix queries across `3×10^4` calls without hashing all substrings.",
    keySignals: [
      "`startsWith(prefix)` cannot use plain exact-word HashSet without storing all O(L) prefixes of every word.",
      "Character-branching tree shares common prefixes naturally in O(|word|) per operation.",
    ],
    whyCorrect:
      "A Trie indexes words letter-by-letter along shared root-to-node paths, answering exact and prefix queries identically in O(L) time.",
    distractorNotes: {
      "hashing-frequency-counting": "Plain hash map answers exact `search` cleanly, NOT memory-efficient arbitrary `startsWith` prefix checks.",
      "binary-search-tree-operations-validation": "Comparing full strings at every BST node costs O(L log N).",
      "string-matching-kmp-z-rolling-hash": "Queries against an evolving dictionary of strings rather than single pattern-in-text matching.",
    },
    relatedConcepts: ["prefix tree", "isEnd marker"],
    completeApproach:
      "1. Each node holds `children[26]` and `isEnd`.\n2. Walk `word` creating missing nodes on `insert`; `search` checks final `node.isEnd`, while `startsWith` only checks traversal completed.",
    timeComplexity: "O(L) per op",
    spaceComplexity: "O(total nodes * 26)",
    commonTrap: "Returning `true` from `search('app')` after inserting `'apple'` if you forget verifying `node.isEnd == true`!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-42",
    topicSlug: "tries",
    topicPatternSlug: "tries-prefix-bitwise",
    correct: A.trie,
    distractors: [A.strmatch, A.bsearch, A.sorting],
    correctSlot: 3,
    title: "Design Add and Search Words Data Structure (Wildcard `.` Trie DFS)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/design-add-and-search-words-data-structure/",
    difficulty: "medium",
    questionStyle: "variation-selection",
    promptScenario:
      "Support `addWord(word)` and `search(pattern)` where `pattern` may contain wildcard `'.'` matching ANY lowercase character.",
    keySignals: [
      "Wildcard `'.'` breaks deterministic string hashing completely (`'a.c'` could match `'abc'`, `'axc'`, ...).",
      "Branch DFS along existing non-null `children[0..25]` inside a Trie upon encountering `'.'`.",
    ],
    whyCorrect:
      "Traversing a Trie lets exact characters take a single branch while wildcard `'.'` explores only populated child edges recursively.",
    distractorNotes: {
      "string-matching-kmp-z-rolling-hash": "Polynomial rolling hashes cannot mask arbitrary wildcard `.` mismatches cleanly.",
      "binary-search-on-arrays": "Wildcards break single lexicographical range binary search when `'.'` leads position 0.",
      "sorting-and-partitioning": "Must scan matching wildcard combinations across active branches.",
    },
    relatedConcepts: ["wildcard Trie DFS", "branch pruning"],
    completeApproach:
      "1. Insert words normally into Trie.\n2. `dfsSearch(node, idx)`: if `idx == word.length` return `node.isEnd`; if `'.'`, try all existing `child` slots; else follow `node.child[ch]`.",
    timeComplexity: "O(L) exact, bounded wildcard DFS",
    spaceComplexity: "O(total chars)",
    commonTrap: "Checking `node.isEnd` at the parent node one character too early or creating new child nodes during `search`.",
    displayOrder: 4,
  }),

  // 5. disjoint-set-union
  buildChallenge({
    id: "pr-algo-43",
    topicSlug: "disjoint-set-union",
    topicPatternSlug: "dsu-connectivity-mst",
    correct: A.dsu,
    distractors: [A.hash, A.sorting, A.greedy],
    correctSlot: 0,
    title: "Lexicographically Smallest Equivalent String",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/lexicographically-smallest-equivalent-string/",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Given equivalences `s1[i] == s2[i]` (symmetric and transitive), transform `baseStr` into the lexicographically smallest equivalent string.",
    keySignals: [
      "Equivalence classes over the 26 letters (`a..z`).",
      "Always attach the LARGER letter under the SMALLER letter (`minRoot`) inside `union(a, b)`!",
    ],
    whyCorrect:
      "Representing each connected component by its lexicographically smallest character inside DSU (`root = min(rx, ry)`) maps every character of `baseStr` in O(1).",
    distractorNotes: {
      "hashing-frequency-counting": "Transitive closure (`a==b` and `b==c` -> `a==c`) requires component merging.",
      "sorting-and-partitioning": "Characters inside `baseStr` stay at original positions; only equivalent substitutes map to component min.",
      "greedy-algorithms": "Requires union-find transitivity closure first.",
    },
    relatedConcepts: ["minimum-canonical-root DSU", "26-char equivalence"],
    completeApproach:
      "1. Init `parent[0..25] = 0..25`.\n2. `unite(u, v)`: find roots `ru, rv`; point `max(ru, rv)` to `min(ru, rv)`.\n3. Replace each `ch` in `baseStr` with `'a' + find(ch - 'a')`.",
    timeComplexity: "O((|s1| + |baseStr|) * alpha(26))",
    spaceComplexity: "O(1)",
    commonTrap: "Using union-by-rank/size instead of always keeping `min(rx, ry)` as the canonical representative!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-44",
    topicSlug: "disjoint-set-union",
    topicPatternSlug: "dsu-connectivity-mst",
    correct: A.dsu,
    distractors: [A.heap, A.bsearch, A.rec],
    correctSlot: 1,
    title: "Most Stones Removed with Same Row or Column",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/most-stones-removed-with-same-row-or-column/",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Remove stones one by one if another remaining stone shares the same row OR column. Maximize total removals (`stones <= 1000`, coordinates up to `10^4`).",
    keySignals: [
      "Any connected component of `k` stones sharing rows/cols can always leave strictly `1` survivor (`k - 1` removals) -> Answer = `totalStones - numComponents`!",
      "Unite row ID `r` with shifted column ID `c + 10001` cleanly per stone in O(n * alpha) instead of checking `O(n^2)` stone pairs!",
    ],
    whyCorrect:
      "Merging `row` and `offset(col)` nodes inside Union-Find groups shared-coordinate stones into components without `O(n^2)` all-pairs edge creation.",
    distractorNotes: {
      "heaps-and-priority-queues": "Removal order follows spanning-tree leaves cleanly, making exact total independent of priority order.",
      "binary-search-on-arrays": "Graph connectivity invariant.",
      "recursion-divide-conquer": "Building explicit row/col bipartite adjacency still models component count `N - C` cleanly via DSU.",
    },
    relatedConcepts: ["row-column bipartite DSU", "N minus components"],
    completeApproach:
      "1. For each stone `(r, c)`: unite `r` and `c + 10001` in DSU, marking seen roots.\n2. Count unique active roots `comp`; return `stones.length - comp`.",
    timeComplexity: "O(n * alpha(R + C))",
    spaceComplexity: "O(R + C)",
    commonTrap: "Counting all `20000` unused empty row/column IDs instead of counting only roots of occupied stones!",
    displayOrder: 4,
  }),

  // 6. segment-trees-and-fenwick-trees
  buildChallenge({
    id: "pr-algo-45",
    topicSlug: "segment-trees-and-fenwick-trees",
    topicPatternSlug: "segtree-fenwick-lazy-queries",
    correct: A.segtree,
    distractors: [A.advrange, A.bsearch, A.sorting],
    correctSlot: 2,
    title: "Range Minimum Query with Point Updates (Dynamic Segment Tree - GFG)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/range-minimum-query/1",
    difficulty: "medium",
    questionStyle: "pattern-distinction",
    promptScenario:
      "Interleave arbitrary `update(idx, newVal)` mutations AND `queryMin(L, R)` range minimum queries over `n <= 10^5` array elements in O(log n) per op.",
    keySignals: [
      "`min` lacks an inverse operation (`subtraction`) -> Fenwick Tree (BIT) CANNOT subtract old values for arbitrary dynamic `min` range queries!",
      "Sparse Table achieves O(1) query ONLY on STATIC arrays (updates take O(n log n)).",
    ],
    whyCorrect:
      "Dynamic non-invertible operations (`min`, `max`, `gcd`) interleaved with updates require a Segment Tree splitting `[L, R]` into O(log n) node intervals.",
    distractorNotes: {
      "advanced-range-query-algorithms": "Sparse Table breaks on point updates; Mo's Algorithm is offline and slower O((N+Q)sqrt(N)).",
      "binary-search-on-arrays": "Cannot query arbitrary range minimum in O(log n).",
      "sorting-and-partitioning": "Array indices `[L, R]` must preserve positional ranges.",
    },
    relatedConcepts: ["non-invertible range query", "Segment Tree vs BIT vs Sparse Table"],
    completeApproach:
      "1. Build `4 * n` segment tree storing `tree[node] = min(tree[2n], tree[2n+1])`.\n2. Point `update` walks leaf back up in O(log n); `queryMin(l, r)` merges O(log n) covering blocks.",
    timeComplexity: "O(n) build, O(log n) query/update",
    spaceComplexity: "O(4n)",
    commonTrap: "Allocating only `2 * n` instead of `4 * n` for recursive binary segment tree indices causes out-of-bounds memory corruption!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-46",
    topicSlug: "segment-trees-and-fenwick-trees",
    topicPatternSlug: "segtree-fenwick-lazy-queries",
    correct: A.segtree,
    distractors: [A.sorting, A.heap, A.bsearch],
    correctSlot: 3,
    title: "Create Sorted Array through Instructions (Fenwick Order-Statistic Count)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/create-sorted-array-through-instructions/",
    difficulty: "hard",
    questionStyle: "complexity-driven",
    promptScenario:
      "Insert `n <= 10^5` elements (`1 <= x <= 10^5`) one by one; each step costs `min(# strictly smaller inserted so far, # strictly greater inserted so far)`. Compute total cost.",
    keySignals: [
      "Need online `count(< x)` and `count(> x)` after incremental value insertions in O(log M) time per step.",
      "Fenwick Tree over value domain `[1..maxVal]` gives prefix frequency `query(x - 1)` cleanly in ~15 lines.",
    ],
    whyCorrect:
      "A Binary Indexed Tree (Fenwick Tree) over value frequencies computes both strictly smaller `bit.sum(x - 1)` and strictly greater `totalSoFar - bit.sum(x)` in O(log M) per insert.",
    distractorNotes: {
      "sorting-and-partitioning": "Shifting a sorted list takes O(n^2) total.",
      "heaps-and-priority-queues": "Heaps cannot count elements strictly smaller/greater than arbitrary `x` in O(log n).",
      "binary-search-on-arrays": "Insertion breaks contiguous sorted binary search without dynamic tree indexing.",
    },
    relatedConcepts: ["Fenwick frequency tree", "online rank queries"],
    completeApproach:
      "1. Build BIT of size `maxVal + 1`.\n2. At step `i` with value `x`: `less = query(x - 1)`, `greater = i - query(x)`; add `min(less, greater) % MOD`, then `update(x, +1)`.",
    timeComplexity: "O(n log M)",
    spaceComplexity: "O(M)",
    commonTrap: "Using `update(0, +1)` hangs a 1-indexed Fenwick Tree (`0 += 0 & -0` loops infinitely!). Always use 1-indexed keys.",
    displayOrder: 4,
  }),

  // 7. recursion
  buildChallenge({
    id: "pr-algo-47",
    topicSlug: "recursion",
    topicPatternSlug: "recursion-divide-and-conquer",
    correct: A.rec,
    distractors: [A.math, A.bsearch, A.backtrack],
    correctSlot: 0,
    title: "Pow(x, n) (Binary Exponentiation Divide & Conquer)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/powx-n/",
    difficulty: "medium",
    questionStyle: "complexity-driven",
    promptScenario:
      "Compute `x^n` where `n` can span `[-2^31, 2^31 - 1]` cleanly without TLE from linear `O(|n|)` multiplication.",
    keySignals: [
      "`x^n = (x^(n/2))^2` halves exponent size every step (`O(log |n|)` recursion depth).",
      "Must store `long long N = n` before negating `n = -2147483648` to prevent 32-bit signed overflow!",
    ],
    whyCorrect:
      "Divide-and-Conquer squaring cuts remaining exponent in half on every call (`n -> n / 2`), computing `x^n` in at most 32 multiplications.",
    distractorNotes: {
      "mathematical-algorithms": "Binary exponentiation is the textbook Divide-and-Conquer exponent halving recursion pattern (`x^n -> (x^2)^(n/2)`).",
      "binary-search-on-arrays": "Halves an integer exponent, not searching an array.",
      "backtracking": "Single deterministic decomposition without branching undo.",
    },
    relatedConcepts: ["binary exponentiation", "INT_MIN negation guard"],
    completeApproach:
      "1. Cast `N = long(n)`; if `N < 0`, set `x = 1 / x, N = -N`.\n2. `fastPow(x, N)`: compute `half = fastPow(x, N / 2)`; return `N % 2 == 0 ? half * half : half * half * x`.",
    timeComplexity: "O(log |n|)",
    spaceComplexity: "O(log |n|) or O(1) iter",
    commonTrap: "Negating `n = -2^31` inside 32-bit `int` overflows right back to `-2^31` causing infinite recursion!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-48",
    topicSlug: "recursion",
    topicPatternSlug: "recursion-divide-and-conquer",
    correct: A.rec,
    distractors: [A.bsearch, A.bit, A.math],
    correctSlot: 1,
    title: "K-th Symbol in Grammar (Recursive Half-Mirroring)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/k-th-symbol-in-grammar/",
    difficulty: "medium",
    questionStyle: "constraint-driven",
    promptScenario:
      "Row 1 is `'0'`; each next row replaces `0 -> 01` and `1 -> 10`. Given `n <= 30`, find the `k`-th 1-indexed symbol WITHOUT constructing `2^29`-length rows.",
    keySignals: [
      "`2^30` length is impossible to materialize (`MLE`/`TLE`).",
      "Row `n`'s first half identically equals Row `n-1`, and second half equals bitwise complement `1 - Row(n-1)`!",
    ],
    whyCorrect:
      "Divide-and-Conquer checks whether `k` sits left or right of midpoint `2^(n-2)`, recursing directly onto `n - 1` with complement flip in O(n) steps.",
    distractorNotes: {
      "binary-search-on-arrays": "Determines symbol recursively by halving parent coordinate rather than probing sorted array entries.",
      "bit-manipulation": "Also connects to `popcount(k-1) & 1`, yet top-down parent-halving recursion cleanly handles arbitrary expansion rules.",
      "mathematical-algorithms": "Self-similar recursive tree structure (`k -> ceil(k/2)`).",
    },
    relatedConcepts: ["implicit tree recursion", "midpoint complement split"],
    completeApproach:
      "1. Base `n == 1` return `0`.\n2. `mid = 1 << (n - 2)`: if `k <= mid`, return `kth(n - 1, k)`; else return `1 - kth(n - 1, k - mid)`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    commonTrap: "Trying BFS/string building of row `n` explodes memory above `10^9` characters at `n = 30`.",
    displayOrder: 4,
  }),

  // 8. backtracking
  buildChallenge({
    id: "pr-algo-49",
    topicSlug: "backtracking",
    topicPatternSlug: "backtracking-constraint-pruning",
    correct: A.backtrack,
    distractors: [A.rec, A.greedy, A.bit],
    correctSlot: 2,
    title: "Subsets II (Sorted Duplicate Skipping in Search Tree)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/subsets-ii/",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Generate ALL unique subsets (power set without duplicate sets) of an integer array that MAY contain duplicate numbers (`n <= 10`).",
    keySignals: [
      "Sorting groups equal values together.",
      "At any recursion depth `start`, skip `i > start && nums[i] == nums[i - 1]` to prevent identical sibling branches while still allowing `nums[i]` inside deeper recursion (`i == start`).",
    ],
    whyCorrect:
      "Sorted Backtracking with horizontal sibling pruning (`if i > start && nums[i] == nums[i-1] continue`) generates exact unique subsets cleanly without hashing subsets.",
    distractorNotes: {
      "recursion-divide-conquer": "Requires incremental state `path.push`/`path.pop` backtracking + sibling-level duplicate pruning.",
      "greedy-algorithms": "Must enumerate ALL valid subsets, not optimize one choice.",
      "bit-manipulation": "Raw `0..(1<<n)-1` bitmasks emit duplicate subsets unless sorted and filtered via a HashSet.",
    },
    relatedConcepts: ["sibling duplicate pruning", "i > start invariant"],
    completeApproach:
      "1. Sort `nums`.\n2. `dfs(start)`: push copy of `cur`; for `i = start..n-1`: skip if `i > start && nums[i]==nums[i-1]`; push `nums[i]`, `dfs(i+1)`, pop.",
    timeComplexity: "O(n × 2^n)",
    spaceComplexity: "O(n) recursion",
    commonTrap: "Checking `i > 0 && nums[i] == nums[i - 1]` instead of `i > start` mistakenly suppresses picking the second copy cleanly along valid deeper branches (`[2, 2]`).",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-50",
    topicSlug: "backtracking",
    topicPatternSlug: "backtracking-constraint-pruning",
    correct: A.backtrack,
    distractors: [A.hash, A.rec, A.greedy],
    correctSlot: 3,
    title: "Sudoku Solver (Row/Col/Box Bitset Pruning Backtracking)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/sudoku-solver/",
    difficulty: "hard",
    questionStyle: "pattern-from-statement",
    promptScenario:
      "Fill all empty `'.'` cells of a `9 x 9` Sudoku board with digits `'1'..'9'` satisfying row, column, and 3x3 constraints in-place.",
    keySignals: [
      "Sequential constraint satisfaction with immediate pruning and state undo when a branch dead-ends (`board[r][c] = '.'`).",
    ],
    whyCorrect:
      "Backtracking with bitmask/bool constraint validation immediately prunes invalid digit branches and rolls back cleanly upon conflict.",
    distractorNotes: {
      "hashing-frequency-counting": "Constraints validate single states; solving requires trial search + rollback on conflicts.",
      "recursion-divide-conquer": "Independent subproblems don't divide clean board constraints—must maintain global shared row/col/box state with undo.",
      "greedy-algorithms": "Greedy single pass stalls immediately on ambiguous multi-candidate cells.",
    },
    relatedConcepts: ["constraint-pruned backtracking", "state rollback"],
    completeApproach:
      "1. Collect list of empty `(r, c)` cells; pre-seed `row[9], col[9], box[9]` bitmasks.\n2. Try free bits `1..9`: mark bit & grid, recurse to next empty cell; on failure undo bit & restore `'.'`.",
    timeComplexity: "Exponential bounded by Sudoku constraint tree",
    spaceComplexity: "O(81)",
    commonTrap: "Continuing DFS right through remaining cells AFTER finding a solution instead of returning `true` immediately overwrites the solved board back to `'.'`!",
    displayOrder: 4,
  }),

  // 9. searching-and-binary-search
  buildChallenge({
    id: "pr-algo-51",
    topicSlug: "searching-and-binary-search",
    topicPatternSlug: "binary-search-parametric-rotated",
    correct: A.bsearch,
    distractors: [A.greedy, A.heap, A.sorting],
    correctSlot: 0,
    title: "Aggressive Cows / Magnetic Force Between Two Balls (Binary Search on Answer)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/magnetic-force-between-two-balls/",
    difficulty: "medium",
    questionStyle: "pattern-distinction",
    promptScenario:
      "Place `m` balls into `n` basket positions (`pos[i] <= 10^9`) maximizing the MINIMUM pairwise magnetic distance between any two placed balls.",
    keySignals: [
      "`maximize the minimum` phrase over a `10^9` distance domain -> classic Parametric Binary Search on Answer!",
      "Monotonic check: if minimum gap `D` is achievable greedily, any smaller gap `D' < D` is also achievable.",
    ],
    whyCorrect:
      "Binary Search on Answer bisects candidate spacing `D in [1, maxPos - minPos]` while a linear greedy placer tests feasibility of `D` in O(n) per step.",
    distractorNotes: {
      "greedy-algorithms": "Greedy checks a given minimum threshold `D`, yet CANNOT guess optimal `D` in `[1..10^9]` without outer Binary Search.",
      "heaps-and-priority-queues": "Splitting maximum gaps via heap fails to distribute spacing uniformly across non-adjacent endpoints.",
      "sorting-and-partitioning": "Sorting prepares positions first, then parametric binary search solves optimal spacing.",
    },
    relatedConcepts: ["maximize-the-minimum", "Binary Search on Answer"],
    completeApproach:
      "1. Sort `position`.\n2. Binary search gap `mid in [1, (last - first)/(m - 1)]`: greedily place ball whenever `pos[i] - lastPlaced >= mid`; bisect upper valid bound.",
    timeComplexity: "O(n log n + n log(maxRange))",
    spaceComplexity: "O(1)",
    commonTrap: "Computing `(lo + hi) >> 1` when narrowing `lo = mid` without `+1` rounding causes an infinite loop when `hi = lo + 1`!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-52",
    topicSlug: "searching-and-binary-search",
    topicPatternSlug: "binary-search-parametric-rotated",
    correct: A.bsearch,
    distractors: [A.sorting, A.hash, A.rec],
    correctSlot: 1,
    title: "Search a 2D Matrix (Row-Major Flattened Bisection)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/search-a-2d-matrix/",
    difficulty: "medium",
    questionStyle: "complexity-driven",
    promptScenario:
      "Each row of an `m x n` matrix is sorted left-to-right and `matrix[i][0] > matrix[i-1][n-1]`. Find `target` in strict O(log(m × n)) time.",
    keySignals: [
      "Strict `log(m * n)` forbids O(m + n) staircase search.",
      "Treating matrix cleanly as virtual 1D sorted array `[0 .. m*n - 1]` maps index `mid -> [mid / n][mid % n]`!",
    ],
    whyCorrect:
      "Row-major continuous sorting allows direct 1D Binary Search mapping `mid` via `(mid / cols, mid % cols)` in optimal O(log(mn)) time and O(1) space.",
    distractorNotes: {
      "sorting-and-partitioning": "Matrix is already globally sorted.",
      "hashing-frequency-counting": "Reading matrix into hash table takes O(mn) preprocessing and O(mn) space.",
      "recursion-divide-conquer": "Matrix quadrants solve unordered-between-row variants in O(n^1.58), slower than O(log(mn)).",
    },
    relatedConcepts: ["virtual 1D index mapping", "O(log(mn))"],
    completeApproach:
      "1. Set `lo = 0, hi = m * n - 1`.\n2. Map `val = matrix[mid / n][mid % n]`; compare to `target` in standard binary search.",
    timeComplexity: "O(log(m × n))",
    spaceComplexity: "O(1)",
    commonTrap: "Dividing or taking modulo by row count `m` instead of column count `n` (`mid / m` corrupts matrix wrap boundaries!).",
    displayOrder: 4,
  }),

  // 10. sorting-algorithms
  buildChallenge({
    id: "pr-algo-53",
    topicSlug: "sorting-algorithms",
    topicPatternSlug: "sorting-custom-comparators-inversions",
    correct: A.sorting,
    distractors: [A.segtree, A.hash, A.heap],
    correctSlot: 2,
    title: "Reverse Pairs (Modified Merge Sort Cross-Count)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/reverse-pairs/",
    difficulty: "hard",
    questionStyle: "variation-selection",
    promptScenario:
      "Count pairs `i < j` where `nums[i] > 2 × nums[j]` (`nums[i]` spans full signed 32-bit range, `n <= 5×10^4`).",
    keySignals: [
      "Condition `nums[i] > 2LL * nums[j]` breaks ordinary inversion ordering during standard merge comparisons.",
      "In Merge Sort over sorted halves `[l..m]` and `[m+1..r]`, count right matches cleanly via two pointers BEFORE running normal ascending merge!",
    ],
    whyCorrect:
      "Separating the two-pointer `nums[i] > 2LL * nums[j]` count pass from the regular `<=` merge pass inside Merge Sort keeps total runtime O(n log n).",
    distractorNotes: {
      "segment-trees-and-fenwick-trees": "Coordinate-compressed BIT works too, though requires discretizing both `x` and `2*x` carefully vs clean Merge Sort.",
      "hashing-frequency-counting": "Inequality count across arbitrary values (`> 2 * x`), not exact key equality.",
      "heaps-and-priority-queues": "Priority queues cannot query relative order inversion counts.",
    },
    relatedConcepts: ["Merge Sort counting step", "64-bit 2*val guard"],
    completeApproach:
      "1. Recurse `mergeSort(l, m)` and `mergeSort(m+1, r)`.\n2. Walk `i` in left half advancing `j` in right half while `nums[i] > 2LL * nums[j]`, add `(j - (m+1))`.\n3. Standard merge.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    commonTrap: "Multiplying `2 * nums[j]` in 32-bit signed `int` overflows when `nums[j] > 1.07e9` (or negative `< -1.07e9`)!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-54",
    topicSlug: "sorting-algorithms",
    topicPatternSlug: "sorting-custom-comparators-inversions",
    correct: A.sorting,
    distractors: [A.heap, A.greedy, A.bsearch],
    correctSlot: 3,
    title: "Minimum Number of Swaps to Sort an Array (Cycle Decomposition - GFG)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/minimum-swaps/1",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Given `n` distinct integers, return the minimum number of arbitrary pair swaps required to sort the array strictly ascending.",
    keySignals: [
      "Pair `(nums[i], i)` and sort to locate every element's target permutation index.",
      "Every cycle of length `k` inside the index permutation needs exactly `k - 1` swaps!",
    ],
    whyCorrect:
      "Sorting `(value, origIdx)` exposes the permutation graph whose disjoint cycles yield exact minimum swaps `sum(cycleLen - 1)` in O(n log n).",
    distractorNotes: {
      "heaps-and-priority-queues": "Selection/heap swaps only minimize if constrained; arbitrary swaps follow exact permutation cycle decomposition.",
      "greedy-algorithms": "Greedy adjacent bubble swaps count inversions (`n^2`), NOT minimum arbitrary-pair swaps (`cycle - 1`).",
      "binary-search-on-arrays": "Static array permutation.",
    },
    relatedConcepts: ["permutation cycle graph", "sum(k - 1) swaps"],
    completeApproach:
      "1. Pair `(nums[i], i)` and sort by value.\n2. Traverse unvisited permutation cycles `i -> pair[i].second`, summing `cycleSize - 1`.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    commonTrap: "Summing bubble-sort inversion count instead of permutation cycle swap count gives way too many swaps!",
    displayOrder: 4,
  }),

  // 11. greedy-algorithms
  buildChallenge({
    id: "pr-algo-55",
    topicSlug: "greedy-algorithms",
    topicPatternSlug: "greedy-exchange-scheduling",
    correct: A.greedy,
    distractors: [A.heap, A.bsearch, A.sorting],
    correctSlot: 0,
    title: "Jump Game II (Minimum Jumps Level-Reach)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/jump-game-ii/",
    difficulty: "medium",
    questionStyle: "pattern-distinction",
    promptScenario:
      "Starting at index `0` where each step jumps up to `nums[i]` forward (`n <= 10^4`), reach `n - 1` in minimum jumps using O(n) time and O(1) space (avoiding O(n^2) DP).",
    keySignals: [
      "Greedy BFS-horizon tracking without a queue: `curEnd` ends current jump range, `farthest` tracks max next reach discovered inside `[prevEnd+1 .. curEnd]`.",
    ],
    whyCorrect:
      "Greedy Interval Horizon expansion stretches farthest reach per jump boundary cleanly in O(n) time and O(1) space, strictly beating O(n^2) DP.",
    distractorNotes: {
      "heaps-and-priority-queues": "No priority queue needed; monotonic reach `farthest` beats O(n log n).",
      "binary-search-on-arrays": "Jump radii vary wildly (`[5, 1, 1, ...]`), non-sorted.",
      "sorting-and-partitioning": "Indices cannot be sorted.",
    },
    relatedConcepts: ["Greedy vs DP", "BFS-horizon implicit interval"],
    completeApproach:
      "1. Set `jumps = 0, curEnd = 0, farthest = 0`.\n2. Loop `i = 0..n-2`: `farthest = max(farthest, i + nums[i])`; when `i == curEnd`, `jumps++, curEnd = farthest`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    commonTrap: "Looping `i = 0..n-1` triggers a spurious extra jump increment when `curEnd` lands exactly on `n - 1`!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-56",
    topicSlug: "greedy-algorithms",
    topicPatternSlug: "greedy-exchange-scheduling",
    correct: A.greedy,
    distractors: [A.sorting, A.heap, A.rec],
    correctSlot: 1,
    title: "Job Sequencing Problem (Deadline Profit Scheduling - GFG)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/job-sequencing-problem-1587115620/1",
    difficulty: "medium",
    questionStyle: "pattern-from-statement",
    promptScenario:
      "Each unit-duration job has `(deadline, profit)`. Schedule at most 1 job per integer slot `[1..deadline]` maximizing total earned profit.",
    keySignals: [
      "Unit duration makes exchange argument exact: sort jobs descending by PROFIT and place each in the LATEST available slot `<= deadline`!",
      "Scheduling as late as possible preserves earlier slots for tighter-deadline jobs.",
    ],
    whyCorrect:
      "Matroid greedy exchange proof proves sorting highest-profit jobs first and assigning each to its latest free slot `<= deadline` (accelerated via DSU next-free-slot path compression) is globally optimal.",
    distractorNotes: {
      "sorting-and-partitioning": "Sorting by deadline first loses higher-profit later jobs unless repaired via a min-heap or sorted profit exchange.",
      "heaps-and-priority-queues": "DSU/slot placement + profit sorting OR deadline sweep + min-heap both embody Greedy Exchange Scheduling.",
      "recursion-divide-conquer": "Greedy exchange outperforms DP on unit-time deadline profit.",
    },
    relatedConcepts: ["matroid greedy scheduling", "latest-free-slot DSU"],
    completeApproach:
      "1. Sort jobs descending by `profit`.\n2. For each job, find latest unbooked slot `t` in `[1..deadline]` (or `DSU.find(min(deadline, n))`), book it and add profit.",
    timeComplexity: "O(n log n) with DSU",
    spaceComplexity: "O(n)",
    commonTrap: "Booking job `d` at slot `1` greedily wastes early slots needed by jobs with `deadline = 1`.",
    displayOrder: 4,
  }),

  // 12. bit-manipulation
  buildChallenge({
    id: "pr-algo-57",
    topicSlug: "bit-manipulation",
    topicPatternSlug: "bit-manipulation-xor-basis",
    correct: A.bit,
    distractors: [A.hash, A.math, A.sorting],
    correctSlot: 2,
    title: "Single Number II (Bitwise Modulo-3 Counter in O(1) Space)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/single-number-ii/",
    difficulty: "medium",
    questionStyle: "complexity-driven",
    promptScenario:
      "Every element appears EXACTLY THREE TIMES except one element appearing once. Find that unique integer in O(n) time and strict O(1) extra space.",
    keySignals: [
      "XOR cancels pairs (`x ^ x = 0`), NOT triples (`x ^ x ^ x = x`).",
      "Sum each of 32 bit positions across all numbers modulo `3` (or FSM `ones, twos` bitmasks) to isolate bits belonging solely to the single number!",
    ],
    whyCorrect:
      "Accumulating bit counts modulo `3` across all 32 bit positions cancels triples cleanly in O(32n) = O(n) time and O(1) space without HashMaps.",
    distractorNotes: {
      "hashing-frequency-counting": "A HashMap violates the mandatory O(1) space constraint.",
      "mathematical-algorithms": "`(3 * sum(set) - sum(nums)) / 2` still relies on a HashSet of unique elements (O(n) space).",
      "sorting-and-partitioning": "Comparison sort takes O(n log n).",
    },
    relatedConcepts: ["modulo-3 bit counting", "bitwise FSM"],
    completeApproach:
      "1. Loop bit `b = 0..31`: sum `((x >> b) & 1)` over all elements; if `sum % 3 != 0`, set bit `b` in `ans` (using unsigned/32-bit sign preservation).",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    commonTrap: "Shifting signed bits (`1 << 31`) in Python (arbitrary precision) vs C++/JS (signed overflow) breaks negative singletons without masking.",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-58",
    topicSlug: "bit-manipulation",
    topicPatternSlug: "bit-manipulation-xor-basis",
    correct: A.bit,
    distractors: [A.num, A.math, A.rec],
    correctSlot: 3,
    title: "Minimum Flips to Make a OR b Equal to c",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/minimum-flips-to-make-a-or-b-equal-to-c/",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Count minimum single-bit flips inside integers `a` and `b` so `(a | b) == c`.",
    keySignals: [
      "Bit positions are completely independent across `0..30`!",
      "When bit `c_i == 0`, BOTH `a_i` and `b_i` must flip down (`+ a_i + b_i` flips if `1`); when `c_i == 1`, flip `1` bit iff `a_i == 0 && b_i == 0`.",
    ],
    whyCorrect:
      "Inspecting bit pairs independently per bit column `0..30` resolves `(a | b) == c` exactly in O(31) = O(1) operations.",
    distractorNotes: {
      "number-theory": "Independent per-bit boolean constraints rather than divisibility or primes.",
      "mathematical-algorithms": "Requires exact bitwise truth-table counting per bit column.",
      "recursion-divide-conquer": "Iterative 31-bit shift loop runs in O(1).",
    },
    relatedConcepts: ["independent bit columns", "OR bit truth table"],
    completeApproach:
      "1. Loop `i = 0..30`: extract `(a>>i)&1`, `(b>>i)&1`, `(c>>i)&1`.\n2. If `ci == 1`, add `(ai | bi) == 0 ? 1 : 0`; else add `ai + bi`.",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    commonTrap: "Computing `(a | b) ^ c` popcount alone undercounts `c_i == 0` where BOTH `a_i = 1` AND `b_i = 1` require 2 separate flips!",
    displayOrder: 4,
  }),

  // 13. mathematical-algorithms
  buildChallenge({
    id: "pr-algo-59",
    topicSlug: "mathematical-algorithms",
    topicPatternSlug: "math-combinatorics-matrix-exp",
    correct: A.math,
    distractors: [A.num, A.rec, A.greedy],
    correctSlot: 0,
    title: "Unique Paths (Combinatorial nCr Modular Closed Form)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/unique-paths/",
    difficulty: "medium",
    questionStyle: "complexity-driven",
    promptScenario:
      "From `(0, 0)` to `(m-1, n-1)` moving only Right or Down, compute total paths in O(min(m, n)) time and O(1) space without allocating any DP array.",
    keySignals: [
      "Every path has total `m + n - 2` moves, choosing exactly `m - 1` Down steps -> `C(m + n - 2, m - 1)`!",
    ],
    whyCorrect:
      "Replacing O(m*n) Grid DP with multiplicative binomial formula `(m+n-2) choose min(m-1, n-1)` computes exact count in O(min(m, n)) steps.",
    distractorNotes: {
      "number-theory": "Here exact division inside `ans = ans * (N - r + i) / i` requires sequential ordered cancellation rather than prime factorization.",
      "recursion-divide-conquer": "Naive recursion is exponential.",
      "greedy-algorithms": "Combinatorial path counting, not optimization.",
    },
    relatedConcepts: ["binomial coefficient C(N, R)", "O(1)-space combinatorics"],
    completeApproach:
      "1. `N = m + n - 2, R = min(m - 1, n - 1), res = 1`.\n2. Loop `i = 1..R`: `res = res * (N - R + i) / i` using 64-bit arithmetic.",
    timeComplexity: "O(min(m, n))",
    spaceComplexity: "O(1)",
    commonTrap: "Computing `(N - R + i) / i` BEFORE multiplying by `res` triggers integer truncation errors!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-60",
    topicSlug: "mathematical-algorithms",
    topicPatternSlug: "math-combinatorics-matrix-exp",
    correct: A.math,
    distractors: [A.rec, A.bit, A.num],
    correctSlot: 1,
    title: "Nth Fibonacci Number for N <= 10^18 (Matrix Exponentiation)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/nth-fibonacci-number1335/1",
    difficulty: "hard",
    questionStyle: "constraint-driven",
    promptScenario:
      "Compute a linear recurrence (`dp[n] = a*dp[n-1] + b*dp[n-2]`) modulo `10^9 + 7` for `n <= 10^18` where `O(n)` DP loops catastrophically time out.",
    keySignals: [
      "`n up to 10^18` demands `O(k^3 log n)` time complexity!",
      "Linear state recurrence vector advances per step via multiplying by a constant `2x2` (or `k x k`) transition matrix raised to `n - 1`.",
    ],
    whyCorrect:
      "Matrix Binary Exponentiation (`T^n`) compresses `10^18` linear recurrence transitions down to `60` small matrix multiplications.",
    distractorNotes: {
      "recursion-divide-conquer": "Fast-doubling math identities or explicit `2x2` Matrix Exponentiation solves arbitrary linear recurrences (`3+` terms) cleanly.",
      "bit-manipulation": "Exponent binary squaring operates over algebraic matrices.",
      "number-theory": "Linear recurrence over matrices rather than prime sieves or GCD.",
    },
    relatedConcepts: ["matrix binary exponentiation", "linear recurrence O(log N)"],
    completeApproach:
      "1. Build `2x2` matrix `M = [[1, 1], [1, 0]]`.\n2. Compute `M^(n - 1)` via binary squaring taking `% MOD` per term multiply.",
    timeComplexity: "O(k^3 log n)",
    spaceComplexity: "O(k^2)",
    commonTrap: "Overflowing 64-bit signed intermediate sum `(A * B + C * D)` before `% MOD` when `MOD = 10^9 + 7`? `MOD^2 ~ 10^18` fits `int64` once per term (`% MOD` after each product).",
    displayOrder: 4,
  }),

  // 14. number-theory
  buildChallenge({
    id: "pr-algo-61",
    topicSlug: "number-theory",
    topicPatternSlug: "number-theory-sieves-gcd-crt",
    correct: A.num,
    distractors: [A.math, A.rec, A.bsearch],
    correctSlot: 2,
    title: "Count Primes Below N (Sieve of Eratosthenes)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/count-primes/",
    difficulty: "medium",
    questionStyle: "complexity-driven",
    promptScenario:
      "Count strictly how many prime integers exist strictly less than `n` (`n <= 5×10^6`) inside a 1-second time limit.",
    keySignals: [
      "Trial division `O(n * sqrt(n))` (`> 10^10` ops) times out for `n = 5×10^6`.",
      "Mark multiples of primes `p <= sqrt(n)` starting from `p * p` in `O(n log log n)`.",
    ],
    whyCorrect:
      "Sieve of Eratosthenes marks composite multiples starting at `p * p` for primes up to `sqrt(n)` in near-linear `O(n log log n)` time.",
    distractorNotes: {
      "mathematical-algorithms": "Requires prime-sieve elimination rather than combinatorics or matrix exponentiation.",
      "recursion-divide-conquer": "Iterative prime multiple cancellation.",
      "binary-search-on-arrays": "Must generate primes first before querying.",
    },
    relatedConcepts: ["Sieve of Eratosthenes", "O(n log log n)"],
    completeApproach:
      "1. Boolean array `isPrime[0..n-1] = true`; mark `0, 1` false.\n2. For `p = 2..sqrt(n)` if `isPrime[p]`, mark `j = p*p, p*p+p, ... < n` false.\n3. Count true entries.",
    timeComplexity: "O(n log log n)",
    spaceComplexity: "O(n)",
    commonTrap: "Computing `p * p` in 32-bit `int` overflows silently when `p > 46340`, or returning `<= n` instead of strictly `< n`!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-62",
    topicSlug: "number-theory",
    topicPatternSlug: "number-theory-sieves-gcd-crt",
    correct: A.num,
    distractors: [A.greedy, A.bsearch, A.sorting],
    correctSlot: 3,
    title: "Four Divisors (Sqrt Divisor Factoring) & Modular Inverse",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/four-divisors/",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Sum all divisors ONLY of numbers in `nums` (`x <= 10^5`) that possess EXACTLY `4` positive divisors in O(n * sqrt(M)) or O(M log log M) sieve.",
    keySignals: [
      "An integer has EXACTLY 4 divisors iff it equals `p^3` OR `p * q` (product of two distinct primes)!",
      "Checking pairs `d <= sqrt(x)` counts matched complementary divisors `(d, x / d)`.",
    ],
    whyCorrect:
      "Number-theoretic sqrt factorization (`d` and `x/d`) or smallest-prime-factor (SPF) sieve classifies divisor counts cleanly without `O(x)` divisor scanning.",
    distractorNotes: {
      "greedy-algorithms": "Divisor structure of integers.",
      "binary-search-on-arrays": "Unsorted multiplicative structure.",
      "sorting-and-partitioning": "Per-integer prime divisor analysis.",
    },
    relatedConcepts: ["divisor symmetry sqrt(N)", "p^3 or p*q structure"],
    completeApproach:
      "1. For each `x`, loop `d = 2..floor(sqrt(x))`: if `x % d == 0`, count divisor pair `{d, x/d}` early-stopping if `> 4`.\n2. Add sum if exact count equals `4`.",
    timeComplexity: "O(n * sqrt(M))",
    spaceComplexity: "O(1)",
    commonTrap: "Counting a perfect square root `d * d == x` as TWO separate divisors breaks square numbers (`9 -> {1, 3, 9}` has 3, not 4 divisors!).",
    displayOrder: 4,
  }),

  // 15. computational-geometry
  buildChallenge({
    id: "pr-algo-63",
    topicSlug: "computational-geometry",
    topicPatternSlug: "geometry-convex-hull-sweep",
    correct: A.geom,
    distractors: [A.sorting, A.bsearch, A.greedy],
    correctSlot: 0,
    title: "Minimum Area Rectangle (Diagonal Hash Geometry)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/minimum-area-rectangle/",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Given `n <= 500` 2D integer points, find the minimum area axis-aligned rectangle formed by 4 points.",
    keySignals: [
      "Iterate pairs `(x1, y1), (x2, y2)` with `x1 != x2 && y1 != y2` serving as OPPOSITE diagonals!",
      "An axis-aligned rectangle exists iff `(x1, y2)` AND `(x2, y1)` are both inside the point set -> O(n^2) instead of O(n^4)!",
    ],
    whyCorrect:
      "Opposite-diagonal geometry reduces 4-point tuple enumeration (`O(n^4)`) directly down to O(n^2) 2-point pair checks + O(1) complement corner verification.",
    distractorNotes: {
      "sorting-and-partitioning": "2D diagonal rectangle geometry requires orthogonal corner checks beyond 1D sorting.",
      "binary-search-on-arrays": "HashSet / coordinate lookup is faster than O(n^2 log n).",
      "greedy-algorithms": "Smallest gap in x paired with y might lack corners.",
    },
    relatedConcepts: ["opposite diagonal invariant", "axis-aligned geometry"],
    completeApproach:
      "1. Encode all points into a HashSet `(x << 16) | y`.\n2. Loop pairs `(i, j)` with different x & y; if both opposing corners exist, update `minArea = min(minArea, abs(x1-x2)*abs(y1-y2))`.",
    timeComplexity: "O(n^2)",
    spaceComplexity: "O(n)",
    commonTrap: "Considering collinear horizontal/vertical point pairs (`x1 == x2` or `y1 == y2`) yields degenerate `0` area!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-64",
    topicSlug: "computational-geometry",
    topicPatternSlug: "geometry-convex-hull-sweep",
    correct: A.geom,
    distractors: [A.bsearch, A.sorting, A.math],
    correctSlot: 1,
    title: "Check If It Is a Straight Line (Cross-Product Collinearity)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/check-if-it-is-a-straight-line/",
    difficulty: "easy",
    questionStyle: "complexity-driven",
    promptScenario:
      "Determine whether all 2D integer points lie on one straight line WITHOUT division-by-zero (`x2 == x1`) or floating-point precision loss.",
    keySignals: [
      "Floating slope `dy / dx` fails on vertical lines (`dx == 0`) and suffers precision errors!",
      "2D Cross Product equality `(y1 - y0)*(xi - x0) == (yi - y0)*(x1 - x0)` uses pure exact integer multiplication!",
    ],
    whyCorrect:
      "Replacing slope division with integer cross-product checks avoids zero-division crashes on vertical lines and guarantees exact geometric collinearity.",
    distractorNotes: {
      "binary-search-on-arrays": "No search required.",
      "sorting-and-partitioning": "Collinearity holds regardless of point order relative to reference segment `(p0, p1)`.",
      "mathematical-algorithms": "Classic computational geometry orientation cross-product test `(dx * dyi == dy * dxi)`.",
    },
    relatedConcepts: ["2D integer cross product", "division-free slope check"],
    completeApproach:
      "1. Take `dx = p1[0] - p0[0]`, `dy = p1[1] - p0[1]`.\n2. For `i = 2..n-1`: verify `dx * (pi[1] - p0[1]) == dy * (pi[0] - p0[0])`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    commonTrap: "Dividing `dy / dx` throws division-by-zero exception whenever two points share identical `x`!",
    displayOrder: 4,
  }),

  // 16. string-matching-algorithms
  buildChallenge({
    id: "pr-algo-65",
    topicSlug: "string-matching-algorithms",
    topicPatternSlug: "string-matching-kmp-z-aho-suffix",
    correct: A.strmatch,
    distractors: [A.trie, A.hash, A.greedy],
    correctSlot: 2,
    title: "Multi-Pattern Dictionary Search / Stream of Characters (Aho-Corasick / Reversed Trie)",
    platform: "leetcode",
    canonicalUrl: "https://leetcode.com/problems/stream-of-characters/",
    difficulty: "hard",
    questionStyle: "data-structure-choice",
    promptScenario:
      "Given `2000` dictionary words and a `4×10^4` incoming character stream, report after EVERY letter whether ANY dictionary word matches a suffix of the stream so far.",
    keySignals: [
      "Single-word KMP times out scanning 2000 patterns per letter (`8×10^7` comparisons).",
      "Reversing words into a suffix Trie OR building an Aho-Corasick failure-link automaton matches all dictionary words concurrently in O(maxWordLen) / O(1) amortized!",
    ],
    whyCorrect:
      "Aho-Corasick failure links (or reversed-word Trie lookup bounded by max word length) resolves multi-pattern stream suffix matching without iterating over all 2000 patterns.",
    distractorNotes: {
      "tries": "Plain forward Trie loses partial mismatch continuity when streaming unless augmented with Aho-Corasick fail links OR reversed suffix lookup.",
      "hashing-frequency-counting": "Testing arbitrary distinct suffix lengths via slicing blows up allocation unless hashing or matching via automaton.",
      "greedy-algorithms": "Deterministic string pattern automaton.",
    },
    relatedConcepts: ["Aho-Corasick failure links", "reversed suffix trie"],
    completeApproach:
      "1. Insert `reverse(word)` for every word into Trie (or construct Aho-Corasick fail links).\n2. Maintain recent stream tail (capped at `maxLen`): walk reverse chars in Trie returning true at any `isEnd`.",
    timeComplexity: "O(sum|word| + Q × maxLen)",
    spaceComplexity: "O(sum|word|)",
    commonTrap: "Storing unbounded full stream strings and testing `endsWith` against 2000 words on every `query()` causes TLE.",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-66",
    topicSlug: "string-matching-algorithms",
    topicPatternSlug: "string-matching-kmp-z-aho-suffix",
    correct: A.strmatch,
    distractors: [A.hash, A.sorting, A.bsearch],
    correctSlot: 3,
    title: "Prefix Function / LPS Array Periodicity Check (Minimum String Period)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/minimum-times-a-has-to-be-repeated-such-that-b-is-a-substring-of-it--170631/1",
    difficulty: "medium",
    questionStyle: "property-signal",
    promptScenario:
      "Determine whether string `s` (`n <= 10^5`) is formed purely by repeating a shorter period substring `k >= 2` times, returning shortest period length via KMP.",
    keySignals: [
      "KMP's final value `L = lps[n - 1]` gives longest proper prefix == suffix.",
      "`p = n - L` divides `n` (`n % p == 0 && L > 0`) iff `s` consists strictly of repeated copies of `s[0..p-1]`!",
    ],
    whyCorrect:
      "KMP's LPS periodicity theorem (`p = n - lps[n - 1]`) checks exact primitive period length in linear O(n) time without enumerating divisors.",
    distractorNotes: {
      "hashing-frequency-counting": "Equal letter frequencies fail to prove periodic exact repetition (`'aabb'` != `'abab'`).",
      "sorting-and-partitioning": "Order sensitive.",
      "binary-search-on-arrays": "Exact divisor period structure.",
    },
    relatedConcepts: ["KMP periodicity theorem", "primitive period n - lps[n-1]"],
    completeApproach:
      "1. Build `lps` array of length `n`.\n2. Let `len = lps[n - 1]`, `p = n - len`.\n3. Periodic iff `len > 0 && n % p == 0` (period = `p`, else `n`).",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    commonTrap: "Checking `n % (n - lps[n - 1]) == 0` WITHOUT guarding `lps[n - 1] > 0` matches non-periodic strings like `'abc'` where `p = n` divides `n` trivially!",
    displayOrder: 4,
  }),

  // 17. advanced-range-query-algorithms
  buildChallenge({
    id: "pr-algo-67",
    topicSlug: "advanced-range-query-algorithms",
    topicPatternSlug: "advanced-range-mo-sparse-persistent",
    correct: A.advrange,
    distractors: [A.segtree, A.bsearch, A.sorting],
    correctSlot: 0,
    title: "D-query / Offline Distinct Elements in [L, R] (Mo's Algorithm)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/interesting-queries4742/1",
    difficulty: "hard",
    questionStyle: "pattern-distinction",
    promptScenario:
      "Given an immutable array (`n <= 10^5`) and `10^5` offline queries `[L, R]` asking for `count of distinct values` (or count appearing >= k times), solve cleanly without complex Persistent Segment Trees.",
    keySignals: [
      "Immutable array + OFFLINE queries `[L, R]` + easy `add(x)`/`remove(x)` incremental frequency state (but non-mergeable in plain SegTree/Sparse Table!).",
      "Sort queries by `(L / blockSize, R)` (`blockSize ~ sqrt(n)`) so pointer shifts stay bounded to `O((N + Q) * sqrt(N))`!",
    ],
    whyCorrect:
      "Mo's Square-Root Query Sorting reorders offline `[L, R]` queries into Hilbert / `L/sqrt(N)` blocks so expanding/shrinking a single sliding pointer state resolves all `10^5` distinct-count queries efficiently.",
    distractorNotes: {
      "segment-trees-and-fenwick-trees": "Plain Segment Tree cannot merge distinct counts directly (`dist(L) + dist(R)` double-counts shared values!) unless augmented offline by last-seen-index sweep or persistence.",
      "binary-search-on-arrays": "Cannot count distinct elements inside arbitrary unsortable `[L, R]` intervals.",
      "sorting-and-partitioning": "Sorting array elements destroys `[L, R]` index ranges; Mo's specifically sorts QUERIES by sqrt blocks.",
    },
    relatedConcepts: ["Mo's square-root blocking", "offline pointer sliding"],
    completeApproach:
      "1. Set `B = sqrt(n)`; sort queries by `(l / B, (l/B) & 1 ? -r : r)` (odd-even wave optimization).\n2. Maintain `[curL, curR]` updating `freq[val]` incrementally on `add`/`remove`.",
    timeComplexity: "O((N + Q) * sqrt(N))",
    spaceComplexity: "O(N + Q)",
    commonTrap: "Moving pointers by contracting BEFORE expanding (`while curL > l remove` first) can drive element frequency temporarily negative if `curR < curL`!",
    displayOrder: 3,
  }),
  buildChallenge({
    id: "pr-algo-68",
    topicSlug: "advanced-range-query-algorithms",
    topicPatternSlug: "advanced-range-mo-sparse-persistent",
    correct: A.advrange,
    distractors: [A.segtree, A.heap, A.bst],
    correctSlot: 1,
    title: "K-th Smallest Number in Range [L, R] (Persistent Segment Tree / Merge Sort Tree)",
    platform: "geeksforgeeks",
    canonicalUrl: "https://www.geeksforgeeks.org/problems/kth-smallest-element-in-a-given-range/1",
    difficulty: "hard",
    questionStyle: "complexity-driven",
    promptScenario:
      "Preprocess static array `nums` (`n <= 10^5`) to answer `10^5` ONLINE queries `kthSmallest(L, R, k)` in O(log n) per query without sorting `[L..R]` per query.",
    keySignals: [
      "Version `root[r]` holds value-frequency Segment Tree over prefix `[1..r]`; prefix subtraction `node(R).leftCount - node(L-1).leftCount` counts how many items in `[L, R]` fall in the left value half!",
      "Each new array element shares unchanged nodes and only allocates `O(log n)` fresh path nodes!",
    ],
    whyCorrect:
      "Persistent (Path-Copying) Value Segment Trees let you binary-walk `root[R] - root[L - 1]` simultaneously down sorted value halves, pinpointing exact online `k`-th smallest in O(log n) per query.",
    distractorNotes: {
      "segment-trees-and-fenwick-trees": "A single plain Segment Tree cannot isolate prefix `[L..R]` without storing `N` independent value trees (`O(N^2)` MLE) unless made Persistent!",
      "heaps-and-priority-queues": "Extracting `k` items costs O(R - L) per query.",
      "binary-search-tree-operations-validation": "Doesn't support arbitrary index-window subtraction `[L..R]` without O(log^2 N) Merge-Sort-Tree binary search.",
    },
    relatedConcepts: ["persistent segment tree", "prefix version subtraction"],
    completeApproach:
      "1. Coordinate-compress values `1..M`; build empty base tree `root[0]`.\n2. Clone `root[i]` from `root[i-1]` copying only `O(log M)` ancestors of `rank(nums[i])`.\n3. Query `kth(root[L-1], root[R], 1, M, k)` comparing `leftDiff = tree[R.left].cnt - tree[L.left].cnt`.",
    timeComplexity: "O((N + Q) log N)",
    spaceComplexity: "O(N log N)",
    commonTrap: "Updating nodes in-place instead of allocating fresh path nodes destroys earlier prefix versions `root[0..i-1]`!",
    displayOrder: 4,
  }),
];
