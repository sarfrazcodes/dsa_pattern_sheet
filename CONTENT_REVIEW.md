# GrabDSA Content Review

This file lists curriculum content added or updated during the Phase 3 depth pass that should be reviewed by a human maintainer.

## Completed 10-Section Pattern Guides (Verified with `g++ -std=c++17`)
1. `two-pointers` (Two Pointers)
2. `sliding-window` (Sliding Window)
3. `prefix-sum-difference-array` (Prefix Sum & Difference Array)
4. `binary-search-on-answer` (Binary Search on Answer)
5. `monotonic-stack` (Monotonic Stack)
6. `breadth-first-search` (Breadth-First Search)
7. `depth-first-search` (Depth-First Search)
8. `graph-dsu-union-find-mst` (Union-Find / DSU)
9. `sorting-and-partitioning` (Intervals & Sorting)
10. `1d-dynamic-programming` (1D Dynamic Programming)
11. `backtracking` (Backtracking)

## Binary Search Topic Split
- `searching-and-binary-search` was expanded from 1 pattern to 4 patterns:
  - `binary-search-classic`
  - `binary-search-bounds`
  - `binary-search-rotated`
  - `binary-search-on-answer` (existing URL preserved)
- **Human check needed**: Confirm whether any existing questions in `src/lib/seed/questions.ts` should be reassigned from `tp-bs-answer` or `tp-arrays-binary-search` to `tp-bs-classic`, `tp-bs-bounds`, or `tp-bs-rotated`.

## Unfinished Patterns ("Expanded guide coming soon")
- Patterns outside the 11 complete guides above currently render their existing summary, visualiser, C++ template, and practice table with an `"Expanded guide coming soon"` badge until full 10-section `DEEP_PATTERN_CONTENT` entries are authored for them.
