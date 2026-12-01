# Batch 01: Arrays — 105 Question Catalog & Validation Report

## 1. Summary & Validation Report

- **Topic:** `Arrays` (existing UUID `7f4714a8-4a70-4564-9700-16a4c5998c55`)
- **Patterns:** 7 (`two-pointers`, `sliding-window`, `prefix-sum-difference-array`, `hashing-frequency-counting`, `kadanes-algorithm-maximum-subarray`, `binary-search-on-arrays`, `sorting-and-partitioning`)
- **Questions:** 105 total (70 LeetCode + 35 Codeforces; 10 LC + 5 CF per pattern)
- **Duplicate check:** 105 unique `(platform, platform_problem_id)` pairs (0 duplicates)
- **Company attribution:** Empty (`[]`) — zero unverified company records created

### Codeforces Official API (`problemset.problems`) Rating Discrepancies

| ID | Problem | Supplied Rating | Verified CF Rating | Internal Difficulty | Note |
|---|---|---:|---:|---|---|
| `295A` | Greg and Array | 1600 | **1400** | Medium | Updated to verified 1400 |
| `1155D` | Beautiful Array | 1700 | **1900** | **Hard** | Updated from Medium to Hard (1800+ rule) |
| `371C` | Hamburgers | 1500 | **1600** | Medium | Updated to verified 1600 |
| `812C` | Sagheer and Nubian Market | 1600 | **1500** | Medium | Updated to verified 1500 |

## 1. Two Pointers (`two-pointers`)

| # | Platform | ID | Title | Difficulty | CF Rating | Secondary Pattern | Canonical URL |
|---|---|---|---|---|---:|---|---|
| 1 | leetcode | `26` | Remove Duplicates from Sorted Array | easy | — | — | https://leetcode.com/problems/remove-duplicates-from-sorted-array/ |
| 2 | leetcode | `27` | Remove Element | easy | — | — | https://leetcode.com/problems/remove-element/ |
| 3 | leetcode | `88` | Merge Sorted Array | easy | — | `sorting-and-partitioning` | https://leetcode.com/problems/merge-sorted-array/ |
| 4 | leetcode | `977` | Squares of a Sorted Array | easy | — | — | https://leetcode.com/problems/squares-of-a-sorted-array/ |
| 5 | leetcode | `167` | Two Sum II - Input Array Is Sorted | medium | — | — | https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/ |
| 6 | leetcode | `11` | Container With Most Water | medium | — | — | https://leetcode.com/problems/container-with-most-water/ |
| 7 | leetcode | `15` | 3Sum | medium | — | `sorting-and-partitioning` | https://leetcode.com/problems/3sum/ |
| 8 | leetcode | `16` | 3Sum Closest | medium | — | `sorting-and-partitioning` | https://leetcode.com/problems/3sum-closest/ |
| 9 | leetcode | `18` | 4Sum | medium | — | `sorting-and-partitioning` | https://leetcode.com/problems/4sum/ |
| 10 | leetcode | `42` | Trapping Rain Water | hard | — | `prefix-sum-difference-array` | https://leetcode.com/problems/trapping-rain-water/ |
| 11 | codeforces | `381A` | Sereja and Dima | easy | 800 | — | https://codeforces.com/problemset/problem/381/A |
| 12 | codeforces | `1791C` | Prepend and Append | easy | 800 | — | https://codeforces.com/problemset/problem/1791/C |
| 13 | codeforces | `6C` | Alice, Bob and Chocolate | easy | 1200 | — | https://codeforces.com/problemset/problem/6/C |
| 14 | codeforces | `1006C` | Three Parts of the Array | easy | 1200 | `prefix-sum-difference-array` | https://codeforces.com/problemset/problem/1006/C |
| 15 | codeforces | `1324D` | Pair of Topics | medium | 1400 | `sorting-and-partitioning` | https://codeforces.com/problemset/problem/1324/D |

## 2. Sliding Window (`sliding-window`)

| # | Platform | ID | Title | Difficulty | CF Rating | Secondary Pattern | Canonical URL |
|---|---|---|---|---|---:|---|---|
| 1 | leetcode | `643` | Maximum Average Subarray I | easy | — | — | https://leetcode.com/problems/maximum-average-subarray-i/ |
| 2 | leetcode | `209` | Minimum Size Subarray Sum | medium | — | — | https://leetcode.com/problems/minimum-size-subarray-sum/ |
| 3 | leetcode | `3` | Longest Substring Without Repeating Characters | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/longest-substring-without-repeating-characters/ |
| 4 | leetcode | `424` | Longest Repeating Character Replacement | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/longest-repeating-character-replacement/ |
| 5 | leetcode | `438` | Find All Anagrams in a String | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/find-all-anagrams-in-a-string/ |
| 6 | leetcode | `567` | Permutation in String | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/permutation-in-string/ |
| 7 | leetcode | `904` | Fruit Into Baskets | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/fruit-into-baskets/ |
| 8 | leetcode | `1004` | Max Consecutive Ones III | medium | — | — | https://leetcode.com/problems/max-consecutive-ones-iii/ |
| 9 | leetcode | `76` | Minimum Window Substring | hard | — | `hashing-frequency-counting` | https://leetcode.com/problems/minimum-window-substring/ |
| 10 | leetcode | `239` | Sliding Window Maximum | hard | — | — | https://leetcode.com/problems/sliding-window-maximum/ |
| 11 | codeforces | `363B` | Fence | easy | 1100 | `prefix-sum-difference-array` | https://codeforces.com/problemset/problem/363/B |
| 12 | codeforces | `1690D` | Black and White Stripe | easy | 1000 | — | https://codeforces.com/problemset/problem/1690/D |
| 13 | codeforces | `1840C` | Ski Resort | easy | 1000 | — | https://codeforces.com/problemset/problem/1840/C |
| 14 | codeforces | `961B` | Lecture Sleep | easy | 1200 | `prefix-sum-difference-array` | https://codeforces.com/problemset/problem/961/B |
| 15 | codeforces | `279B` | Books | medium | 1400 | `two-pointers` | https://codeforces.com/problemset/problem/279/B |

## 3. Prefix Sum and Difference Array (`prefix-sum-difference-array`)

| # | Platform | ID | Title | Difficulty | CF Rating | Secondary Pattern | Canonical URL |
|---|---|---|---|---|---:|---|---|
| 1 | leetcode | `1480` | Running Sum of 1D Array | easy | — | — | https://leetcode.com/problems/running-sum-of-1d-array/ |
| 2 | leetcode | `303` | Range Sum Query - Immutable | easy | — | — | https://leetcode.com/problems/range-sum-query-immutable/ |
| 3 | leetcode | `724` | Find Pivot Index | easy | — | — | https://leetcode.com/problems/find-pivot-index/ |
| 4 | leetcode | `1732` | Find the Highest Altitude | easy | — | — | https://leetcode.com/problems/find-the-highest-altitude/ |
| 5 | leetcode | `2270` | Number of Ways to Split Array | medium | — | — | https://leetcode.com/problems/number-of-ways-to-split-array/ |
| 6 | leetcode | `560` | Subarray Sum Equals K | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/subarray-sum-equals-k/ |
| 7 | leetcode | `523` | Continuous Subarray Sum | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/continuous-subarray-sum/ |
| 8 | leetcode | `525` | Contiguous Array | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/contiguous-array/ |
| 9 | leetcode | `974` | Subarray Sums Divisible by K | medium | — | `hashing-frequency-counting` | https://leetcode.com/problems/subarray-sums-divisible-by-k/ |
| 10 | leetcode | `1074` | Number of Submatrices That Sum to Target | hard | — | `hashing-frequency-counting` | https://leetcode.com/problems/number-of-submatrices-that-sum-to-target/ |
| 11 | codeforces | `433B` | Kuriyama Mirai's Stones | easy | 1200 | `sorting-and-partitioning` | https://codeforces.com/problemset/problem/433/B |
| 12 | codeforces | `295A` | Greg and Array | medium | 1400 | — | https://codeforces.com/problemset/problem/295/A |
| 13 | codeforces | `276C` | Little Girl and Maximum Sum | medium | 1500 | `sorting-and-partitioning` | https://codeforces.com/problemset/problem/276/C |
| 14 | codeforces | `466C` | Number of Ways | medium | 1700 | — | https://codeforces.com/problemset/problem/466/C |
| 15 | codeforces | `1398C` | Good Subarrays | medium | 1600 | `hashing-frequency-counting` | https://codeforces.com/problemset/problem/1398/C |

## 4. Hashing and Frequency Counting (`hashing-frequency-counting`)

| # | Platform | ID | Title | Difficulty | CF Rating | Secondary Pattern | Canonical URL |
|---|---|---|---|---|---:|---|---|
| 1 | leetcode | `1` | Two Sum | easy | — | — | https://leetcode.com/problems/two-sum/ |
| 2 | leetcode | `217` | Contains Duplicate | easy | — | — | https://leetcode.com/problems/contains-duplicate/ |
| 3 | leetcode | `242` | Valid Anagram | easy | — | — | https://leetcode.com/problems/valid-anagram/ |
| 4 | leetcode | `49` | Group Anagrams | medium | — | `sorting-and-partitioning` | https://leetcode.com/problems/group-anagrams/ |
| 5 | leetcode | `347` | Top K Frequent Elements | medium | — | `sorting-and-partitioning` | https://leetcode.com/problems/top-k-frequent-elements/ |
| 6 | leetcode | `128` | Longest Consecutive Sequence | medium | — | — | https://leetcode.com/problems/longest-consecutive-sequence/ |
| 7 | leetcode | `36` | Valid Sudoku | medium | — | — | https://leetcode.com/problems/valid-sudoku/ |
| 8 | leetcode | `451` | Sort Characters By Frequency | medium | — | `sorting-and-partitioning` | https://leetcode.com/problems/sort-characters-by-frequency/ |
| 9 | leetcode | `1497` | Check If Array Pairs Are Divisible by K | medium | — | — | https://leetcode.com/problems/check-if-array-pairs-are-divisible-by-k/ |
| 10 | leetcode | `220` | Contains Duplicate III | hard | — | `sliding-window` | https://leetcode.com/problems/contains-duplicate-iii/ |
| 11 | codeforces | `4C` | Registration System | medium | 1300 | — | https://codeforces.com/problemset/problem/4/C |
| 12 | codeforces | `1520D` | Same Differences | easy | 1200 | — | https://codeforces.com/problemset/problem/1520/D |
| 13 | codeforces | `525A` | Vitaliy and Pie | easy | 1100 | — | https://codeforces.com/problemset/problem/525/A |
| 14 | codeforces | `2A` | Winner | medium | 1500 | — | https://codeforces.com/problemset/problem/2/A |
| 15 | codeforces | `1133D` | Zero Quantity Maximization | medium | 1500 | — | https://codeforces.com/problemset/problem/1133/D |

## 5. Kadane's Algorithm / Maximum Subarray (`kadanes-algorithm-maximum-subarray`)

| # | Platform | ID | Title | Difficulty | CF Rating | Secondary Pattern | Canonical URL |
|---|---|---|---|---|---:|---|---|
| 1 | leetcode | `53` | Maximum Subarray | medium | — | — | https://leetcode.com/problems/maximum-subarray/ |
| 2 | leetcode | `918` | Maximum Sum Circular Subarray | medium | — | — | https://leetcode.com/problems/maximum-sum-circular-subarray/ |
| 3 | leetcode | `152` | Maximum Product Subarray | medium | — | — | https://leetcode.com/problems/maximum-product-subarray/ |
| 4 | leetcode | `1186` | Maximum Subarray Sum with One Deletion | medium | — | — | https://leetcode.com/problems/maximum-subarray-sum-with-one-deletion/ |
| 5 | leetcode | `1749` | Maximum Absolute Sum of Any Subarray | medium | — | `prefix-sum-difference-array` | https://leetcode.com/problems/maximum-absolute-sum-of-any-subarray/ |
| 6 | leetcode | `1191` | K Concatenation Maximum Sum | medium | — | `prefix-sum-difference-array` | https://leetcode.com/problems/k-concatenation-maximum-sum/ |
| 7 | leetcode | `2321` | Maximum Score Of Spliced Array | hard | — | — | https://leetcode.com/problems/maximum-score-of-spliced-array/ |
| 8 | leetcode | `1746` | Maximum Subarray Sum After One Operation | medium | — | — | https://leetcode.com/problems/maximum-subarray-sum-after-one-operation/ |
| 9 | leetcode | `978` | Longest Turbulent Subarray | medium | — | `sliding-window` | https://leetcode.com/problems/longest-turbulent-subarray/ |
| 10 | leetcode | `1567` | Maximum Length of Subarray With Positive Product | medium | — | `sliding-window` | https://leetcode.com/problems/maximum-length-of-subarray-with-positive-product/ |
| 11 | codeforces | `327A` | Flipping Game | easy | 1200 | — | https://codeforces.com/problemset/problem/327/A |
| 12 | codeforces | `1155D` | Beautiful Array | hard | 1900 | — | https://codeforces.com/problemset/problem/1155/D |
| 13 | codeforces | `1796D` | Maximum Subarray | hard | 2000 | — | https://codeforces.com/problemset/problem/1796/D |
| 14 | codeforces | `75D` | Big Maximum Sum | hard | 2000 | `prefix-sum-difference-array` | https://codeforces.com/problemset/problem/75/D |
| 15 | codeforces | `1910E` | Maximum Sum Subarrays | hard | 2100 | — | https://codeforces.com/problemset/problem/1910/E |

## 6. Binary Search on Arrays (`binary-search-on-arrays`)

| # | Platform | ID | Title | Difficulty | CF Rating | Secondary Pattern | Canonical URL |
|---|---|---|---|---|---:|---|---|
| 1 | leetcode | `704` | Binary Search | easy | — | — | https://leetcode.com/problems/binary-search/ |
| 2 | leetcode | `35` | Search Insert Position | easy | — | — | https://leetcode.com/problems/search-insert-position/ |
| 3 | leetcode | `34` | Find First and Last Position of Element in Sorted Array | medium | — | — | https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/ |
| 4 | leetcode | `33` | Search in Rotated Sorted Array | medium | — | — | https://leetcode.com/problems/search-in-rotated-sorted-array/ |
| 5 | leetcode | `153` | Find Minimum in Rotated Sorted Array | medium | — | — | https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/ |
| 6 | leetcode | `162` | Find Peak Element | medium | — | — | https://leetcode.com/problems/find-peak-element/ |
| 7 | leetcode | `74` | Search a 2D Matrix | medium | — | — | https://leetcode.com/problems/search-a-2d-matrix/ |
| 8 | leetcode | `875` | Koko Eating Bananas | medium | — | — | https://leetcode.com/problems/koko-eating-bananas/ |
| 9 | leetcode | `1011` | Capacity To Ship Packages Within D Days | medium | — | — | https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/ |
| 10 | leetcode | `154` | Find Minimum in Rotated Sorted Array II | hard | — | — | https://leetcode.com/problems/find-minimum-in-rotated-sorted-array-ii/ |
| 11 | codeforces | `706B` | Interesting Drink | easy | 1100 | `sorting-and-partitioning` | https://codeforces.com/problemset/problem/706/B |
| 12 | codeforces | `474B` | Worms | easy | 1200 | `prefix-sum-difference-array` | https://codeforces.com/problemset/problem/474/B |
| 13 | codeforces | `600B` | Queries about Less or Equal Elements | medium | 1300 | `sorting-and-partitioning` | https://codeforces.com/problemset/problem/600/B |
| 14 | codeforces | `371C` | Hamburgers | medium | 1600 | — | https://codeforces.com/problemset/problem/371/C |
| 15 | codeforces | `812C` | Sagheer and Nubian Market | medium | 1500 | `sorting-and-partitioning` | https://codeforces.com/problemset/problem/812/C |

## 7. Sorting and Partitioning (`sorting-and-partitioning`)

| # | Platform | ID | Title | Difficulty | CF Rating | Secondary Pattern | Canonical URL |
|---|---|---|---|---|---:|---|---|
| 1 | leetcode | `1051` | Height Checker | easy | — | — | https://leetcode.com/problems/height-checker/ |
| 2 | leetcode | `1636` | Sort Array by Increasing Frequency | easy | — | `hashing-frequency-counting` | https://leetcode.com/problems/sort-array-by-increasing-frequency/ |
| 3 | leetcode | `75` | Sort Colors | medium | — | `two-pointers` | https://leetcode.com/problems/sort-colors/ |
| 4 | leetcode | `912` | Sort an Array | medium | — | — | https://leetcode.com/problems/sort-an-array/ |
| 5 | leetcode | `56` | Merge Intervals | medium | — | — | https://leetcode.com/problems/merge-intervals/ |
| 6 | leetcode | `57` | Insert Interval | medium | — | — | https://leetcode.com/problems/insert-interval/ |
| 7 | leetcode | `179` | Largest Number | medium | — | — | https://leetcode.com/problems/largest-number/ |
| 8 | leetcode | `274` | H-Index | medium | — | — | https://leetcode.com/problems/h-index/ |
| 9 | leetcode | `215` | Kth Largest Element in an Array | medium | — | — | https://leetcode.com/problems/kth-largest-element-in-an-array/ |
| 10 | leetcode | `1649` | Create Sorted Array through Instructions | hard | — | — | https://leetcode.com/problems/create-sorted-array-through-instructions/ |
| 11 | codeforces | `1843A` | Sasha and Array Coloring | easy | 800 | `two-pointers` | https://codeforces.com/problemset/problem/1843/A |
| 12 | codeforces | `1851B` | Parity Sort | easy | 800 | — | https://codeforces.com/problemset/problem/1851/B |
| 13 | codeforces | `1857C` | Assembly via Minimums | easy | 1200 | — | https://codeforces.com/problemset/problem/1857/C |
| 14 | codeforces | `451B` | Sort the Array | medium | 1300 | `two-pointers` | https://codeforces.com/problemset/problem/451/B |
| 15 | codeforces | `492B` | Vanya and Lanterns | easy | 1200 | — | https://codeforces.com/problemset/problem/492/B |
