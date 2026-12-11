import type { Pattern, Topic, TopicPattern } from "@/domain/types";

export const SEED_TOPICS: Topic[] = [
  // A. Data Structures (13)
  { id: "t-arrays", slug: "arrays", name: "Arrays", category: "data_structure", summary: "Contiguous linear sequences, index arithmetic, in-place partitioning, and range invariants.", displayOrder: 1 },
  { id: "t-strings", slug: "strings", name: "Strings", category: "data_structure", summary: "Character sequences, frequency maps, palindromic structure, and substring invariants.", displayOrder: 2 },
  { id: "t-linked-lists", slug: "linked-lists", name: "Linked Lists", category: "data_structure", summary: "Pointer-linked nodes, in-place rewiring, cycle invariants, and dummy-head techniques.", displayOrder: 3 },
  { id: "t-stacks", slug: "stacks", name: "Stacks", category: "data_structure", summary: "LIFO state management, expression evaluation, and monotonic boundary tracking.", displayOrder: 4 },
  { id: "t-queues", slug: "queues", name: "Queues", category: "data_structure", summary: "FIFO scheduling, level-order buffering, and sliding-window monotonic deques.", displayOrder: 5 },
  { id: "t-hash-tables", slug: "hash-tables-and-hashing", name: "Hash Tables and Hashing", category: "data_structure", summary: "Constant-time lookup, complement indexing, frequency counting, and rolling hashes.", displayOrder: 6 },
  { id: "t-trees", slug: "trees", name: "Trees", category: "data_structure", summary: "Hierarchical acyclic graphs, subtree aggregation, LCA, and recursive state passing.", displayOrder: 7 },
  { id: "t-bst", slug: "binary-search-trees", name: "Binary Search Trees", category: "data_structure", summary: "Ordered tree invariants, inorder successor/predecessor, and range pruning.", displayOrder: 8 },
  { id: "t-heaps", slug: "heaps-and-priority-queues", name: "Heaps and Priority Queues", category: "data_structure", summary: "Dynamic extremum queries, top-K selection, and K-way merging.", displayOrder: 9 },
  { id: "t-tries", slug: "tries", name: "Tries", category: "data_structure", summary: "Prefix trees for dictionary matching, autocomplete, and bitwise XOR maximization.", displayOrder: 10 },
  { id: "t-graphs", slug: "graphs", name: "Graphs", category: "data_structure", summary: "Vertices and edges, connectivity, shortest paths, topological order, and cycles.", displayOrder: 11 },
  { id: "t-dsu", slug: "disjoint-set-union", name: "Disjoint Set Union", category: "data_structure", summary: "Near-constant dynamic connectivity with path compression and union by rank.", displayOrder: 12 },
  { id: "t-segtree", slug: "segment-trees-and-fenwick-trees", name: "Segment Trees and Fenwick Trees", category: "data_structure", summary: "Logarithmic point updates and range aggregate queries over mutable arrays.", displayOrder: 13 },

  // B. Algorithms and Problem-Solving Paradigms (12)
  { id: "t-binary-search", slug: "searching-and-binary-search", name: "Searching and Binary Search", category: "algorithm", summary: "Monotonic predicate bisection over indices, rotated spaces, and answer domains.", displayOrder: 14 },
  { id: "t-sorting", slug: "sorting-algorithms", name: "Sorting Algorithms", category: "algorithm", summary: "Comparison and linear-time ordering, custom comparators, and inversion counting.", displayOrder: 15 },
  { id: "t-recursion", slug: "recursion", name: "Recursion", category: "algorithm", summary: "Self-similar problem decomposition, base cases, and call-stack state.", displayOrder: 16 },
  { id: "t-backtracking", slug: "backtracking", name: "Backtracking", category: "algorithm", summary: "Constraint-pruned search over permutations, combinations, and decision trees.", displayOrder: 17 },
  { id: "t-greedy", slug: "greedy-algorithms", name: "Greedy Algorithms", category: "algorithm", summary: "Exchange-argument optimal local choices, interval scheduling, and matroid structure.", displayOrder: 18 },
  { id: "t-dp", slug: "dynamic-programming", name: "Dynamic Programming", category: "algorithm", summary: "Overlapping subproblems, state transitions, memoization, and space-optimized tabulation.", displayOrder: 19 },
  { id: "t-bit", slug: "bit-manipulation", name: "Bit Manipulation", category: "algorithm", summary: "Bitwise masks, parity invariants, subset enumeration, and XOR algebra.", displayOrder: 20 },
  { id: "t-math", slug: "mathematical-algorithms", name: "Mathematical Algorithms", category: "algorithm", summary: "Combinatorics, modular arithmetic, pigeonhole reasoning, and invariants.", displayOrder: 21 },
  { id: "t-number-theory", slug: "number-theory", name: "Number Theory", category: "algorithm", summary: "GCD/Euclidean algorithm, prime sieves, factorization, and modular inverses.", displayOrder: 22 },
  { id: "t-string-matching", slug: "string-matching-algorithms", name: "String Matching Algorithms", category: "algorithm", summary: "Linear-time pattern search using KMP prefix functions and Z-arrays.", displayOrder: 23 },
  { id: "t-geometry", slug: "computational-geometry", name: "Computational Geometry", category: "algorithm", summary: "Cross products, orientation tests, convex hulls, and sweep-line intersections.", displayOrder: 24 },
  { id: "t-adv-range", slug: "advanced-range-query-algorithms", name: "Advanced Range Query Algorithms", category: "algorithm", summary: "Sparse tables, Mo's algorithm, lazy propagation, and offline query batching.", displayOrder: 25 },
];

export const SEED_PATTERNS: Pattern[] = [
  { id: "p-two-pointers", slug: "two-pointers", name: "Two Pointers", shortDescription: "Coordinated dual-index or dual-reference traversal eliminating redundant nested scans." },
  { id: "p-sliding-window", slug: "sliding-window", name: "Sliding Window", shortDescription: "Dynamic contiguous range maintaining an invariant as right expands and left contracts." },
  { id: "p-fast-slow", slug: "fast-and-slow-pointers", name: "Fast and Slow Pointers", shortDescription: "Two-speed traversal for cycle detection, midpoint discovery, and loop entry." },
  { id: "p-monotonic-stack", slug: "monotonic-stack", name: "Monotonic Stack", shortDescription: "Stack maintaining strictly increasing or decreasing order to resolve next/previous greater or smaller elements in O(N)." },
  { id: "p-bs-classic", slug: "binary-search-classic", name: "Classic Binary Search", shortDescription: "Exact target lookup in a sorted array by halving the search interval." },
  { id: "p-bs-bounds", slug: "binary-search-bounds", name: "Lower & Upper Bound", shortDescription: "Finding the first or last index satisfying a sorted condition (with duplicates)." },
  { id: "p-bs-rotated", slug: "binary-search-rotated", name: "Search in Rotated Array", shortDescription: "Identifying the sorted half at each step to bisect rotated sorted arrays." },
  { id: "p-bs-answer", slug: "binary-search-on-answer", name: "Binary Search on Answer", shortDescription: "Bisecting a monotonic feasibility predicate over the answer space rather than an array." },
  { id: "p-dfs", slug: "depth-first-search", name: "Depth-First Search (DFS)", shortDescription: "Recursive or stack-driven deep exploration for components, paths, cycles, and subtree DP." },
  { id: "p-bfs", slug: "breadth-first-search", name: "Breadth-First Search (BFS)", shortDescription: "Level-by-level queue traversal for unweighted shortest paths and multi-source propagation." },
  { id: "p-1d-dp", slug: "1d-dynamic-programming", name: "1D Dynamic Programming", shortDescription: "Linear state recurrence where dp[i] depends on a bounded set of prior states." },
];

export const SEED_TOPIC_PATTERNS: TopicPattern[] = [
  {
    id: "tp-arrays-two-pointers",
    topicId: "t-arrays",
    patternId: "p-two-pointers",
    slug: "two-pointers",
    introduction:
      "In arrays, Two Pointers replaces an O(N²) nested loop with two coordinated indices—either converging from opposite ends of a sorted array or advancing in the same direction to partition elements in-place.",
    detailedExplanation:
      "When an array is sorted (or has a monotonic property between indices), moving the left pointer rightward strictly increases values while moving the right pointer leftward strictly decreases them. This allows us to discard entire rows/columns of the pair search space in O(1) per step. In-place partitioning variants (like Dutch National Flag or write-pointer compaction) use one read pointer and one write boundary to achieve O(1) auxiliary space.",
    howItWorks:
      "Initialize two indices (`left = 0`, `right = n - 1` for converging, or `slow = 0, fast = 0` for partitioning). At each step, evaluate the invariant (e.g., `nums[left] + nums[right]`). Based on whether the current state overshoots or undershoots the target, advance only the pointer that moves toward feasibility.",
    whenToUse:
      "Use when the array is sorted (or can be sorted without losing required index order), when searching for pairs/triplets summing to a target, or when removing/partitioning elements in-place.",
    recognitionClues: [
      "Input array is already sorted or sorting does not break the problem output.",
      "Problem asks for a pair, triplet, or container boundary maximizing/minimizing a monotonic quantity.",
      "Requirement explicitly asks for O(1) extra space in-place array modification.",
    ],
    problemKeywords: ["sorted array", "pair sum", "triplet", "in-place", "O(1) space", "container", "remove duplicates"],
    visualDryRun:
      "nums = [2, 7, 11, 15], target = 9\nStep 1: L=0 (2), R=3 (15) -> 2+15 = 17 > 9 -> decrement R\nStep 2: L=0 (2), R=2 (11) -> 2+11 = 13 > 9 -> decrement R\nStep 3: L=0 (2), R=1 (7)  -> 2+7  = 9 == target -> return [0, 1]",
    stepByStepAlgorithm: [
      "Sort the array if order is not fixed and sorting helps establish monotonicity.",
      "Initialize `left = 0` and `right = n - 1`.",
      "While `left < right`, compute the current pair/boundary metric.",
      "If metric matches target, record answer and advance both pointers (skipping duplicates if unique tuples are required).",
      "If metric is too small, increment `left`; if too large, decrement `right`.",
    ],
    cppTemplate: `vector<int> twoSumSorted(const vector<int>& nums, int target) {
    int left = 0, right = (int)nums.size() - 1;
    while (left < right) {
        long long sum = 1LL * nums[left] + nums[right];
        if (sum == target) return {left, right};
        if (sum < target) ++left;
        else --right;
    }
    return {};
}`,
    timeComplexity: "O(N) after sorting (or O(N log N) if sorting is required)",
    spaceComplexity: "O(1) auxiliary space",
    commonMistakes: [
      "Using `left <= right` when two distinct indices are required, causing an element to pair with itself.",
      "Forgetting to skip duplicate values in 3Sum/4Sum after finding a valid tuple.",
      "Integer overflow when summing two large integers (use `long long` in C++).",
    ],
    relatedPatternIds: ["p-sliding-window", "p-bs-answer"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 1,
  },
  {
    id: "tp-arrays-sliding-window",
    topicId: "t-arrays",
    patternId: "p-sliding-window",
    slug: "sliding-window",
    introduction:
      "Sliding Window maintains a dynamic contiguous subarray `[left, right]` that expands to include new elements and contracts from the left whenever a constraint is violated.",
    detailedExplanation:
      "Instead of recomputing sums, counts, or maxima from scratch for every subarray, Sliding Window updates a running state incrementally as each element enters on the right and leaves on the left. Because `left` and `right` only move forward, each element enters and leaves the window at most once, yielding O(N) total work.",
    howItWorks:
      "Expand `right` from `0` to `n - 1`, incorporating `nums[right]` into the window state. While the window violates the problem constraint (or meets it for minimum-length problems), update the answer if valid and shrink from `left`.",
    whenToUse:
      "Use for contiguous subarray problems with non-negative values or monotonic constraints (e.g., at most K distinct elements, sum >= target with positive numbers, fixed-size window averages).",
    recognitionClues: [
      "Problem explicitly asks for a contiguous subarray (not subsequence).",
      "All numbers are positive (or constraint is monotonic under window expansion/contraction).",
      "Asks for longest/shortest/count of subarrays satisfying a threshold.",
    ],
    problemKeywords: ["contiguous subarray", "at most K", "window", "longest subarray", "minimum size subarray"],
    visualDryRun:
      "nums = [2, 3, 1, 2, 4, 3], target = 7 (min length)\n[2,3,1,2] sum=8 >= 7 -> len=4, shrink left -> [3,1,2] sum=6 < 7\nExpand right -> [3,1,2,4] sum=10 >= 7 -> shrink -> [1,2,4] sum=7 -> len=3\nExpand right -> [2,4,3] -> shrink -> [4,3] sum=7 -> len=2 (answer)",
    stepByStepAlgorithm: [
      "Initialize `left = 0` and window state (e.g., `runningSum = 0`, `freq` map).",
      "Loop `right` from `0` to `n - 1` and add `nums[right]` to window state.",
      "While window condition requires shrinking, update best answer (for min-window) and remove `nums[left++]`.",
      "Update best answer outside the while loop for max-window problems.",
    ],
    cppTemplate: `int minSubArrayLen(int target, const vector<int>& nums) {
    int left = 0, best = INT_MAX;
    long long sum = 0;
    for (int right = 0; right < (int)nums.size(); ++right) {
        sum += nums[right];
        while (sum >= target) {
            best = min(best, right - left + 1);
            sum -= nums[left++];
        }
    }
    return best == INT_MAX ? 0 : best;
}`,
    timeComplexity: "O(N) amortized",
    spaceComplexity: "O(1) for numeric sum, O(K) if tracking distinct elements",
    commonMistakes: [
      "Applying standard two-pointer sliding window to arrays containing negative numbers where sum is non-monotonic (use prefix sums + hash map or monotonic deque instead).",
      "Updating the answer before shrinking when solving minimum-length window problems, or after invalidation for maximum-length problems.",
    ],
    relatedPatternIds: ["p-two-pointers", "p-monotonic-stack"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 2,
  },
  {
    id: "tp-strings-two-pointers",
    topicId: "t-strings",
    patternId: "p-two-pointers",
    slug: "two-pointers",
    introduction:
      "In strings, Two Pointers typically compares characters symmetrically from both ends (palindromes, reversals) or aligns two strings/subsequences in a single linear pass.",
    detailedExplanation:
      "Unlike numerical arrays where Two Pointers relies on sorted order, string Two Pointers most often exploits symmetry (`s[left] == s[right]`), character filtering (skipping non-alphanumeric characters), or greedy subsequence matching (`i` in `s`, `j` in `t`).",
    howItWorks:
      "Place pointers at `0` and `n - 1` for palindrome/reversal checks, or at the start of two strings `s` and `t` for subsequence/merge verification. Advance pointers conditionally based on character equality or skip rules.",
    whenToUse:
      "Use for palindrome verification (with at most K deletions), reversing words/vowels in-place, or checking if one string is a subsequence of another.",
    recognitionClues: [
      "Palindrome check or near-palindrome (delete at most 1 char).",
      "Comparing characters from both ends or matching characters in order across two strings.",
    ],
    problemKeywords: ["palindrome", "subsequence", "reverse", "valid", "alphanumeric", "in-place"],
    visualDryRun:
      "s = 'abca' (valid palindrome with at most 1 deletion)\nL=0 ('a'), R=3 ('a') -> match -> L=1, R=2\nL=1 ('b'), R=2 ('c') -> mismatch -> test skip L ('c'=='c' true) or skip R ('b'=='b' true)",
    stepByStepAlgorithm: [
      "Initialize `left = 0`, `right = s.size() - 1`.",
      "Skip ignored characters if problem specifies filtering.",
      "Compare `s[left]` and `s[right]`; on mismatch either return false or branch on allowed deletion.",
      "Move `left++` and `right--` until pointers cross.",
    ],
    cppTemplate: `bool isPalindromeRange(const string& s, int l, int r) {
    while (l < r) {
        if (s[l++] != s[r--]) return false;
    }
    return true;
}`,
    timeComplexity: "O(N)",
    spaceComplexity: "O(1)",
    commonMistakes: [
      "Trying only one side on a mismatch in 'Valid Palindrome II' instead of checking both `(l+1, r)` and `(l, r-1)`.",
      "Not guarding inner skip-while loops with `l < r`.",
    ],
    relatedPatternIds: ["p-sliding-window"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 1,
  },
  {
    id: "tp-strings-sliding-window",
    topicId: "t-strings",
    patternId: "p-sliding-window",
    slug: "sliding-window",
    introduction:
      "String Sliding Window tracks character frequencies inside a contiguous substring `[left, right]` to solve substring uniqueness, anagram, and minimum-cover problems in linear time.",
    detailedExplanation:
      "Because ASCII/lowercase alphabets have a fixed small size (26 or 128), maintaining a frequency array `cnt[26]` and a counter of satisfied/distinct characters allows O(1) validity checks as the window slides.",
    howItWorks:
      "Maintain `freq` (or `need`/`have` counters). Expand `right` to include `s[right]`. Whenever the window becomes invalid (e.g. duplicate char or > K replacements needed), shrink `left` until valid again.",
    whenToUse:
      "Use for longest substring without repeating characters, permutation/anagram in string, or minimum window substring.",
    recognitionClues: [
      "Asks for a contiguous substring (not subsequence) meeting a character frequency condition.",
      "Mentions anagrams, permutations of a pattern, or at most K distinct characters.",
    ],
    problemKeywords: ["substring", "distinct characters", "anagram", "permutation", "repeating characters", "minimum window"],
    visualDryRun:
      "s = 'abcabcbb' (longest unique substring)\n[a] -> len 1 | [ab] -> 2 | [abc] -> 3\nNext 'a' at idx 3 collides -> shrink left past old 'a' -> [bca] -> len 3",
    stepByStepAlgorithm: [
      "Create a fixed-size frequency array `int freq[128] = {0}`.",
      "Expand `right` and increment `freq[s[right]]`.",
      "While constraint is violated, decrement `freq[s[left]]` and advance `left`.",
      "Record `max(ans, right - left + 1)`.",
    ],
    cppTemplate: `int lengthOfLongestSubstring(const string& s) {
    vector<int> last(128, -1);
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); ++right) {
        if (last[s[right]] >= left) {
            left = last[s[right]] + 1;
        }
        last[s[right]] = right;
        best = max(best, right - left + 1);
    }
    return best;
}`,
    timeComplexity: "O(N)",
    spaceComplexity: "O(1) (fixed alphabet size 128)",
    commonMistakes: [
      "Moving `left` backward when using a `lastSeen` map without checking `lastSeen[ch] >= left`.",
      "Using `unordered_map<char, int>` when a stack-allocated `int[128]` array is faster and cleaner.",
    ],
    relatedPatternIds: ["p-two-pointers"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 2,
  },
  {
    id: "tp-ll-two-pointers",
    topicId: "t-linked-lists",
    patternId: "p-two-pointers",
    slug: "two-pointers",
    introduction:
      "In Linked Lists, Two Pointers solves offset-based and structural problems (like K-th node from end, intersection of two lists, or merging) without knowing the list length in advance.",
    detailedExplanation:
      "Without random access, we cannot index `n - k`. Instead, advancing a `lead` pointer `k` steps ahead creates a fixed gap between `lead` and `trail`. Moving both at 1x speed places `trail` at the exact target when `lead` reaches `nullptr`.",
    howItWorks:
      "Use a dummy head node to unify head-removal edge cases. Position two pointers with the required offset (or on two different lists for intersection/merge), then advance them together.",
    whenToUse:
      "Use for removing the N-th node from the end in one pass, finding the intersection node of two lists, or partitioning/merging sorted lists.",
    recognitionClues: [
      "Single-pass requirement on a singly linked list.",
      "Offset from the tail or comparing two lists of unequal lengths.",
    ],
    problemKeywords: ["linked list", "one pass", "nth from end", "intersection", "merge"],
    visualDryRun:
      "List: 1->2->3->4->5, remove 2nd from end\nDummy->1->2->3->4->5\nAdvance fast 2 steps to node 2. Move slow & fast together until fast->next == null.\nSlow stops at 3; rewire slow->next = slow->next->next (skips 4).",
    stepByStepAlgorithm: [
      "Create `ListNode dummy(0, head)` to simplify head deletion.",
      "Advance `fast` pointer `n` steps ahead of `slow`.",
      "Move both `slow` and `fast` one step at a time until `fast->next == nullptr`.",
      "Rewire `slow->next = slow->next->next` and return `dummy.next`.",
    ],
    cppTemplate: `ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0, head);
    ListNode *slow = &dummy, *fast = &dummy;
    for (int i = 0; i < n; ++i) fast = fast->next;
    while (fast->next) {
        slow = slow->next;
        fast = fast->next;
    }
    slow->next = slow->next->next;
    return dummy.next;
}`,
    timeComplexity: "O(N)",
    spaceComplexity: "O(1)",
    commonMistakes: [
      "Forgetting a dummy node, causing null-pointer crashes when the head itself must be removed.",
      "Off-by-one between stopping at `fast != nullptr` vs `fast->next != nullptr`.",
    ],
    relatedPatternIds: ["p-fast-slow"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 1,
  },
  {
    id: "tp-ll-fast-slow",
    topicId: "t-linked-lists",
    patternId: "p-fast-slow",
    slug: "fast-and-slow-pointers",
    introduction:
      "Fast and Slow Pointers (Floyd's Tortoise and Hare) uses two pointers moving at 1x and 2x speeds to detect cycles, locate cycle entry points, and find list midpoints in O(1) space.",
    detailedExplanation:
      "If a list has no cycle, `fast` reaches `nullptr` when `slow` is at the exact midpoint. If a cycle exists, `fast` gains 1 node per step on `slow` inside the cycle and is guaranteed to meet `slow` before completing a full lap.",
    howItWorks:
      "Initialize `slow = head`, `fast = head`. Loop while `fast && fast->next`, advancing `slow = slow->next` and `fast = fast->next->next`. If `slow == fast`, a cycle exists.",
    whenToUse:
      "Use for cycle detection, cycle start node, middle of linked list, or palindrome linked list (split at mid + reverse second half).",
    recognitionClues: [
      "Mentions cycle/loop in a linked list or functional graph.",
      "Asks for the middle node or O(1) space without modifying node values.",
    ],
    problemKeywords: ["cycle", "loop", "middle node", "O(1) space", "happy number", "duplicate number"],
    visualDryRun:
      "1 -> 2 -> 3 -> 4 -> 5 -> (back to 3)\nStep 0: S=1, F=1 | Step 1: S=2, F=3 | Step 2: S=3, F=5 | Step 3: S=4, F=4 (Meet!)\nReset S=1, move S & F at 1x: S=2,F=5 -> S=3,F=3 (Cycle entry = 3).",
    stepByStepAlgorithm: [
      "Initialize `slow = head`, `fast = head`.",
      "Advance `slow` by 1 and `fast` by 2 while `fast && fast->next`.",
      "If `slow == fast`, reset `slow = head` and advance both by 1 to find cycle entry.",
    ],
    cppTemplate: `ListNode* detectCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            slow = head;
            while (slow != fast) {
                slow = slow->next;
                fast = fast->next;
            }
            return slow;
        }
    }
    return nullptr;
}`,
    timeComplexity: "O(N)",
    spaceComplexity: "O(1)",
    commonMistakes: [
      "Checking `fast->next` before checking `fast != nullptr`.",
      "Starting `fast = head->next` when finding cycle entry (breaks the distance invariant for Floyd's phase 2).",
    ],
    relatedPatternIds: ["p-two-pointers"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 2,
  },
  {
    id: "tp-stacks-monotonic-stack",
    topicId: "t-stacks",
    patternId: "p-monotonic-stack",
    slug: "monotonic-stack",
    introduction:
      "A Monotonic Stack maintains elements in strictly increasing or decreasing order so every element is pushed and popped at most once, resolving Next Greater / Previous Smaller boundaries in O(N).",
    detailedExplanation:
      "Whenever a new element breaks the stack's monotonic order, popping elements from the top reveals the exact nearest boundary for each popped item. Storing indices instead of values lets you compute both distance (span/width) and value comparisons.",
    howItWorks:
      "Iterate through the array. While the stack is non-empty and the current element violates monotonicity against `st.top()`, pop the top and record `i` as its boundary. Then push `i`.",
    whenToUse:
      "Use for Next Greater Element, Daily Temperatures, Largest Rectangle in Histogram, or sum of subarray minimums.",
    recognitionClues: [
      "Asks for the nearest larger or smaller element to the left or right.",
      "Requires computing maximum rectangle/area bounded by bar heights.",
    ],
    problemKeywords: ["next greater", "nearest smaller", "histogram", "stock span", "warmer temperature"],
    visualDryRun:
      "temps = [73, 74, 75, 71, 69, 72]\nPush 73 -> 74 pops 73 (wait=1) -> 75 pops 74 (wait=1)\nPush 71, 69 -> 72 pops 69 (wait=1) and 71 (wait=2).",
    stepByStepAlgorithm: [
      "Initialize an empty stack of indices and an answer array.",
      "For each index `i`, while `!st.empty()` and `nums[i]` beats `nums[st.top()]`, pop `idx` and set `ans[idx] = i - idx`.",
      "Push `i` onto the stack.",
    ],
    cppTemplate: `vector<int> nextGreaterIndices(const vector<int>& nums) {
    int n = nums.size();
    vector<int> ans(n, -1);
    stack<int> st;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && nums[i] > nums[st.top()]) {
            ans[st.top()] = i;
            st.pop();
        }
        st.push(i);
    }
    return ans;
}`,
    timeComplexity: "O(N) amortized",
    spaceComplexity: "O(N)",
    commonMistakes: [
      "Pushing values instead of indices when distance or width is needed.",
      "Using `>=` vs `>` inconsistently when duplicates exist in subarray-min/max problems (causes double counting).",
    ],
    relatedPatternIds: ["p-sliding-window"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 1,
  },
  {
    id: "tp-bs-classic",
    topicId: "t-binary-search",
    patternId: "p-bs-classic",
    slug: "binary-search-classic",
    introduction:
      "Classic Binary Search finds an exact target value in a sorted array in O(log N) time by halving the search interval on every comparison.",
    detailedExplanation:
      "Because the array is sorted, comparing the middle element against the target eliminates either the entire left half or the entire right half in O(1).",
    howItWorks:
      "Maintain inclusive bounds [low, high]. Compute mid = low + (high - low) / 2. Return mid on match, or shrink to [mid + 1, high] / [low, mid - 1].",
    whenToUse: "Use when searching for an exact value in a sorted random-access array.",
    recognitionClues: [
      "Sorted array with O(log N) expected time.",
      "Exact target match (or insert position).",
    ],
    problemKeywords: ["sorted array", "find target", "O(log n)"],
    visualDryRun: "nums = [1, 3, 5, 7, 9], target = 7 -> mid=2 (5 < 7) -> mid=3 (7 == 7).",
    stepByStepAlgorithm: [
      "Set low = 0, high = n - 1.",
      "While low <= high, check mid = low + (high - low) / 2.",
      "Adjust low or high based on comparison.",
    ],
    cppTemplate: `int binarySearch(const vector<int>& nums, int target) {
    int low = 0, high = (int)nums.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    timeComplexity: "O(log N)",
    spaceComplexity: "O(1)",
    commonMistakes: ["Using (low + high) / 2 which can overflow 32-bit int."],
    relatedPatternIds: ["p-bs-bounds", "p-bs-answer"],
    targetLeetcodeCount: 8,
    targetCodeforcesCount: 4,
    displayOrder: 1,
  },
  {
    id: "tp-bs-bounds",
    topicId: "t-binary-search",
    patternId: "p-bs-bounds",
    slug: "binary-search-bounds",
    introduction:
      "Lower and Upper Bound find the first or last position where a sorted condition holds, handling duplicate values cleanly.",
    detailedExplanation:
      "Instead of stopping on the first match, we record the candidate and keep shrinking toward the left (lower bound) or right (upper bound) boundary.",
    howItWorks:
      "Use [low, high) half-open bounds or store ans = mid and continue narrowing toward the desired boundary.",
    whenToUse: "Use when finding first/last occurrence, count of duplicates, or insertion index.",
    recognitionClues: [
      "First or last position in sorted array with duplicates.",
      "Count occurrences of target in O(log N).",
    ],
    problemKeywords: ["first position", "last position", "lower_bound", "upper_bound"],
    visualDryRun: "nums = [1, 2, 2, 2, 5], target = 2 -> lower=1, upper=4.",
    stepByStepAlgorithm: [
      "Set low = 0, high = n.",
      "While low < high, if nums[mid] >= target set high = mid else low = mid + 1.",
      "Return low.",
    ],
    cppTemplate: `int lowerBoundIdx(const vector<int>& nums, int target) {
    int low = 0, high = (int)nums.size();
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] >= target) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    timeComplexity: "O(log N)",
    spaceComplexity: "O(1)",
    commonMistakes: ["Returning right away on match instead of continuing to the boundary."],
    relatedPatternIds: ["p-bs-classic", "p-bs-answer"],
    targetLeetcodeCount: 8,
    targetCodeforcesCount: 4,
    displayOrder: 2,
  },
  {
    id: "tp-bs-rotated",
    topicId: "t-binary-search",
    patternId: "p-bs-rotated",
    slug: "binary-search-rotated",
    introduction:
      "Search in Rotated Array identifies which half of a rotated sorted array is still sorted at each step to discard half the array in O(log N).",
    detailedExplanation:
      "In a rotated sorted array, at least one of [low, mid] or [mid, high] is strictly sorted. Checking whether target falls inside the sorted half tells us which half to keep.",
    howItWorks:
      "Compare nums[low] <= nums[mid] to see if left half is sorted, then check if target lies in [nums[low], nums[mid]].",
    whenToUse: "Use on sorted arrays shifted/rotated at an unknown pivot, or finding the minimum in a rotated array.",
    recognitionClues: [
      "Array was sorted then rotated at an unknown pivot.",
      "O(log N) expected time.",
    ],
    problemKeywords: ["rotated sorted array", "pivot", "find minimum"],
    visualDryRun: "nums = [4, 5, 6, 7, 0, 1, 2], target = 0 -> left sorted [4..7], 0 not in [4..7] -> go right.",
    stepByStepAlgorithm: [
      "Check if nums[mid] == target.",
      "Determine which half is sorted.",
      "Check if target is within the sorted half's range and discard the other half.",
    ],
    cppTemplate: `int searchRotated(const vector<int>& nums, int target) {
    int low = 0, high = (int)nums.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[low] <= nums[mid]) {
            if (nums[low] <= target && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}`,
    timeComplexity: "O(log N)",
    spaceComplexity: "O(1)",
    commonMistakes: ["Forgetting <= when checking nums[low] <= nums[mid] for 2-element subarrays."],
    relatedPatternIds: ["p-bs-classic", "p-bs-bounds"],
    targetLeetcodeCount: 8,
    targetCodeforcesCount: 4,
    displayOrder: 3,
  },
  {
    id: "tp-bs-answer",
    topicId: "t-binary-search",
    patternId: "p-bs-answer",
    slug: "binary-search-on-answer",
    introduction:
      "Binary Search on Answer converts an optimization problem ('find minimum X such that condition holds') into a monotonic feasibility check over a bounded numeric range.",
    detailedExplanation:
      "Even when the input array is unsorted, the answer space `[low, high]` often exhibits a clean `false, false, ..., true, true` transition. Checking `canAchieve(mid)` in O(N) and bisecting `O(log(Range))` times solves complex allocation and scheduling problems in O(N log(Range)).",
    howItWorks:
      "Identify the tightest `low` and `high` bounds for the answer. Write a greedy `feasible(mid)` predicate. Binary search for the first `true` (minimization) or last `true` (maximization).",
    whenToUse:
      "Use when asked to 'minimize the maximum' or 'maximize the minimum' capacity, speed, or distance.",
    recognitionClues: [
      "Phrases like 'minimum capacity to ship within D days' or 'maximize minimum distance'.",
      "Checking whether a fixed value `X` works is much easier than directly computing optimal `X`.",
    ],
    problemKeywords: ["minimize maximum", "maximize minimum", "K days", "capacity", "eating speed", "allocate"],
    visualDryRun:
      "piles = [3, 6, 7, 11], h = 8 -> speed range [1, 11]\nmid=6 -> hours=1+1+2+2=6 <= 8 (feasible, try smaller)\nmid=3 -> hours=1+2+3+4=10 > 8 (too slow)\nConverges to speed = 4.",
    stepByStepAlgorithm: [
      "Define `low` and `high` covering all possible valid answers.",
      "Implement `bool feasible(long long mid)` greedily.",
      "While `low < high`, test `mid = low + (high - low) / 2` and shrink the half that cannot improve.",
      "Return `low`.",
    ],
    cppTemplate: `long long minFeasible(long long low, long long high, auto feasible) {
    while (low < high) {
        long long mid = low + (high - low) / 2;
        if (feasible(mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    timeComplexity: "O(N log(High - Low))",
    spaceComplexity: "O(1)",
    commonMistakes: [
      "Setting `high` too small (e.g., max element instead of sum of elements for partition problems).",
      "Integer overflow in `mid = (low + high) / 2` or inside `feasible(mid)`.",
    ],
    relatedPatternIds: ["p-two-pointers"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 1,
  },
  {
    id: "tp-trees-dfs",
    topicId: "t-trees",
    patternId: "p-dfs",
    slug: "depth-first-search",
    introduction:
      "Tree DFS traverses each node recursively (preorder, inorder, or postorder) to aggregate subtree properties bottom-up or propagate path state top-down.",
    detailedExplanation:
      "Because trees are acyclic, DFS never needs a `visited` set. Postorder DFS (`left`, `right`, then `root`) is the backbone of tree DP and structural queries like height, diameter, and LCA.",
    howItWorks:
      "Handle `if (!root) return baseValue;`. Recursively compute left and right subtree results, then combine them at the current node (and optionally update a global best).",
    whenToUse:
      "Use for tree depth, diameter, path sum, subtree validation, and Lowest Common Ancestor.",
    recognitionClues: [
      "Answer at a node depends on its left and right subtrees.",
      "Need to explore root-to-leaf paths.",
    ],
    problemKeywords: ["subtree", "diameter", "height", "root-to-leaf", "LCA", "ancestor"],
    visualDryRun:
      "Diameter of tree: at each node, return 1 + max(L, R) to parent, while updating global ans = max(ans, L + R).",
    stepByStepAlgorithm: [
      "Define the recursive return value (e.g. subtree height) vs global state (e.g. diameter).",
      "Return base case on `nullptr`.",
      "Recurse on `node->left` and `node->right`.",
      "Combine results and return to parent.",
    ],
    cppTemplate: `int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}`,
    timeComplexity: "O(N)",
    spaceComplexity: "O(H) recursion stack (O(N) skewed, O(log N) balanced)",
    commonMistakes: [
      "Confusing what the recursion returns to the parent with what it updates as the global answer (e.g., diameter or max path sum).",
    ],
    relatedPatternIds: ["p-bfs"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 1,
  },
  {
    id: "tp-graphs-dfs",
    topicId: "t-graphs",
    patternId: "p-dfs",
    slug: "depth-first-search",
    introduction:
      "Graph DFS explores as deep as possible along each branch while marking visited nodes, making it ideal for connected components, cycle detection, and topological sorting.",
    detailedExplanation:
      "Unlike trees, general graphs can contain cycles and disconnected components. A `visited` array (or 3-color state `0=unvisited, 1=visiting, 2=visited` for directed cycle detection) prevents infinite loops.",
    howItWorks:
      "Iterate over all vertices `0..V-1`. For each unvisited vertex, launch `dfs(u)`, mark it visited, and recurse on all unvisited neighbors.",
    whenToUse:
      "Use for counting connected components, flood-fill on grids, directed cycle detection, and topological sort.",
    recognitionClues: [
      "Grid islands, reachability, prerequisite/dependency cycles.",
      "All-paths or component-size queries without shortest-path requirement.",
    ],
    problemKeywords: ["connected components", "islands", "cycle", "reachability", "prerequisites"],
    visualDryRun:
      "Directed cycle: 0->1->2->0. Color 0=1, 1=1, 2=1. From 2, neighbor 0 has color 1 -> back-edge detected -> cycle!",
    stepByStepAlgorithm: [
      "Build adjacency list `adj`.",
      "Allocate `visited` (or `state` 0/1/2) array of size `V`.",
      "Loop `u = 0..V-1` and invoke `dfs(u)` if unvisited.",
    ],
    cppTemplate: `void dfs(int u, const vector<vector<int>>& adj, vector<bool>& vis) {
    vis[u] = true;
    for (int v : adj[u]) {
        if (!vis[v]) dfs(v, adj, vis);
    }
}`,
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V + E)",
    commonMistakes: [
      "Using a boolean `visited` array for directed cycle detection instead of 3-state coloring (which misclassifies cross-edges as cycles).",
    ],
    relatedPatternIds: ["p-bfs"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 1,
  },
  {
    id: "tp-graphs-bfs",
    topicId: "t-graphs",
    patternId: "p-bfs",
    slug: "breadth-first-search",
    introduction:
      "Graph BFS explores vertices in strictly non-decreasing order of edge distance from the source(s), guaranteeing shortest paths in unweighted graphs.",
    detailedExplanation:
      "By pushing all initial sources into a FIFO queue at distance 0 and marking nodes visited **at enqueue time** (not dequeue time), BFS avoids duplicate queue entries and visits each vertex/edge once.",
    howItWorks:
      "Push source(s) into queue with `dist[src] = 0`. Pop `u`, inspect neighbors `v`; if unvisited, set `dist[v] = dist[u] + 1` and push `v`.",
    whenToUse:
      "Use for shortest path in unweighted graphs/grids, multi-source spreading (rotting oranges, walls and gates), or minimum transformations (word ladder).",
    recognitionClues: [
      "Asks for minimum steps/moves/time in an unweighted grid or state graph.",
      "Multiple starting points spreading simultaneously.",
    ],
    problemKeywords: ["shortest path", "minimum steps", "nearest", "multi-source", "level", "transformations"],
    visualDryRun:
      "Grid BFS: push all initial '2's at t=0. Each queue level increments t by 1 until no fresh '1's remain.",
    stepByStepAlgorithm: [
      "Initialize `dist` with `-1` and push all start nodes with `dist = 0`.",
      "While queue is non-empty, pop `u`.",
      "For each neighbor `v` with `dist[v] == -1`, set `dist[v] = dist[u] + 1` and push `v`.",
    ],
    cppTemplate: `vector<int> bfs(int n, const vector<vector<int>>& adj, int src) {
    vector<int> dist(n, -1);
    queue<int> q;
    dist[src] = 0;
    q.push(src);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return dist;
}`,
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    commonMistakes: [
      "Marking `visited` when popping instead of when pushing, causing exponential duplicate pushes on dense grids.",
    ],
    relatedPatternIds: ["p-dfs"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 2,
  },
  {
    id: "tp-dp-1d",
    topicId: "t-dp",
    patternId: "p-1d-dp",
    slug: "1d-dynamic-programming",
    introduction:
      "1D Dynamic Programming solves sequential optimization or counting problems where the best decision at index `i` depends on a small, fixed set of earlier states.",
    detailedExplanation:
      "Identify the state meaning (`dp[i]` = best answer for prefix `0..i` or ending at `i`), write the recurrence relation, establish base cases, and optionally compress `dp` to O(1) variables when only `dp[i-1]` and `dp[i-2]` are needed.",
    howItWorks:
      "Define `dp[i]`. For each `i` from base case to `n`, compute `dp[i]` from already-solved prior states.",
    whenToUse:
      "Use for climbing stairs, house robber, coin change, decode ways, and maximum-sum non-adjacent subsequences.",
    recognitionClues: [
      "Asks for number of ways or minimum/maximum cost over a sequence of choices.",
      "Greedy fails because taking a local optimum blocks a better adjacent choice.",
    ],
    problemKeywords: ["number of ways", "minimum cost", "cannot take adjacent", "climbing", "robber", "coin change"],
    visualDryRun:
      "nums = [2, 7, 9, 3, 1] (House Robber)\ndp[0]=2, dp[1]=7, dp[2]=max(7, 2+9)=11, dp[3]=max(11, 7+3)=11, dp[4]=max(11, 11+1)=12.",
    stepByStepAlgorithm: [
      "Define `dp[i]` clearly in words before writing code.",
      "Write base cases (`dp[0]`, `dp[1]`).",
      "Iterate `i` forward and apply the recurrence.",
    ],
    cppTemplate: `int rob(const vector<int>& nums) {
    int prev2 = 0, prev1 = 0;
    for (int x : nums) {
        int cur = max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
    timeComplexity: "O(N)",
    spaceComplexity: "O(1) space-optimized (or O(N) table)",
    commonMistakes: [
      "Unclear state definition (e.g., mixing up 'best using prefix i' vs 'best ending at i').",
      "Forgetting modulo `1e9 + 7` on counting problems.",
    ],
    relatedPatternIds: ["p-bs-answer"],
    targetLeetcodeCount: 12,
    targetCodeforcesCount: 7,
    displayOrder: 1,
  },
];
