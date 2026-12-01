# Batch 01: Arrays — 7 Pattern Curriculum

This document records the 7 foundational Array patterns associated with the `Arrays` topic (`slug: arrays`).

## 1. Two Pointers (`two-pointers`)
- **Short description:** Coordinated dual-index traversal eliminating redundant nested scans.
- **Variations:** Opposite direction, same direction, slow and fast, partitioning.
- **When to use:** Sorted arrays, pair/triplet/quadruplet sums, in-place deduplication/partitioning, max area boundaries.
- **When NOT to use:** Unsorted arrays where sorting destroys required original indices and a hash map gives O(N) without sorting.
- **Complexity:** Time `O(N)` (or `O(N log N)` if sorting is required); Space `O(1)`.

## 2. Sliding Window (`sliding-window`)
- **Short description:** Dynamic contiguous range maintaining an invariant as `right` expands and `left` contracts.
- **Variations:** Fixed-size window, variable-size window.
- **When to use:** Contiguous subarrays/substrings with monotonic conditions (non-negative sums, frequency bounds, at most K distinct).
- **When NOT to use:** Arrays with negative numbers for variable-size sum targets (use Prefix Sum + Hashing or Monotonic Deque instead).
- **Complexity:** Time `O(N)`; Space `O(1)` to `O(K)`.

## 3. Prefix Sum and Difference Array (`prefix-sum-difference-array`)
- **Short description:** Cumulative prefix preprocessing for O(1) range sums and difference arrays for O(1) range updates.
- **Variations:** 1D Prefix Sum, Prefix Sum + Hashing, Prefix Sum Modulo K, Difference Array, 2D Prefix Sum.
- **When to use:** Repeated range sum queries, subarray sum equals K (especially with negative numbers), batch range increments.
- **When NOT to use:** Single-pass point-update + range-query problems with interleaving updates (use Fenwick/Segment Tree).
- **Complexity:** Preprocessing `O(N)`, Query `O(1)`, Space `O(N)`.

## 4. Hashing and Frequency Counting (`hashing-frequency-counting`)
- **Short description:** O(1) average lookup tables and frequency maps for complement indexing and grouping.
- **Variations:** Complement lookup, frequency distribution, canonical key grouping, sliding-bucket hashing.
- **When to use:** Duplicate checks, pair sums in unsorted arrays, anagram grouping, longest consecutive sequence.
- **When NOT to use:** Sorted-order range queries or strict O(1) space constraints.
- **Complexity:** Time `O(N)` average (`O(N)` worst-case hash collision); Space `O(N)`.

## 5. Kadane's Algorithm / Maximum Subarray (`kadanes-algorithm-maximum-subarray`)
- **Short description:** Linear-time contiguous segment optimization deciding between extending or restarting at each index.
- **Variations:** Standard max subarray, circular subarray, max product subarray, one-deletion / one-operation DP extensions.
- **When to use:** Maximizing/minimizing contiguous subarray sums or products with positive and negative values.
- **When NOT to use:** Non-contiguous subsequences (use Greedy or 1D DP).
- **Complexity:** Time `O(N)`; Space `O(1)`.

## 6. Binary Search on Arrays (`binary-search-on-arrays`)
- **Short description:** Logarithmic halving of sorted index spaces, rotated arrays, or monotonic answer domains.
- **Variations:** Classic search, lower/upper bound, rotated sorted array, peak finding, binary search on answer, 2D matrix search.
- **When to use:** Sorted/rotated arrays, first/last occurrence, minimize-maximum or maximize-minimum feasibility predicates.
- **When NOT to use:** Unsorted data without a monotonic predicate.
- **Complexity:** Time `O(log N)` (or `O(N log Range)` for answer-space bisection); Space `O(1)`.

## 7. Sorting and Partitioning (`sorting-and-partitioning`)
- **Short description:** Ordering elements or partitioning around pivots/intervals to simplify downstream logic.
- **Variations:** Merge/Quick/Counting sort, Dutch National Flag, custom comparators, interval merging, Quickselect.
- **When to use:** Interval merging, K-way partitioning (Sort Colors), custom tie-breaking, Kth element selection.
- **When NOT to use:** When original index order must remain intact and cannot be paired with index tuples.
- **Complexity:** Time `O(N log N)` comparison sort (`O(N)` for Dutch National Flag / average Quickselect); Space `O(1)` to `O(N)`.
