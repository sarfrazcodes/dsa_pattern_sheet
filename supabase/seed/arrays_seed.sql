-- DSA Nexus — Batch 01: Arrays (7 Patterns, 105 Questions)
-- Idempotent, non-destructive seed adapted to the live Supabase schema.
-- Does NOT modify user_question_progress, recognition_attempts, profiles, or custom user tables.

BEGIN;

-- 1. Ensure Arrays topic exists (reuses existing UUID)
INSERT INTO public.topics (slug, name, category, summary, display_order) VALUES ('arrays', 'Arrays', 'data_structure', 'Contiguous linear sequences, index arithmetic, in-place partitioning, and range invariants.', 1) ON CONFLICT (slug) DO NOTHING;

-- 2. Upsert the 7 reusable patterns (reuses existing two-pointers and sliding-window)
INSERT INTO public.patterns (slug, name, short_description) VALUES ('two-pointers', 'Two Pointers', 'Coordinated dual-index traversal eliminating redundant nested scans in O(N) time and O(1) space.') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description;
INSERT INTO public.patterns (slug, name, short_description) VALUES ('sliding-window', 'Sliding Window', 'Dynamic contiguous range maintaining an invariant as right expands and left contracts.') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description;
INSERT INTO public.patterns (slug, name, short_description) VALUES ('prefix-sum-difference-array', 'Prefix Sum and Difference Array', 'Cumulative prefix preprocessing for O(1) range sums and difference arrays for O(1) range updates.') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description;
INSERT INTO public.patterns (slug, name, short_description) VALUES ('hashing-frequency-counting', 'Hashing and Frequency Counting', 'Constant-time average lookup and frequency distribution tracking via hash maps and sets.') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description;
INSERT INTO public.patterns (slug, name, short_description) VALUES ('kadanes-algorithm-maximum-subarray', 'Kadane''s Algorithm / Maximum Subarray', 'Linear-time contiguous subarray optimization deciding between extending or restarting at each index.') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description;
INSERT INTO public.patterns (slug, name, short_description) VALUES ('binary-search-on-arrays', 'Binary Search on Arrays', 'Logarithmic halving of sorted index spaces, rotated arrays, or monotonic answer domains.') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description;
INSERT INTO public.patterns (slug, name, short_description) VALUES ('sorting-and-partitioning', 'Sorting and Partitioning', 'Ordering elements or partitioning around pivots and intervals to simplify downstream logic.') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description;

-- 3. Upsert topic_patterns for Arrays (2 existing updated, 5 new inserted)
INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  recognition_clues, problem_keywords, visual_dry_run, step_by_step_algorithm, cpp_template,
  time_complexity, space_complexity, common_mistakes, target_leetcode_count, target_codeforces_count, display_order
)
SELECT t.id, p.id, 'two-pointers', 'Two Pointers is an algorithmic technique where two indices traverse an array to solve a problem efficiently without redundant nested loops.', 'Four core variations exist: (1) Opposite Direction converging from both ends of a sorted array; (2) Same Direction with read/write pointers; (3) Slow and Fast scanning ahead; (4) Partitioning dividing the array into regions. Do not use when the array is unsorted and sorting destroys required original indices (prefer Hashing).', 'Initialize two pointers (e.g., left = 0, right = n - 1). Evaluate the pair or boundary invariant at each step and advance the pointer that moves toward feasibility.', 'Use for sorted pair/triplet/quadruplet sums, in-place deduplication, moving zeroes, merging sorted arrays, and maximizing container area.',
  ARRAY['Find two or three elements with a target sum in a sorted array.', 'Remove duplicates or partition elements in-place with O(1) auxiliary space.', 'Maximize area or water trapped between two boundaries.']::TEXT[], ARRAY['sorted array', 'pair sum', '3sum', 'in-place', 'O(1) space', 'container']::TEXT[], 'arr = [2, 7, 11, 15], target = 9 -> L=0(2), R=3(15) sum=17>9 -> R--; L=0(2), R=1(7) sum=9 == target.', ARRAY['Sort the array if order is not fixed and sorting preserves problem semantics.', 'Initialize left = 0 and right = n - 1 (or read/write pointers at 0).', 'While left < right, evaluate the invariant and advance the appropriate pointer.', 'Skip duplicate values when unique tuples are required.']::TEXT[], 'int left = 0;
int right = n - 1;

while (left < right) {
    int sum = arr[left] + arr[right];
    if (sum == target) {
        break;
    } else if (sum < target) {
        left++;
    } else {
        right--;
    }
}',
  'O(n) after sorting (or O(n log n) if sorting is required)', 'O(1) auxiliary space', ARRAY['Using left <= right when distinct indices are required.', 'Forgetting to skip duplicate elements in 3Sum and 4Sum.', 'Integer overflow when adding large values without long long.']::TEXT[], 10, 5, 1
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'two-pointers'
ON CONFLICT (topic_id, pattern_id) DO UPDATE SET
  introduction = EXCLUDED.introduction,
  detailed_explanation = EXCLUDED.detailed_explanation,
  how_it_works = EXCLUDED.how_it_works,
  when_to_use = EXCLUDED.when_to_use,
  recognition_clues = EXCLUDED.recognition_clues,
  problem_keywords = EXCLUDED.problem_keywords,
  visual_dry_run = EXCLUDED.visual_dry_run,
  step_by_step_algorithm = EXCLUDED.step_by_step_algorithm,
  cpp_template = EXCLUDED.cpp_template,
  time_complexity = EXCLUDED.time_complexity,
  space_complexity = EXCLUDED.space_complexity,
  common_mistakes = EXCLUDED.common_mistakes,
  target_leetcode_count = EXCLUDED.target_leetcode_count,
  target_codeforces_count = EXCLUDED.target_codeforces_count,
  display_order = EXCLUDED.display_order;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  recognition_clues, problem_keywords, visual_dry_run, step_by_step_algorithm, cpp_template,
  time_complexity, space_complexity, common_mistakes, target_leetcode_count, target_codeforces_count, display_order
)
SELECT t.id, p.id, 'sliding-window', 'Sliding Window maintains a contiguous subarray or substring state incrementally instead of recomputing from scratch for every range.', 'Two variations: Fixed-Size Sliding Window (length K) and Variable-Size Sliding Window. Simple variable-size sum windows rely on monotonic conditions (commonly non-negative elements). Do not apply blindly to arrays with negative numbers (use Prefix Sum + Hashing or Monotonic Deque).', 'Expand right from 0 to n - 1, adding arr[right] to the window state. While the window violates (or satisfies for min-length) the condition, remove arr[left] and increment left.', 'Use for maximum sum of K consecutive elements, minimum-size subarray >= target (positive values), or longest subarray/substring with at most K distinct elements.',
  ARRAY['Contiguous subarray or substring with fixed length K.', 'Longest or shortest contiguous segment satisfying a monotonic constraint.', 'At most K distinct elements or K flips allowed.']::TEXT[], ARRAY['contiguous', 'subarray', 'substring', 'at most K', 'window', 'consecutive']::TEXT[], 'arr = [2,3,1,2,4,3], target = 7 -> [2,3,1,2] sum=8 -> shrink to [3,1,2] -> expand [1,2,4] len=3 -> [4,3] len=2.', ARRAY['Initialize left = 0 and window state (sum, frequency map, or deque).', 'Iterate right from 0 to n - 1 and incorporate arr[right].', 'While window condition requires contraction, update best (min-window) and remove arr[left++].', 'Update best answer for max-window problems.']::TEXT[], 'int left = 0;

for (int right = 0; right < n; right++) {
    // Add arr[right] to current window
    while (/* window is invalid */) {
        // Remove arr[left]
        left++;
    }
    // Update answer
}',
  'O(n)', 'O(1) to O(k)', ARRAY['Applying variable-size two-pointer sum windows to arrays with negative numbers.', 'Updating the answer at the wrong point (before vs after the while-shrink loop).']::TEXT[], 10, 5, 2
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'sliding-window'
ON CONFLICT (topic_id, pattern_id) DO UPDATE SET
  introduction = EXCLUDED.introduction,
  detailed_explanation = EXCLUDED.detailed_explanation,
  how_it_works = EXCLUDED.how_it_works,
  when_to_use = EXCLUDED.when_to_use,
  recognition_clues = EXCLUDED.recognition_clues,
  problem_keywords = EXCLUDED.problem_keywords,
  visual_dry_run = EXCLUDED.visual_dry_run,
  step_by_step_algorithm = EXCLUDED.step_by_step_algorithm,
  cpp_template = EXCLUDED.cpp_template,
  time_complexity = EXCLUDED.time_complexity,
  space_complexity = EXCLUDED.space_complexity,
  common_mistakes = EXCLUDED.common_mistakes,
  target_leetcode_count = EXCLUDED.target_leetcode_count,
  target_codeforces_count = EXCLUDED.target_codeforces_count,
  display_order = EXCLUDED.display_order;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  recognition_clues, problem_keywords, visual_dry_run, step_by_step_algorithm, cpp_template,
  time_complexity, space_complexity, common_mistakes, target_leetcode_count, target_codeforces_count, display_order
)
SELECT t.id, p.id, 'prefix-sum-difference-array', 'Prefix Sum stores cumulative array totals P[i+1] = P[i] + A[i] for O(1) range sum queries, while Difference Arrays apply batch range updates in O(1) per update.', 'Variations include Basic 1D Prefix Sum, Prefix Sum + Hashing (for negative numbers), Prefix Sum + Frequency Counting, Prefix Sum Modulo K, Difference Array (D[L]+=X, D[R+1]-=X), and 2D Prefix Sum. Do not use when point updates and range queries interleave dynamically (use Fenwick/Segment Tree).', 'Precompute P[0]=0 and P[i+1]=P[i]+A[i]. Answer sum(L, R) as P[R+1]-P[L]. For difference arrays, apply +X at L and -X at R+1, then take a prefix sum.', 'Use for multiple range sum queries, subarray sum equals K (with negatives), equal sum partitions, and batch range updates.',
  ARRAY['Multiple immutable range sum or submatrix sum queries.', 'Count subarrays with sum equal to K or divisible by K.', 'Apply many [L, R] range increments before reading the final array.']::TEXT[], ARRAY['range sum', 'prefix', 'subarray sum equals k', 'divisible by k', 'difference array']::TEXT[], 'A = [2, 4, 1, 3] -> P = [0, 2, 6, 7, 10]. sum(1, 3) = P[4] - P[1] = 10 - 2 = 8.', ARRAY['Allocate prefix array of size n + 1 initialized to 0 (using long long).', 'Compute prefix[i + 1] = prefix[i] + arr[i].', 'For Prefix + Hash problems, store seen prefix sums (starting with count[0] = 1).', 'For Difference Arrays, update D[L] += X and D[R + 1] -= X, then accumulate.']::TEXT[], 'vector<long long> prefix(n + 1, 0);
for (int i = 0; i < n; i++) {
    prefix[i + 1] = prefix[i] + arr[i];
}

auto rangeSum = [&](int l, int r) -> long long {
    return prefix[r + 1] - prefix[l];
};',
  'O(n) preprocessing, O(1) per query', 'O(n)', ARRAY['Forgetting long long for cumulative sums.', 'Omitting count[0] = 1 in Prefix Sum + HashMap subarray counting.', 'Off-by-one on D[R + 1] bounds check in difference arrays.']::TEXT[], 10, 5, 3
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'prefix-sum-difference-array'
ON CONFLICT (topic_id, pattern_id) DO UPDATE SET
  introduction = EXCLUDED.introduction,
  detailed_explanation = EXCLUDED.detailed_explanation,
  how_it_works = EXCLUDED.how_it_works,
  when_to_use = EXCLUDED.when_to_use,
  recognition_clues = EXCLUDED.recognition_clues,
  problem_keywords = EXCLUDED.problem_keywords,
  visual_dry_run = EXCLUDED.visual_dry_run,
  step_by_step_algorithm = EXCLUDED.step_by_step_algorithm,
  cpp_template = EXCLUDED.cpp_template,
  time_complexity = EXCLUDED.time_complexity,
  space_complexity = EXCLUDED.space_complexity,
  common_mistakes = EXCLUDED.common_mistakes,
  target_leetcode_count = EXCLUDED.target_leetcode_count,
  target_codeforces_count = EXCLUDED.target_codeforces_count,
  display_order = EXCLUDED.display_order;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  recognition_clues, problem_keywords, visual_dry_run, step_by_step_algorithm, cpp_template,
  time_complexity, space_complexity, common_mistakes, target_leetcode_count, target_codeforces_count, display_order
)
SELECT t.id, p.id, 'hashing-frequency-counting', 'Hashing stores previously seen values, complement targets, or element frequencies for O(1) average lookup.', 'In C++, use unordered_map / unordered_set for O(1) average lookup or map / set when ordered keys are needed. Do not use when strict O(1) auxiliary space is required or when sorted order alone suffices.', 'Traverse the array once, checking whether the needed complement or prior state already exists in the hash table before or while recording the current element.', 'Use for Two Sum in unsorted arrays, duplicate detection, anagram grouping, frequency sorting, and longest consecutive sequence.',
  ARRAY['Find duplicate elements or check if a value appeared before.', 'Count element frequencies or group anagrams by canonical signature.', 'Find pairs matching a target in an unsorted array in O(n) time.']::TEXT[], ARRAY['duplicate', 'frequency', 'anagram', 'unsorted pair', 'consecutive sequence']::TEXT[], 'nums = [2, 7, 11, 15], target = 9 -> see 2 (need 7, store 2->0) -> see 7 (need 2, found idx 0!).', ARRAY['Choose unordered_map/unordered_set (or fixed array[26] for lowercase letters).', 'Iterate through elements, querying complement or updating frequency.', 'Return result or aggregate frequency buckets.']::TEXT[], 'unordered_map<int, int> freq;
for (int x : arr) {
    freq[x]++;
}',
  'O(n) average (O(n^2) worst-case hash collision)', 'O(n)', ARRAY['Matching an element with itself before checking/inserting in the right order.', 'Using custom pair/vector keys in unordered_map without a hash functor.']::TEXT[], 10, 5, 4
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'hashing-frequency-counting'
ON CONFLICT (topic_id, pattern_id) DO UPDATE SET
  introduction = EXCLUDED.introduction,
  detailed_explanation = EXCLUDED.detailed_explanation,
  how_it_works = EXCLUDED.how_it_works,
  when_to_use = EXCLUDED.when_to_use,
  recognition_clues = EXCLUDED.recognition_clues,
  problem_keywords = EXCLUDED.problem_keywords,
  visual_dry_run = EXCLUDED.visual_dry_run,
  step_by_step_algorithm = EXCLUDED.step_by_step_algorithm,
  cpp_template = EXCLUDED.cpp_template,
  time_complexity = EXCLUDED.time_complexity,
  space_complexity = EXCLUDED.space_complexity,
  common_mistakes = EXCLUDED.common_mistakes,
  target_leetcode_count = EXCLUDED.target_leetcode_count,
  target_codeforces_count = EXCLUDED.target_codeforces_count,
  display_order = EXCLUDED.display_order;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  recognition_clues, problem_keywords, visual_dry_run, step_by_step_algorithm, cpp_template,
  time_complexity, space_complexity, common_mistakes, target_leetcode_count, target_codeforces_count, display_order
)
SELECT t.id, p.id, 'kadanes-algorithm-maximum-subarray', 'Kadane''s Algorithm finds the maximum sum of a contiguous subarray in O(n) time and O(1) space by deciding at each step whether to extend or restart.', 'Initialize currentSum and maxSum with arr[0] to handle all-negative arrays. Extensions include circular subarrays (total - minSubarray), maximum product (track both maxProd and minProd), one deletion, and DP state transitions. Do not use for non-contiguous subsequences.', 'At index i, set currentSum = max(arr[i], currentSum + arr[i]) and update maxSum = max(maxSum, currentSum).', 'Use for maximum/minimum contiguous subarray sum, circular subarray sum, or subarray optimization with one modification.',
  ARRAY['Maximum sum or product of a contiguous subarray.', 'Circular array maximum contiguous sum.', 'Maximum subarray sum with at most one deletion or transformation.']::TEXT[], ARRAY['maximum subarray', 'contiguous sum', 'circular', 'product subarray', 'one deletion']::TEXT[], 'arr = [-2, 1, -3, 4, -1, 2, 1] -> cur: -2, 1, -2, 4, 3, 5, 6 -> maxSum = 6.', ARRAY['Initialize currentSum = arr[0] and maxSum = arr[0].', 'For i from 1 to n - 1, compute currentSum = max((long long)arr[i], currentSum + arr[i]).', 'Update maxSum = max(maxSum, currentSum).']::TEXT[], 'long long currentSum = arr[0];
long long maxSum = arr[0];

for (int i = 1; i < n; i++) {
    currentSum = max((long long)arr[i], currentSum + arr[i]);
    maxSum = max(maxSum, currentSum);
}',
  'O(n)', 'O(1)', ARRAY['Initializing maxSum = 0, which fails when all array elements are negative.', 'Forgetting to handle the all-negative edge case in circular maximum subarray (total == minSum).']::TEXT[], 10, 5, 5
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'kadanes-algorithm-maximum-subarray'
ON CONFLICT (topic_id, pattern_id) DO UPDATE SET
  introduction = EXCLUDED.introduction,
  detailed_explanation = EXCLUDED.detailed_explanation,
  how_it_works = EXCLUDED.how_it_works,
  when_to_use = EXCLUDED.when_to_use,
  recognition_clues = EXCLUDED.recognition_clues,
  problem_keywords = EXCLUDED.problem_keywords,
  visual_dry_run = EXCLUDED.visual_dry_run,
  step_by_step_algorithm = EXCLUDED.step_by_step_algorithm,
  cpp_template = EXCLUDED.cpp_template,
  time_complexity = EXCLUDED.time_complexity,
  space_complexity = EXCLUDED.space_complexity,
  common_mistakes = EXCLUDED.common_mistakes,
  target_leetcode_count = EXCLUDED.target_leetcode_count,
  target_codeforces_count = EXCLUDED.target_codeforces_count,
  display_order = EXCLUDED.display_order;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  recognition_clues, problem_keywords, visual_dry_run, step_by_step_algorithm, cpp_template,
  time_complexity, space_complexity, common_mistakes, target_leetcode_count, target_codeforces_count, display_order
)
SELECT t.id, p.id, 'binary-search-on-arrays', 'Binary Search eliminates half of a monotonic search space at each iteration, achieving O(log n) index search or O(n log Range) answer-space optimization.', 'Variations include Classic Binary Search, Lower/Upper Bound, First & Last Occurrence, Rotated Sorted Array, Peak Element, 2D Matrix Search, and Binary Search on Answer. Do not use without a monotonic ordering or feasibility predicate.', 'Maintain search bounds [left, right]. Compute mid = left + (right - left) / 2 and discard the half guaranteed not to contain the target or optimal boundary.', 'Use for searching sorted/rotated arrays, lower/upper bounds, peak elements, or minimize-maximum / maximize-minimum problems.',
  ARRAY['Sorted or rotated sorted array with O(log n) requirement.', 'Find first or last occurrence of a target.', 'Minimize the maximum or maximize the minimum feasible value.']::TEXT[], ARRAY['sorted', 'rotated', 'O(log n)', 'peak', 'first and last', 'minimum capacity']::TEXT[], 'arr = [1, 3, 5, 7, 9], target = 7 -> L=0,R=4 mid=2(5<7) -> L=3,R=4 mid=3(7==7) -> return 3.', ARRAY['Establish tight search bounds [left, right].', 'Compute mid = left + (right - left) / 2 to avoid overflow.', 'Evaluate condition and shrink left or right strictly so the loop terminates.']::TEXT[], 'int left = 0;
int right = n - 1;

while (left <= right) {
    int mid = left + (right - left) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
}',
  'O(log n) (or O(n log Range) on answer space)', 'O(1)', ARRAY['Infinite loop from mid = left + (right - left) / 2 combined with left = mid.', 'Overflow in (left + right) / 2.']::TEXT[], 10, 5, 6
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'binary-search-on-arrays'
ON CONFLICT (topic_id, pattern_id) DO UPDATE SET
  introduction = EXCLUDED.introduction,
  detailed_explanation = EXCLUDED.detailed_explanation,
  how_it_works = EXCLUDED.how_it_works,
  when_to_use = EXCLUDED.when_to_use,
  recognition_clues = EXCLUDED.recognition_clues,
  problem_keywords = EXCLUDED.problem_keywords,
  visual_dry_run = EXCLUDED.visual_dry_run,
  step_by_step_algorithm = EXCLUDED.step_by_step_algorithm,
  cpp_template = EXCLUDED.cpp_template,
  time_complexity = EXCLUDED.time_complexity,
  space_complexity = EXCLUDED.space_complexity,
  common_mistakes = EXCLUDED.common_mistakes,
  target_leetcode_count = EXCLUDED.target_leetcode_count,
  target_codeforces_count = EXCLUDED.target_codeforces_count,
  display_order = EXCLUDED.display_order;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  recognition_clues, problem_keywords, visual_dry_run, step_by_step_algorithm, cpp_template,
  time_complexity, space_complexity, common_mistakes, target_leetcode_count, target_codeforces_count, display_order
)
SELECT t.id, p.id, 'sorting-and-partitioning', 'Sorting arranges elements according to a comparator, while partitioning divides an array around pivots or categories.', 'Includes Merge Sort, Quick Sort, Counting Sort, Dutch National Flag (3-way partitioning), Custom Comparators, Interval Merging, and Quickselect. Do not sort directly when original indices must be preserved unless paired as (value, index).', 'Sort with a problem-specific comparator (e.g., interval start or string concatenation order) or partition in-place using low/mid/high boundaries.', 'Use for merging/inserting intervals, 3-way color sorting, custom ordering (Largest Number), and Kth largest selection.',
  ARRAY['Merge or insert overlapping intervals.', 'Partition elements into 3 categories in-place (Dutch National Flag).', 'Find Kth smallest/largest element or custom-order strings/numbers.']::TEXT[], ARRAY['sort', 'intervals', 'partition', 'kth largest', 'custom comparator', 'merge']::TEXT[], 'intervals = [[1,3],[2,6],[8,10]] -> sorted -> [1,3] overlaps [2,6] -> merge to [1,6], keep [8,10].', ARRAY['Sort the array using std::sort or a custom comparator.', 'For intervals, track current merged interval and extend end if next.start <= cur.end.', 'For 3-way partitioning, maintain low, mid, and high pointers.']::TEXT[], 'sort(arr.begin(), arr.end());
sort(arr.begin(), arr.end(), greater<int>());',
  'O(n log n) comparison sort (O(n) for Dutch National Flag / avg Quickselect)', 'O(1) to O(n)', ARRAY['Comparator that violates strict weak ordering (using <= instead of <).', 'Forgetting to update mid only when swapping with low, not high, in Dutch National Flag.']::TEXT[], 10, 5, 7
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'sorting-and-partitioning'
ON CONFLICT (topic_id, pattern_id) DO UPDATE SET
  introduction = EXCLUDED.introduction,
  detailed_explanation = EXCLUDED.detailed_explanation,
  how_it_works = EXCLUDED.how_it_works,
  when_to_use = EXCLUDED.when_to_use,
  recognition_clues = EXCLUDED.recognition_clues,
  problem_keywords = EXCLUDED.problem_keywords,
  visual_dry_run = EXCLUDED.visual_dry_run,
  step_by_step_algorithm = EXCLUDED.step_by_step_algorithm,
  cpp_template = EXCLUDED.cpp_template,
  time_complexity = EXCLUDED.time_complexity,
  space_complexity = EXCLUDED.space_complexity,
  common_mistakes = EXCLUDED.common_mistakes,
  target_leetcode_count = EXCLUDED.target_leetcode_count,
  target_codeforces_count = EXCLUDED.target_codeforces_count,
  display_order = EXCLUDED.display_order;

-- 4. Upsert all 105 questions (unique on platform, platform_problem_id)
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Remove Duplicates from Sorted Array', 'leetcode'::platform_type, '26', 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/', 'easy'::question_difficulty, NULL, 'Compact unique elements in-place using a slow write pointer and fast read pointer.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Remove Element', 'leetcode'::platform_type, '27', 'https://leetcode.com/problems/remove-element/', 'easy'::question_difficulty, NULL, 'Partition non-target elements to the front in-place with O(1) space.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Merge Sorted Array', 'leetcode'::platform_type, '88', 'https://leetcode.com/problems/merge-sorted-array/', 'easy'::question_difficulty, NULL, 'Merge two sorted arrays from the back to avoid overwriting unconsumed elements.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Squares of a Sorted Array', 'leetcode'::platform_type, '977', 'https://leetcode.com/problems/squares-of-a-sorted-array/', 'easy'::question_difficulty, NULL, 'Compare absolute values from both ends to fill squared results from largest to smallest.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Two Sum II - Input Array Is Sorted', 'leetcode'::platform_type, '167', 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', 'medium'::question_difficulty, NULL, 'Converge left and right pointers on a sorted array to match target sum in O(1) space.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Container With Most Water', 'leetcode'::platform_type, '11', 'https://leetcode.com/problems/container-with-most-water/', 'medium'::question_difficulty, NULL, 'Advance the shorter boundary pointer because moving the taller one cannot increase area.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('3Sum', 'leetcode'::platform_type, '15', 'https://leetcode.com/problems/3sum/', 'medium'::question_difficulty, NULL, 'Sort and fix one anchor element, then solve 2Sum with duplicate skipping.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('3Sum Closest', 'leetcode'::platform_type, '16', 'https://leetcode.com/problems/3sum-closest/', 'medium'::question_difficulty, NULL, 'Track minimum absolute difference while converging pointers for each fixed anchor.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('4Sum', 'leetcode'::platform_type, '18', 'https://leetcode.com/problems/4sum/', 'medium'::question_difficulty, NULL, 'Nest two anchors with inner two-pointer convergence and careful overflow/duplicate handling.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Trapping Rain Water', 'leetcode'::platform_type, '42', 'https://leetcode.com/problems/trapping-rain-water/', 'hard'::question_difficulty, NULL, 'Maintain running leftMax and rightMax with converging pointers in O(1) space.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sereja and Dima', 'codeforces'::platform_type, '381A', 'https://codeforces.com/problemset/problem/381/A', 'easy'::question_difficulty, 800, 'Simulate greedy turn-based selection from both ends of a card row.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Prepend and Append', 'codeforces'::platform_type, '1791C', 'https://codeforces.com/problemset/problem/1791/C', 'easy'::question_difficulty, 800, 'Shrink opposite ends while characters differ to find the shortest possible initial string.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Alice, Bob and Chocolate', 'codeforces'::platform_type, '6C', 'https://codeforces.com/problemset/problem/6/C', 'easy'::question_difficulty, 1200, 'Advance left and right consumption timers simultaneously from both ends.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Three Parts of the Array', 'codeforces'::platform_type, '1006C', 'https://codeforces.com/problemset/problem/1006/C', 'easy'::question_difficulty, 1200, 'Converge prefix and suffix sums from opposite ends to maximize equal boundary sum.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Pair of Topics', 'codeforces'::platform_type, '1324D', 'https://codeforces.com/problemset/problem/1324/D', 'medium'::question_difficulty, 1400, 'Rearrange inequality to (a_i - b_i) + (a_j - b_j) > 0, sort differences, and count pairs.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Average Subarray I', 'leetcode'::platform_type, '643', 'https://leetcode.com/problems/maximum-average-subarray-i/', 'easy'::question_difficulty, NULL, 'Maintain a fixed-size K-element window sum to find the maximum average in O(N).', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Minimum Size Subarray Sum', 'leetcode'::platform_type, '209', 'https://leetcode.com/problems/minimum-size-subarray-sum/', 'medium'::question_difficulty, NULL, 'Contract a variable-size window from the left whenever running sum >= target.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Longest Substring Without Repeating Characters', 'leetcode'::platform_type, '3', 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', 'medium'::question_difficulty, NULL, 'Track last-seen character positions to keep all characters inside [left, right] unique.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Longest Repeating Character Replacement', 'leetcode'::platform_type, '424', 'https://leetcode.com/problems/longest-repeating-character-replacement/', 'medium'::question_difficulty, NULL, 'Maintain windowSize - maxFreq <= k while expanding right.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Find All Anagrams in a String', 'leetcode'::platform_type, '438', 'https://leetcode.com/problems/find-all-anagrams-in-a-string/', 'medium'::question_difficulty, NULL, 'Slide a fixed-length frequency signature across the text string.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Permutation in String', 'leetcode'::platform_type, '567', 'https://leetcode.com/problems/permutation-in-string/', 'medium'::question_difficulty, NULL, 'Check if any fixed-size window matches the target character frequency distribution.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Fruit Into Baskets', 'leetcode'::platform_type, '904', 'https://leetcode.com/problems/fruit-into-baskets/', 'medium'::question_difficulty, NULL, 'Find longest contiguous subarray containing at most 2 distinct fruit types.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Max Consecutive Ones III', 'leetcode'::platform_type, '1004', 'https://leetcode.com/problems/max-consecutive-ones-iii/', 'medium'::question_difficulty, NULL, 'Maintain at most K zeros inside a contiguous binary window.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Minimum Window Substring', 'leetcode'::platform_type, '76', 'https://leetcode.com/problems/minimum-window-substring/', 'hard'::question_difficulty, NULL, 'Use need/have frequency counters to contract the shortest substring covering t.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sliding Window Maximum', 'leetcode'::platform_type, '239', 'https://leetcode.com/problems/sliding-window-maximum/', 'hard'::question_difficulty, NULL, 'Maintain a monotonic decreasing deque of indices over a fixed-size K window.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Fence', 'codeforces'::platform_type, '363B', 'https://codeforces.com/problemset/problem/363/B', 'easy'::question_difficulty, 1100, 'Find the K-length contiguous plank segment with minimum total height.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Black and White Stripe', 'codeforces'::platform_type, '1690D', 'https://codeforces.com/problemset/problem/1690/D', 'easy'::question_difficulty, 1000, 'Minimize white cells inside any fixed K-length window.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Ski Resort', 'codeforces'::platform_type, '1840C', 'https://codeforces.com/problemset/problem/1840/C', 'easy'::question_difficulty, 1000, 'Count valid subarrays of length >= k within maximal valid temperature runs.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Lecture Sleep', 'codeforces'::platform_type, '961B', 'https://codeforces.com/problemset/problem/961/B', 'easy'::question_difficulty, 1200, 'Maximize awake-gained theorems over a K-minute fixed window.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Books', 'codeforces'::platform_type, '279B', 'https://codeforces.com/problemset/problem/279/B', 'medium'::question_difficulty, 1400, 'Find the longest contiguous book sequence whose sum of reading times <= t.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Running Sum of 1D Array', 'leetcode'::platform_type, '1480', 'https://leetcode.com/problems/running-sum-of-1d-array/', 'easy'::question_difficulty, NULL, 'Compute basic cumulative prefix sums in a single pass.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Range Sum Query - Immutable', 'leetcode'::platform_type, '303', 'https://leetcode.com/problems/range-sum-query-immutable/', 'easy'::question_difficulty, NULL, 'Precompute prefix[i+1] to answer immutable sumRange(left, right) in O(1).', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Find Pivot Index', 'leetcode'::platform_type, '724', 'https://leetcode.com/problems/find-pivot-index/', 'easy'::question_difficulty, NULL, 'Compare left prefix sum against totalSum - leftSum - nums[i].', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Find the Highest Altitude', 'leetcode'::platform_type, '1732', 'https://leetcode.com/problems/find-the-highest-altitude/', 'easy'::question_difficulty, NULL, 'Track running prefix sum of altitude gains and record the maximum.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Number of Ways to Split Array', 'leetcode'::platform_type, '2270', 'https://leetcode.com/problems/number-of-ways-to-split-array/', 'medium'::question_difficulty, NULL, 'Count indices where prefix sum >= suffix sum using 64-bit totals.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Subarray Sum Equals K', 'leetcode'::platform_type, '560', 'https://leetcode.com/problems/subarray-sum-equals-k/', 'medium'::question_difficulty, NULL, 'Count prior prefix sums equal to currentSum - k using a hash map (handles negatives).', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Continuous Subarray Sum', 'leetcode'::platform_type, '523', 'https://leetcode.com/problems/continuous-subarray-sum/', 'medium'::question_difficulty, NULL, 'Store earliest index of each prefixSum % k to detect multiples of k of length >= 2.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Contiguous Array', 'leetcode'::platform_type, '525', 'https://leetcode.com/problems/contiguous-array/', 'medium'::question_difficulty, NULL, 'Map 0 -> -1 and track earliest index of each running balance.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Subarray Sums Divisible by K', 'leetcode'::platform_type, '974', 'https://leetcode.com/problems/subarray-sums-divisible-by-k/', 'medium'::question_difficulty, NULL, 'Normalize negative remainders ((sum % k) + k) % k and count matching modulo frequencies.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Number of Submatrices That Sum to Target', 'leetcode'::platform_type, '1074', 'https://leetcode.com/problems/number-of-submatrices-that-sum-to-target/', 'hard'::question_difficulty, NULL, 'Fix top/bottom row pairs and apply 1D Prefix Sum + HashMap across columns.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Kuriyama Mirai''s Stones', 'codeforces'::platform_type, '433B', 'https://codeforces.com/problemset/problem/433/B', 'easy'::question_difficulty, 1200, 'Build prefix sums over both original and sorted arrays for O(1) range queries.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Greg and Array', 'codeforces'::platform_type, '295A', 'https://codeforces.com/problemset/problem/295/A', 'medium'::question_difficulty, 1400, 'Apply difference array first on operation counts, then second difference array on array values.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Little Girl and Maximum Sum', 'codeforces'::platform_type, '276C', 'https://codeforces.com/problemset/problem/276/C', 'medium'::question_difficulty, 1500, 'Count query frequencies via difference array, then pair largest counts with largest values.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Number of Ways', 'codeforces'::platform_type, '466C', 'https://codeforces.com/problemset/problem/466/C', 'medium'::question_difficulty, 1700, 'Count positions with prefix == total/3 and suffix == total/3 when total % 3 == 0.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Good Subarrays', 'codeforces'::platform_type, '1398C', 'https://codeforces.com/problemset/problem/1398/C', 'medium'::question_difficulty, 1600, 'Transform sum(l,r) = r - l + 1 into prefix[r] - r == prefix[l-1] - (l-1).', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Two Sum', 'leetcode'::platform_type, '1', 'https://leetcode.com/problems/two-sum/', 'easy'::question_difficulty, NULL, 'Store value -> index in an unordered_map to find target - nums[i] in O(1) average.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Contains Duplicate', 'leetcode'::platform_type, '217', 'https://leetcode.com/problems/contains-duplicate/', 'easy'::question_difficulty, NULL, 'Detect repeated elements in O(n) average using an unordered_set.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Valid Anagram', 'leetcode'::platform_type, '242', 'https://leetcode.com/problems/valid-anagram/', 'easy'::question_difficulty, NULL, 'Compare character frequency distributions of two strings.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Group Anagrams', 'leetcode'::platform_type, '49', 'https://leetcode.com/problems/group-anagrams/', 'medium'::question_difficulty, NULL, 'Group strings sharing the same sorted key or 26-letter frequency signature.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Top K Frequent Elements', 'leetcode'::platform_type, '347', 'https://leetcode.com/problems/top-k-frequent-elements/', 'medium'::question_difficulty, NULL, 'Count frequencies in a hash map, then extract top K via bucket sort or heap.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Longest Consecutive Sequence', 'leetcode'::platform_type, '128', 'https://leetcode.com/problems/longest-consecutive-sequence/', 'medium'::question_difficulty, NULL, 'Insert into a hash set and only start counting upward when num - 1 is absent.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Valid Sudoku', 'leetcode'::platform_type, '36', 'https://leetcode.com/problems/valid-sudoku/', 'medium'::question_difficulty, NULL, 'Track seen digits per row, column, and 3x3 box.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sort Characters By Frequency', 'leetcode'::platform_type, '451', 'https://leetcode.com/problems/sort-characters-by-frequency/', 'medium'::question_difficulty, NULL, 'Count character frequencies and reconstruct output by descending count.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Check If Array Pairs Are Divisible by K', 'leetcode'::platform_type, '1497', 'https://leetcode.com/problems/check-if-array-pairs-are-divisible-by-k/', 'medium'::question_difficulty, NULL, 'Count normalized modulo k remainders and verify freq[r] == freq[k - r].', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Contains Duplicate III', 'leetcode'::platform_type, '220', 'https://leetcode.com/problems/contains-duplicate-iii/', 'hard'::question_difficulty, NULL, 'Maintain value-bucketed hash map or ordered set over a sliding indexDiff window.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Registration System', 'codeforces'::platform_type, '4C', 'https://codeforces.com/problemset/problem/4/C', 'medium'::question_difficulty, 1300, 'Track username occurrence counts in a hash map to append suffixes on collision.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Same Differences', 'codeforces'::platform_type, '1520D', 'https://codeforces.com/problemset/problem/1520/D', 'easy'::question_difficulty, 1200, 'Rewrite a_j - a_i = j - i as a_j - j == a_i - i and count equal keys.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Vitaliy and Pie', 'codeforces'::platform_type, '525A', 'https://codeforces.com/problemset/problem/525/A', 'easy'::question_difficulty, 1100, 'Maintain available key frequencies while traversing alternating rooms and doors.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Winner', 'codeforces'::platform_type, '2A', 'https://codeforces.com/problemset/problem/2/A', 'medium'::question_difficulty, 1500, 'Accumulate final scores per player, then replay rounds to find first to reach max score.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Zero Quantity Maximization', 'codeforces'::platform_type, '1133D', 'https://codeforces.com/problemset/problem/1133/D', 'medium'::question_difficulty, 1500, 'Normalize slope ratios (-b_i / a_i) by GCD to count maximum identical c candidates.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Subarray', 'leetcode'::platform_type, '53', 'https://leetcode.com/problems/maximum-subarray/', 'medium'::question_difficulty, NULL, 'Classic Kadane recurrence choosing between extending currentSum or starting at nums[i].', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Sum Circular Subarray', 'leetcode'::platform_type, '918', 'https://leetcode.com/problems/maximum-sum-circular-subarray/', 'medium'::question_difficulty, NULL, 'Take max(normalMax, totalSum - normalMin) with all-negative guard.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Product Subarray', 'leetcode'::platform_type, '152', 'https://leetcode.com/problems/maximum-product-subarray/', 'medium'::question_difficulty, NULL, 'Track both running maxProd and minProd to handle sign flips from negative numbers.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Subarray Sum with One Deletion', 'leetcode'::platform_type, '1186', 'https://leetcode.com/problems/maximum-subarray-sum-with-one-deletion/', 'medium'::question_difficulty, NULL, 'Maintain best subarray ending at i with 0 deletions and with 1 deletion.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Absolute Sum of Any Subarray', 'leetcode'::platform_type, '1749', 'https://leetcode.com/problems/maximum-absolute-sum-of-any-subarray/', 'medium'::question_difficulty, NULL, 'Compute max(maxSubarraySum, abs(minSubarraySum)) via dual Kadane.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('K Concatenation Maximum Sum', 'leetcode'::platform_type, '1191', 'https://leetcode.com/problems/k-concatenation-maximum-sum/', 'medium'::question_difficulty, NULL, 'Combine Kadane on 1 or 2 copies with positive totalSum * (k - 2) middle copies.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Score Of Spliced Array', 'leetcode'::platform_type, '2321', 'https://leetcode.com/problems/maximum-score-of-spliced-array/', 'hard'::question_difficulty, NULL, 'Apply Kadane on element-wise gain arrays (nums2[i] - nums1[i]) and vice versa.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Subarray Sum After One Operation', 'leetcode'::platform_type, '1746', 'https://leetcode.com/problems/maximum-subarray-sum-after-one-operation/', 'medium'::question_difficulty, NULL, 'Track DP states for subarray ending at i with 0 squarings and 1 squaring.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Longest Turbulent Subarray', 'leetcode'::platform_type, '978', 'https://leetcode.com/problems/longest-turbulent-subarray/', 'medium'::question_difficulty, NULL, 'Subarray DP/Kadane extension: maintain alternating up/down run lengths at each index.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Length of Subarray With Positive Product', 'leetcode'::platform_type, '1567', 'https://leetcode.com/problems/maximum-length-of-subarray-with-positive-product/', 'medium'::question_difficulty, NULL, 'Subarray DP extension: track longest positive-product and negative-product lengths.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Flipping Game', 'codeforces'::platform_type, '327A', 'https://codeforces.com/problemset/problem/327/A', 'easy'::question_difficulty, 1200, 'Map 0->+1 and 1->-1, then run Kadane to maximize net gain from one flip.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Beautiful Array', 'codeforces'::platform_type, '1155D', 'https://codeforces.com/problemset/problem/1155/D', 'hard'::question_difficulty, 1900, 'Multi-state Kadane DP tracking before, inside, and after multiplying a segment by x.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Subarray', 'codeforces'::platform_type, '1796D', 'https://codeforces.com/problemset/problem/1796/D', 'hard'::question_difficulty, 2000, 'DP/Kadane over subarray with exactly k elements incremented by x and others decremented.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Big Maximum Sum', 'codeforces'::platform_type, '75D', 'https://codeforces.com/problemset/problem/75/D', 'hard'::question_difficulty, 2000, 'Precompute total, maxPrefix, maxSuffix, and maxSubarray per block, then chain with Kadane.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Maximum Sum Subarrays', 'codeforces'::platform_type, '1910E', 'https://codeforces.com/problemset/problem/1910/E', 'hard'::question_difficulty, 2100, 'Select two disjoint subarrays maximizing total sum via forward/backward Kadane DP.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Binary Search', 'leetcode'::platform_type, '704', 'https://leetcode.com/problems/binary-search/', 'easy'::question_difficulty, NULL, 'Classic iterative binary search over a sorted integer array in O(log n).', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Search Insert Position', 'leetcode'::platform_type, '35', 'https://leetcode.com/problems/search-insert-position/', 'easy'::question_difficulty, NULL, 'Compute lower_bound index where target belongs in sorted order.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Find First and Last Position of Element in Sorted Array', 'leetcode'::platform_type, '34', 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/', 'medium'::question_difficulty, NULL, 'Run two binary searches (leftmost and rightmost boundary) for target.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Search in Rotated Sorted Array', 'leetcode'::platform_type, '33', 'https://leetcode.com/problems/search-in-rotated-sorted-array/', 'medium'::question_difficulty, NULL, 'Identify which half [left..mid] or [mid..right] is sorted and check target range.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Find Minimum in Rotated Sorted Array', 'leetcode'::platform_type, '153', 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', 'medium'::question_difficulty, NULL, 'Compare nums[mid] against nums[right] to locate the rotation pivot.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Find Peak Element', 'leetcode'::platform_type, '162', 'https://leetcode.com/problems/find-peak-element/', 'medium'::question_difficulty, NULL, 'Move toward the ascending neighbor nums[mid] < nums[mid + 1] to guarantee a peak.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Search a 2D Matrix', 'leetcode'::platform_type, '74', 'https://leetcode.com/problems/search-a-2d-matrix/', 'medium'::question_difficulty, NULL, 'Map 1D index [0..m*n-1] to (mid / n, mid % n) for O(log(mn)) search.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Koko Eating Bananas', 'leetcode'::platform_type, '875', 'https://leetcode.com/problems/koko-eating-bananas/', 'medium'::question_difficulty, NULL, 'Binary search the minimum eating speed k satisfying total hours <= h.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Capacity To Ship Packages Within D Days', 'leetcode'::platform_type, '1011', 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/', 'medium'::question_difficulty, NULL, 'Binary search the minimum ship weight capacity between max(weights) and sum(weights).', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Find Minimum in Rotated Sorted Array II', 'leetcode'::platform_type, '154', 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array-ii/', 'hard'::question_difficulty, NULL, 'Handle duplicate elements by shrinking right-- when nums[mid] == nums[right].', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Interesting Drink', 'codeforces'::platform_type, '706B', 'https://codeforces.com/problemset/problem/706/B', 'easy'::question_difficulty, 1100, 'Sort shop prices and answer each budget query using upper_bound.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Worms', 'codeforces'::platform_type, '474B', 'https://codeforces.com/problemset/problem/474/B', 'easy'::question_difficulty, 1200, 'Build prefix sums of pile sizes and binary search with lower_bound.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Queries about Less or Equal Elements', 'codeforces'::platform_type, '600B', 'https://codeforces.com/problemset/problem/600/B', 'medium'::question_difficulty, 1300, 'Sort array a and use upper_bound for each query element in b.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Hamburgers', 'codeforces'::platform_type, '371C', 'https://codeforces.com/problemset/problem/371/C', 'medium'::question_difficulty, 1600, 'Binary search maximum number of hamburgers producible within ruble budget.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sagheer and Nubian Market', 'codeforces'::platform_type, '812C', 'https://codeforces.com/problemset/problem/812/C', 'medium'::question_difficulty, 1500, 'Binary search item count k; for fixed k, sort adjusted costs a_i + i*k and sum smallest k.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Height Checker', 'leetcode'::platform_type, '1051', 'https://leetcode.com/problems/height-checker/', 'easy'::question_difficulty, NULL, 'Compare original array against sorted expected heights to count mismatches.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sort Array by Increasing Frequency', 'leetcode'::platform_type, '1636', 'https://leetcode.com/problems/sort-array-by-increasing-frequency/', 'easy'::question_difficulty, NULL, 'Sort with a custom comparator ordered by ascending frequency then descending value.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sort Colors', 'leetcode'::platform_type, '75', 'https://leetcode.com/problems/sort-colors/', 'medium'::question_difficulty, NULL, 'Dutch National Flag 3-way in-place partitioning around 0, 1, and 2.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sort an Array', 'leetcode'::platform_type, '912', 'https://leetcode.com/problems/sort-an-array/', 'medium'::question_difficulty, NULL, 'Implement O(n log n) merge sort or heap sort without relying on built-in sort.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Merge Intervals', 'leetcode'::platform_type, '56', 'https://leetcode.com/problems/merge-intervals/', 'medium'::question_difficulty, NULL, 'Sort intervals by start time and merge any interval where next.start <= current.end.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Insert Interval', 'leetcode'::platform_type, '57', 'https://leetcode.com/problems/insert-interval/', 'medium'::question_difficulty, NULL, 'Emit non-overlapping left intervals, merge overlapping middle, and emit right intervals.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Largest Number', 'leetcode'::platform_type, '179', 'https://leetcode.com/problems/largest-number/', 'medium'::question_difficulty, NULL, 'Sort stringified numbers using custom comparator (a + b > b + a).', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('H-Index', 'leetcode'::platform_type, '274', 'https://leetcode.com/problems/h-index/', 'medium'::question_difficulty, NULL, 'Sort citations descending (or bucket count) to find largest h with >= h citations >= h.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Kth Largest Element in an Array', 'leetcode'::platform_type, '215', 'https://leetcode.com/problems/kth-largest-element-in-an-array/', 'medium'::question_difficulty, NULL, 'Partition around random pivot via Quickselect (or min-heap) for Kth largest.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Create Sorted Array through Instructions', 'leetcode'::platform_type, '1649', 'https://leetcode.com/problems/create-sorted-array-through-instructions/', 'hard'::question_difficulty, NULL, 'Count smaller and larger elements dynamically using Merge Sort inversion / Fenwick.', 'function_based'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sasha and Array Coloring', 'codeforces'::platform_type, '1843A', 'https://codeforces.com/problemset/problem/1843/A', 'easy'::question_difficulty, 800, 'Sort array and pair smallest with largest elements to maximize color cost sum.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Parity Sort', 'codeforces'::platform_type, '1851B', 'https://codeforces.com/problemset/problem/1851/B', 'easy'::question_difficulty, 800, 'Sort a copy and verify every index retains the same parity as its sorted target.', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Assembly via Minimums', 'codeforces'::platform_type, '1857C', 'https://codeforces.com/problemset/problem/1857/C', 'easy'::question_difficulty, 1200, 'Sort pairwise minimums and reconstruct array by stepping stride (n - 1 - i).', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Sort the Array', 'codeforces'::platform_type, '451B', 'https://codeforces.com/problemset/problem/451/B', 'medium'::question_difficulty, 1300, 'Compare against sorted copy to find leftmost/rightmost mismatch and test reversing [l, r].', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;
INSERT INTO public.questions (title, platform, platform_problem_id, canonical_url, difficulty, codeforces_rating, learning_objective, submission_format, is_published) VALUES ('Vanya and Lanterns', 'codeforces'::platform_type, '492B', 'https://codeforces.com/problemset/problem/492/B', 'easy'::question_difficulty, 1200, 'Sort lantern coordinates and take max(first, l - last, maxGap / 2.0).', 'full_program_io'::submission_format, TRUE) ON CONFLICT (platform, platform_problem_id) DO UPDATE SET title = EXCLUDED.title, canonical_url = EXCLUDED.canonical_url, difficulty = EXCLUDED.difficulty, codeforces_rating = EXCLUDED.codeforces_rating, learning_objective = EXCLUDED.learning_objective, submission_format = EXCLUDED.submission_format;

-- 5. Assign primary and secondary TopicPattern associations (without double-counting in Arrays)
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 1
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '26'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 2
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '27'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 3
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '88'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '88'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 4
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '977'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 5
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '167'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 6
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '11'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 7
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '15'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '15'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 8
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '16'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '16'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 9
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '18'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '18'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 10
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '42'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '42'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 11
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '381A'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 12
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1791C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 13
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '6C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 14
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1006C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1006C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 15
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1324D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1324D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 1
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '643'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 2
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '209'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 3
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '3'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '3'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 4
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '424'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '424'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 5
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '438'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '438'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 6
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '567'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '567'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 7
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '904'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '904'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 8
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1004'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 9
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '76'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '76'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 10
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '239'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 11
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '363B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '363B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 12
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1690D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 13
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1840C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 14
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '961B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '961B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 15
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '279B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '279B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 1
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1480'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 2
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '303'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 3
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '724'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 4
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1732'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 5
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '2270'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 6
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '560'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '560'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 7
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '523'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '523'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 8
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '525'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '525'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 9
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '974'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '974'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 10
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1074'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1074'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 11
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '433B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '433B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 12
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '295A'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 13
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '276C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '276C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 14
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '466C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 15
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1398C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1398C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 1
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 2
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '217'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 3
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '242'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 4
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '49'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '49'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 5
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '347'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '347'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 6
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '128'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 7
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '36'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 8
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '451'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '451'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 9
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1497'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 10
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '220'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '220'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 11
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '4C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 12
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1520D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 13
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '525A'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 14
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '2A'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 15
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1133D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 1
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '53'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 2
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '918'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 3
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '152'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 4
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1186'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 5
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1749'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1749'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 6
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1191'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1191'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 7
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '2321'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 8
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1746'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 9
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '978'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '978'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 10
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1567'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sliding-window'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1567'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 11
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '327A'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 12
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1155D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 13
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1796D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 14
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '75D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '75D'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 15
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'kadanes-algorithm-maximum-subarray'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1910E'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 1
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '704'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 2
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '35'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 3
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '34'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 4
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '33'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 5
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '153'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 6
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '162'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 7
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '74'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 8
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '875'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 9
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1011'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 10
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '154'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 11
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '706B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '706B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 12
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '474B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'prefix-sum-difference-array'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '474B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 13
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '600B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '600B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 14
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '371C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 15
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'binary-search-on-arrays'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '812C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '812C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 1
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1051'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 2
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1636'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'hashing-frequency-counting'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1636'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 3
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '75'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '75'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 4
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '912'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 5
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '56'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 6
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '57'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 7
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '179'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 8
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '274'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 9
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '215'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 10
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'leetcode'::platform_type AND q.platform_problem_id = '1649'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 11
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1843A'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1843A'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 12
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1851B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 13
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '1857C'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 14
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '451B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, FALSE, 99
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'two-pointers'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '451B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;
INSERT INTO public.question_pattern_assignments (question_id, topic_pattern_id, is_primary, progression_order)
SELECT q.id, tp.id, TRUE, 15
FROM public.questions q
JOIN public.topics t ON t.slug = 'arrays'
JOIN public.patterns p ON p.slug = 'sorting-and-partitioning'
JOIN public.topic_patterns tp ON tp.topic_id = t.id AND tp.pattern_id = p.id
WHERE q.platform = 'codeforces'::platform_type AND q.platform_problem_id = '492B'
ON CONFLICT (question_id, topic_pattern_id) DO NOTHING;

COMMIT;