-- DSA Nexus: 005_seed_curriculum.sql
-- Idempotent curriculum seed matching src/lib/seed/curriculum.ts and src/lib/seed/questions.ts.
-- Safe to re-run; uses ON CONFLICT DO NOTHING on unique slugs and (platform, platform_problem_id).

INSERT INTO public.topics (slug, name, category, summary, display_order) VALUES
  ('arrays', 'Arrays', 'data_structure', 'Contiguous linear sequences, index arithmetic, in-place partitioning, and range invariants.', 1),
  ('strings', 'Strings', 'data_structure', 'Character sequences, frequency maps, palindromic structure, and substring invariants.', 2),
  ('linked-lists', 'Linked Lists', 'data_structure', 'Pointer-linked nodes, in-place rewiring, cycle invariants, and dummy-head techniques.', 3),
  ('stacks', 'Stacks', 'data_structure', 'LIFO state management, expression evaluation, and monotonic boundary tracking.', 4),
  ('queues', 'Queues', 'data_structure', 'FIFO scheduling, level-order buffering, and sliding-window monotonic deques.', 5),
  ('hash-tables-and-hashing', 'Hash Tables and Hashing', 'data_structure', 'Constant-time lookup, complement indexing, frequency counting, and rolling hashes.', 6),
  ('trees', 'Trees', 'data_structure', 'Hierarchical acyclic graphs, subtree aggregation, LCA, and recursive state passing.', 7),
  ('binary-search-trees', 'Binary Search Trees', 'data_structure', 'Ordered tree invariants, inorder successor/predecessor, and range pruning.', 8),
  ('heaps-and-priority-queues', 'Heaps and Priority Queues', 'data_structure', 'Dynamic extremum queries, top-K selection, and K-way merging.', 9),
  ('tries', 'Tries', 'data_structure', 'Prefix trees for dictionary matching, autocomplete, and bitwise XOR maximization.', 10),
  ('graphs', 'Graphs', 'data_structure', 'Vertices and edges, connectivity, shortest paths, topological order, and cycles.', 11),
  ('disjoint-set-union', 'Disjoint Set Union', 'data_structure', 'Near-constant dynamic connectivity with path compression and union by rank.', 12),
  ('segment-trees-and-fenwick-trees', 'Segment Trees and Fenwick Trees', 'data_structure', 'Logarithmic point updates and range aggregate queries over mutable arrays.', 13),
  ('searching-and-binary-search', 'Searching and Binary Search', 'algorithm', 'Monotonic predicate bisection over indices, rotated spaces, and answer domains.', 14),
  ('sorting-algorithms', 'Sorting Algorithms', 'algorithm', 'Comparison and linear-time ordering, custom comparators, and inversion counting.', 15),
  ('recursion', 'Recursion', 'algorithm', 'Self-similar problem decomposition, base cases, and call-stack state.', 16),
  ('backtracking', 'Backtracking', 'algorithm', 'Constraint-pruned search over permutations, combinations, and decision trees.', 17),
  ('greedy-algorithms', 'Greedy Algorithms', 'algorithm', 'Exchange-argument optimal local choices, interval scheduling, and matroid structure.', 18),
  ('dynamic-programming', 'Dynamic Programming', 'algorithm', 'Overlapping subproblems, state transitions, memoization, and space-optimized tabulation.', 19),
  ('bit-manipulation', 'Bit Manipulation', 'algorithm', 'Bitwise masks, parity invariants, subset enumeration, and XOR algebra.', 20),
  ('mathematical-algorithms', 'Mathematical Algorithms', 'algorithm', 'Combinatorics, modular arithmetic, pigeonhole reasoning, and invariants.', 21),
  ('number-theory', 'Number Theory', 'algorithm', 'GCD/Euclidean algorithm, prime sieves, factorization, and modular inverses.', 22),
  ('string-matching-algorithms', 'String Matching Algorithms', 'algorithm', 'Linear-time pattern search using KMP prefix functions and Z-arrays.', 23),
  ('computational-geometry', 'Computational Geometry', 'algorithm', 'Cross products, orientation tests, convex hulls, and sweep-line intersections.', 24),
  ('advanced-range-query-algorithms', 'Advanced Range Query Algorithms', 'algorithm', 'Sparse tables, Mo''s algorithm, lazy propagation, and offline query batching.', 25)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.patterns (slug, name, short_description) VALUES
  ('two-pointers', 'Two Pointers', 'Coordinated dual-index or dual-reference traversal eliminating redundant nested scans.'),
  ('sliding-window', 'Sliding Window', 'Dynamic contiguous range maintaining an invariant as right expands and left contracts.'),
  ('fast-and-slow-pointers', 'Fast and Slow Pointers', 'Two-speed traversal for cycle detection, midpoint discovery, and loop entry.'),
  ('monotonic-stack', 'Monotonic Stack', 'Stack maintaining strictly increasing or decreasing order to resolve next/previous greater or smaller elements in O(N).'),
  ('binary-search-on-answer', 'Binary Search on Answer', 'Bisecting a monotonic feasibility predicate over the answer space rather than an array.'),
  ('depth-first-search', 'Depth-First Search (DFS)', 'Recursive or stack-driven deep exploration for components, paths, cycles, and subtree DP.'),
  ('breadth-first-search', 'Breadth-First Search (BFS)', 'Level-by-level queue traversal for unweighted shortest paths and multi-source propagation.'),
  ('1d-dynamic-programming', '1D Dynamic Programming', 'Linear state recurrence where dp[i] depends on a bounded set of prior states.')
ON CONFLICT (slug) DO NOTHING;

-- Seed core TopicPatterns via slug lookups
INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  visual_dry_run, cpp_template, time_complexity, space_complexity, display_order
)
SELECT t.id, p.id, 'two-pointers',
  'In arrays, Two Pointers replaces an O(N^2) nested loop with two coordinated indices.',
  'Sorted or monotonic array invariants allow discarding pairs in O(1) per pointer step.',
  'Initialize left = 0 and right = n - 1, then advance inward based on the current sum or metric.',
  'Use when the array is sorted or in-place O(1) space partitioning is required.',
  'L=0, R=3 -> 2+15=17 > 9 -> R--; L=0, R=1 -> 2+7=9',
  'while (left < right) { /* advance left or right */ }',
  'O(N)', 'O(1)', 1
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'two-pointers'
ON CONFLICT (topic_id, pattern_id) DO NOTHING;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  visual_dry_run, cpp_template, time_complexity, space_complexity, display_order
)
SELECT t.id, p.id, 'sliding-window',
  'Sliding Window maintains a dynamic contiguous subarray [left, right] in O(N) time.',
  'Each element enters on the right and leaves on the left at most once.',
  'Expand right and contract left while the window invariant is violated or satisfied.',
  'Use for contiguous subarray problems with monotonic constraints.',
  '[2,3,1,2] sum=8 >= 7 -> shrink -> [4,3] len=2',
  'for (int r = 0; r < n; ++r) { while (valid) { ++l; } }',
  'O(N)', 'O(1)', 2
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'sliding-window'
ON CONFLICT (topic_id, pattern_id) DO NOTHING;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  visual_dry_run, cpp_template, time_complexity, space_complexity, display_order
)
SELECT t.id, p.id, 'fast-and-slow-pointers',
  'Fast and Slow Pointers detects cycles and midpoints in O(1) space.',
  'A 2x pointer gains 1 node per step on a 1x pointer inside any cycle.',
  'Advance slow by 1 and fast by 2 while fast && fast->next.',
  'Use for cycle detection, cycle entry, and linked list midpoints.',
  'S=1,F=1 -> S=2,F=3 -> S=3,F=5 -> S=4,F=4',
  'while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }',
  'O(N)', 'O(1)', 2
FROM public.topics t, public.patterns p
WHERE t.slug = 'linked-lists' AND p.slug = 'fast-and-slow-pointers'
ON CONFLICT (topic_id, pattern_id) DO NOTHING;
