import type { PatternContent } from "@/domain/patternContent";

export const DEEP_PATTERN_CONTENT: Record<string, PatternContent> = {
  "two-pointers": {
    slug: "two-pointers",
    title: "Two Pointers",
    oneSentenceDefinition:
      "Move two indices across sorted or structured data in a single coordinated pass so you never re-check pairs you already ruled out.",
    reachForItClues: [
      "The array is sorted (or sorting it does not break the answer) and you need pairs or triplets.",
      "You need to remove duplicates, partition values, or compact elements in O(1) extra memory.",
      "The problem asks for the best container or pair from opposite ends.",
    ],
    keywords: ["sorted array", "pair sum", "in-place", "O(1) space", "three sum", "container"],
    everydayAnalogy:
      "Imagine two people looking for a page sum in a numbered book: one starts at page 1, the other at the last page. If the sum is too big, only the person at the end steps backward; if too small, only the person at the start steps forward.",
    intuitionParagraphs: [
      "A brute-force pair check tests every (i, j) pair in O(N²). When the data is sorted, each comparison actually rules out an entire row or column of pairs at once.",
      "If nums[left] + nums[right] is already larger than target, pairing nums[right] with anything to the right of left will be even larger. So right can move left permanently without missing a valid pair.",
      "The same-direction variant uses one fast reader and one slow writer: fast inspects every element once, while slow marks the end of the kept region.",
    ],
    variations: [
      {
        id: "tp-opposite-ends",
        name: "Opposite-End Converging",
        whenToUse: "Sorted pair sum, 3Sum inner loop, or container with most water.",
        invariant: "Every pair outside [left, right] has already been ruled out.",
        timeComplexity: "O(N)",
        spaceComplexity: "O(1)",
        diagramNote: "L → · · · ← R (pointers move inward until L >= R)",
        cppTemplate: `#include <vector>
using namespace std;

bool hasPairWithSum(const vector<int>& nums, int target) {
    int left = 0, right = (int)nums.size() - 1;
    while (left < right) {
        long long sum = (long long)nums[left] + nums[right];
        if (sum == target) return true;
        if (sum < target) ++left;
        else --right;
    }
    return false;
}`,
      },
      {
        id: "tp-same-direction",
        name: "Same-Direction Read/Write",
        whenToUse: "Remove duplicates from sorted array, move zeroes, or in-place filtering.",
        invariant: "Elements in [0, write) are finalized and valid; fast scans [0, n).",
        timeComplexity: "O(N)",
        spaceComplexity: "O(1)",
        diagramNote: "write →   read →→ (write advances only on kept elements)",
        cppTemplate: `#include <vector>
using namespace std;

int removeDuplicatesSorted(vector<int>& nums) {
    if (nums.empty()) return 0;
    int write = 1;
    for (int read = 1; read < (int)nums.size(); ++read) {
        if (nums[read] != nums[write - 1]) {
            nums[write++] = nums[read];
        }
    }
    return write;
}`,
      },
      {
        id: "tp-three-way",
        name: "3-Way Partition (Dutch Flag)",
        whenToUse: "Sort 0s, 1s, and 2s in one pass without extra space.",
        invariant: "[0, low) are 0s, [low, mid) are 1s, (high, n-1] are 2s.",
        timeComplexity: "O(N)",
        spaceComplexity: "O(1)",
        diagramNote: "0s | low ... mid (unknown) ... high | 2s",
        cppTemplate: `#include <algorithm>
#include <vector>
using namespace std;

void sortColors(vector<int>& nums) {
    int low = 0, mid = 0, high = (int)nums.size() - 1;
    while (mid <= high) {
        if (nums[mid] == 0) swap(nums[low++], nums[mid++]);
        else if (nums[mid] == 1) ++mid;
        else swap(nums[mid], nums[high--]);
    }
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Sorted Pair Sum",
        input: "nums = [2, 4, 7, 11, 15], target = 15",
        steps: [
          { step: 1, state: "L=0 (2), R=4 (15)", decision: "2 + 15 = 17 > 15 → move R left to 3" },
          { step: 2, state: "L=0 (2), R=3 (11)", decision: "2 + 11 = 13 < 15 → move L right to 1" },
          { step: 3, state: "L=1 (4), R=3 (11)", decision: "4 + 11 = 15 == 15 → match found" },
        ],
        output: "true (indices 1 and 3)",
      },
      {
        title: "Dry Run 2: Remove Duplicates In-Place",
        input: "nums = [1, 1, 2, 2, 3]",
        steps: [
          { step: 1, state: "write=1, read=1 (val=1)", decision: "1 == nums[0] → skip, advance read" },
          { step: 2, state: "write=1, read=2 (val=2)", decision: "2 != nums[0] → write nums[1]=2, write=2" },
          { step: 3, state: "write=2, read=3 (val=2)", decision: "2 == nums[1] → skip" },
          { step: 4, state: "write=2, read=4 (val=3)", decision: "3 != nums[1] → write nums[2]=3, write=3" },
        ],
        output: "length = 3, prefix = [1, 2, 3]",
      },
    ],
    whenNotToUse: [
      {
        condition: "The array is unsorted and you must return original indices.",
        alternativeName: "Hashing & Frequency Counting",
        alternativeHref: "/patterns/arrays/hashing-frequency-counting",
        reason: "Sorting destroys original indices; a hash map finds complements in O(N) without sorting.",
      },
      {
        condition: "You need a contiguous subarray with a dynamic validity rule.",
        alternativeName: "Sliding Window",
        alternativeHref: "/patterns/arrays/sliding-window",
        reason: "Sliding Window maintains state across a contiguous range [L..R] rather than pairs.",
      },
    ],
    commonMistakes: [
      {
        title: "Advancing mid after swapping with high in 3-way partition",
        explanation:
          "The element swapped from high has not been inspected yet. Incrementing mid skips checking whether it is 0, 1, or 2.",
        wrongCpp: `if (nums[mid] == 2) {
    swap(nums[mid], nums[high--]);
    ++mid; // BUG: skips inspecting swapped value
}`,
        fixedCpp: `if (nums[mid] == 2) {
    swap(nums[mid], nums[high--]); // keep mid here to inspect it next
}`,
      },
      {
        title: "Integer overflow when summing two large ints",
        explanation: "Cast to long long before adding nums[left] + nums[right] when values can reach 10^9.",
      },
    ],
    complexityCheatSheet: [
      { variant: "Opposite-End Converging", time: "O(N)", space: "O(1)", note: "O(N log N) if sorting first" },
      { variant: "Same-Direction Read/Write", time: "O(N)", space: "O(1)", note: "In-place array compaction" },
      { variant: "3-Way Partition", time: "O(N)", space: "O(1)", note: "Single pass, three regions" },
    ],
    edgeCases: [
      { label: "Empty or size 1", handling: "Return 0 or false immediately before indexing right = n - 1." },
      { label: "Duplicates", handling: "Skip equal adjacent values in 3Sum after recording a valid tuple." },
      { label: "Overflow", handling: "Use long long for pair sums and area calculations." },
      { label: "Negative numbers", handling: "Opposite-end sum still works on sorted arrays with negatives." },
    ],
    nextInPath: { label: "Sliding Window", href: "/patterns/arrays/sliding-window" },
    isComplete: true,
  },

  "sliding-window": {
    slug: "sliding-window",
    title: "Sliding Window",
    oneSentenceDefinition:
      "Maintain a contiguous range [left..right] that expands to explore and shrinks when a constraint breaks, visiting each element at most twice.",
    reachForItClues: [
      "The problem asks for the longest, shortest, or count of contiguous subarrays or substrings.",
      "Adding an element monotonically increases (or worsens) the window metric, and removing from the left restores validity.",
      "Window size K is fixed, or you need the tightest range satisfying a condition.",
    ],
    keywords: ["contiguous subarray", "substring", "at most K", "window size K", "longest", "shortest"],
    everydayAnalogy:
      "Think of a caterpillar inching along a branch: its head stretches forward to grab more leaves, and whenever it gets too heavy, its tail catches up until it is balanced again.",
    intuitionParagraphs: [
      "Checking every subarray takes O(N²). If expanding right only adds to the window and shrinking left only removes from it, left never needs to move backward.",
      "In a fixed-size window of length K, each step adds nums[right] and drops nums[right - K] in O(1).",
      "In a variable-size window, right advances every iteration of the outer loop, while an inner while loop pulls left forward only as far as needed to restore the window invariant.",
    ],
    variations: [
      {
        id: "sw-fixed",
        name: "Fixed-Size Window",
        whenToUse: "Maximum sum, average, or count over every subarray of exact length K.",
        invariant: "Window [i - K + 1 .. i] always has exact length K once i >= K - 1.",
        timeComplexity: "O(N)",
        spaceComplexity: "O(1)",
        diagramNote: "[... L — K elements — R ...] slides by 1 each step",
        cppTemplate: `#include <algorithm>
#include <vector>
using namespace std;

long long maxSumFixedWindow(const vector<int>& nums, int k) {
    long long winSum = 0, best = 0;
    for (int i = 0; i < (int)nums.size(); ++i) {
        winSum += nums[i];
        if (i >= k) winSum -= nums[i - k];
        if (i == k - 1) best = winSum;
        else if (i >= k) best = max(best, winSum);
    }
    return best;
}`,
      },
      {
        id: "sw-variable-longest",
        name: "Variable Window (Longest Valid)",
        whenToUse: "Longest substring without repeating characters, or longest subarray with at most K distinct items.",
        invariant: "After the inner while loop, [left..right] is always valid.",
        timeComplexity: "O(N)",
        spaceComplexity: "O(K)",
        diagramNote: "Expand R; while invalid, shrink L; record R - L + 1",
        cppTemplate: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

int longestUniqueSubstring(const string& s) {
    vector<int> freq(256, 0);
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); ++right) {
        ++freq[(unsigned char)s[right]];
        while (freq[(unsigned char)s[right]] > 1) {
            --freq[(unsigned char)s[left++]];
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Shortest Subarray with Sum >= 7",
        input: "nums = [2, 3, 1, 2, 4, 3], target = 7",
        steps: [
          { step: 1, state: "L=0, R=3, [2,3,1,2], sum=8", decision: "8 >= 7 → best=4, shrink L=1 (sum=6)" },
          { step: 2, state: "L=1, R=4, [3,1,2,4], sum=10", decision: "10 >= 7 → shrink to L=2 (sum=7), best=3" },
          { step: 3, state: "L=3, R=5, [2,4,3], sum=9", decision: "9 >= 7 → shrink to L=4 (sum=7), best=2" },
        ],
        output: "2 (subarray [4, 3])",
      },
      {
        title: "Dry Run 2: Longest Substring Without Repeats",
        input: 's = "abca"',
        steps: [
          { step: 1, state: "L=0, R=2, window=\"abc\"", decision: "All unique → best = 3" },
          { step: 2, state: "R=3 ('a'), dup count=2", decision: "Shrink L from 0 to 1 ('a' removed) → window=\"bca\", best=3" },
        ],
        output: "3",
      },
    ],
    whenNotToUse: [
      {
        condition: "The array contains negative numbers and you are matching an exact sum.",
        alternativeName: "Prefix Sum & Difference Array",
        alternativeHref: "/patterns/arrays/prefix-sum-difference-array",
        reason: "Negative numbers break monotonicity: shrinking the window can increase the sum.",
      },
    ],
    commonMistakes: [
      {
        title: "Updating best before restoring window validity",
        explanation: "For longest-valid-window problems, always shrink left inside the while loop BEFORE updating best = max(best, right - left + 1).",
        wrongCpp: `best = max(best, right - left + 1); // BUG: window may still be invalid
while (invalid()) ++left;`,
        fixedCpp: `while (invalid()) ++left;
best = max(best, right - left + 1);`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Fixed Window", time: "O(N)", space: "O(1)", note: "Exact length K" },
      { variant: "Variable Window", time: "O(N)", space: "O(Σ) or O(K)", note: "Each index enters & leaves once" },
    ],
    edgeCases: [
      { label: "K > n", handling: "Return 0 or handle gracefully before accessing window." },
      { label: "Empty string / array", handling: "Loop does not run; return 0." },
      { label: "No valid window", handling: "Initialize minLen to INT_MAX and return 0 if unchanged." },
    ],
    nextInPath: { label: "Prefix Sum", href: "/patterns/arrays/prefix-sum-difference-array" },
    isComplete: true,
  },

  "prefix-sum-difference-array": {
    slug: "prefix-sum-difference-array",
    title: "Prefix Sum & Difference Array",
    oneSentenceDefinition:
      "Precompute running totals so any subarray sum is a single subtraction, even when negative numbers break sliding windows.",
    reachForItClues: [
      "Multiple static range sum queries on an unchanging array.",
      "Count contiguous subarrays with exact sum K when negative numbers are allowed.",
      "Many offline range-add updates [L, R] += val followed by a final read.",
    ],
    keywords: ["range sum", "subarray sum equals k", "difference array", "negative numbers", "O(1) query"],
    everydayAnalogy:
      "Mile markers along a highway: to know the distance between mile 30 and mile 85, you subtract 85 - 30 instead of re-measuring every meter.",
    intuitionParagraphs: [
      "If prefix[i] stores the sum of nums[0..i-1], then the sum of [L..R] is simply prefix[R + 1] - prefix[L].",
      "For Subarray Sum Equals K, we want prefix[r] - prefix[l] == k, which rearranges to prefix[l] == prefix[r] - k. Storing prefix frequencies in a hash map turns an O(N²) search into O(N).",
      "The inverse idea is a Difference Array: to add +v to every index in [L..R], do diff[L] += v and diff[R + 1] -= v, then take one prefix sum at the end.",
    ],
    variations: [
      {
        id: "ps-hash-count",
        name: "Prefix Sum + Hash Map",
        whenToUse: "Count subarrays with sum == K (works with negative numbers and zeroes).",
        invariant: "freq[x] holds how many prefixes so far had cumulative sum x.",
        timeComplexity: "O(N)",
        spaceComplexity: "O(N)",
        diagramNote: "currSum - k in map? → add freq[currSum - k]",
        cppTemplate: `#include <unordered_map>
#include <vector>
using namespace std;

int subarraySumEqualsK(const vector<int>& nums, int k) {
    unordered_map<long long, int> freq;
    freq[0] = 1;
    long long prefix = 0;
    int count = 0;
    for (int x : nums) {
        prefix += x;
        auto it = freq.find(prefix - k);
        if (it != freq.end()) count += it->second;
        ++freq[prefix];
    }
    return count;
}`,
      },
      {
        id: "ps-diff-array",
        name: "Difference Array (Range Updates)",
        whenToUse: "Apply many [L, R] += val updates before reading the final array.",
        invariant: "Running sum of diff[0..i] equals final value at index i.",
        timeComplexity: "O(N + Q)",
        spaceComplexity: "O(N)",
        diagramNote: "diff[L] += v, diff[R+1] -= v → prefix sweep",
        cppTemplate: `#include <vector>
using namespace std;

vector<long long> applyRangeAdds(int n, const vector<vector<int>>& updates) {
    vector<long long> diff(n + 1, 0);
    for (const auto& u : updates) {
        int l = u[0], r = u[1], val = u[2];
        diff[l] += val;
        if (r + 1 < n) diff[r + 1] -= val;
    }
    vector<long long> res(n, 0);
    long long run = 0;
    for (int i = 0; i < n; ++i) {
        run += diff[i];
        res[i] = run;
    }
    return res;
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Subarray Sum Equals K",
        input: "nums = [1, -1, 2, 1], k = 2",
        steps: [
          { step: 1, state: "prefix=1, freq={0:1, 1:1}", decision: "need 1-2=-1 (0 hits)" },
          { step: 2, state: "prefix=0, freq={0:2, 1:1}", decision: "need 0-2=-2 (0 hits)" },
          { step: 3, state: "prefix=2, freq={0:2, 1:1, 2:1}", decision: "need 2-2=0 → +2 hits ([1,-1,2], [2])" },
          { step: 4, state: "prefix=3, freq={0:2, 1:1, 2:1, 3:1}", decision: "need 3-2=1 → +1 hit ([-1,2,1])" },
        ],
        output: "3 subarrays",
      },
      {
        title: "Dry Run 2: Difference Array",
        input: "n = 4, updates = [[1, 2, 5], [0, 1, 2]]",
        steps: [
          { step: 1, state: "after [1,2,5]: diff = [0, 5, 0, -5, 0]", decision: "mark start=1, end+1=3" },
          { step: 2, state: "after [0,1,2]: diff = [2, 5, -2, -5, 0]", decision: "mark start=0, end+1=2" },
          { step: 3, state: "prefix sweep", decision: "res = [2, 7, 5, 0]" },
        ],
        output: "[2, 7, 5, 0]",
      },
    ],
    whenNotToUse: [
      {
        condition: "Point updates are interleaved with range sum queries.",
        alternativeName: "Segment Trees & Fenwick Trees",
        alternativeHref: "/topics/segment-trees-and-fenwick-trees",
        reason: "Prefix sums take O(N) to rebuild on every update; a Fenwick or Segment Tree does both in O(log N).",
      },
    ],
    commonMistakes: [
      {
        title: "Forgetting freq[0] = 1 before the loop",
        explanation: "Without freq[0] = 1, any subarray starting at index 0 with sum == k is missed.",
        wrongCpp: `unordered_map<long long, int> freq; // BUG: misses prefix == k`,
        fixedCpp: `unordered_map<long long, int> freq;
freq[0] = 1; // empty prefix has sum 0`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Static Range Sum", time: "O(N) build, O(1) query", space: "O(N)", note: "Use long long" },
      { variant: "Prefix + Hash Map", time: "O(N)", space: "O(N)", note: "Handles negatives" },
      { variant: "Difference Array", time: "O(N + Q)", space: "O(N)", note: "Offline range adds" },
    ],
    edgeCases: [
      { label: "Subarray from index 0", handling: "Initialize freq[0] = 1." },
      { label: "Overflow", handling: "Use long long for prefix sums when n <= 10^5 and values reach 10^9." },
      { label: "Zeroes / negatives", handling: "Update freq[prefix] AFTER checking freq[prefix - k] so empty subarrays are not counted when k=0." },
    ],
    nextInPath: { label: "Binary Search on Answer", href: "/patterns/searching-and-binary-search/binary-search-on-answer" },
    isComplete: true,
  },

  "binary-search-on-answer": {
    slug: "binary-search-on-answer",
    title: "Binary Search on Answer",
    oneSentenceDefinition:
      "When checking if a candidate answer X works is easy and monotonic, bisect the range of possible answers in O(log(Range)) steps.",
    reachForItClues: [
      "The prompt asks to 'minimize the maximum' or 'maximize the minimum' capacity, speed, or distance.",
      "You can write a greedy O(N) check feasible(X) that is false below a threshold and true above it (or vice versa).",
      "The input array itself is not sorted, but the answer space [low, high] is monotonic.",
    ],
    keywords: ["minimize maximum", "maximize minimum", "capacity", "K days", "eating speed", "monotonic predicate"],
    everydayAnalogy:
      "Guessing the minimum truck size needed to ship boxes in 5 days: if a 20-ton truck works, a 25-ton truck also works. If a 10-ton truck fails, anything smaller also fails.",
    intuitionParagraphs: [
      "Instead of searching an index in an array, you search the answer value itself over [low, high].",
      "Because feasibility flips once from false to true (or true to false), testing mid cuts half the remaining answer space every step.",
      "A 60-step binary search covers integers up to 10^18, turning hard optimization problems into simple greedy checks.",
    ],
    variations: [
      {
        id: "bs-min-feasible",
        name: "Minimize Feasibility Threshold",
        whenToUse: "Find smallest X such that feasible(X) is true (e.g., Koko Eating Bananas, Ship Within D Days).",
        invariant: "Answer always lies in [low, high]; high is always feasible.",
        timeComplexity: "O(N log(Range))",
        spaceComplexity: "O(1)",
        diagramNote: "F F F [T] T T → shrink high = mid when feasible",
        cppTemplate: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

int shipWithinDays(const vector<int>& weights, int days) {
    long long low = *max_element(weights.begin(), weights.end());
    long long high = accumulate(weights.begin(), weights.end(), 0LL);

    auto canShip = [&](long long cap) {
        int needed = 1;
        long long load = 0;
        for (int w : weights) {
            if (load + w > cap) {
                ++needed;
                load = 0;
            }
            load += w;
        }
        return needed <= days;
    };

    while (low < high) {
        long long mid = low + (high - low) / 2;
        if (canShip(mid)) high = mid;
        else low = mid + 1;
    }
    return (int)low;
}`,
      },
      {
        id: "bs-max-feasible",
        name: "Maximize Feasibility Threshold",
        whenToUse: "Find largest X such that feasible(X) is true (e.g., Aggressive Cows, Magnetic Force).",
        invariant: "low is always feasible; use upper mid = low + (high - low + 1) / 2 to avoid infinite loop.",
        timeComplexity: "O(N log(Range))",
        spaceComplexity: "O(1)",
        diagramNote: "T T [T] F F F → use upper mid when setting low = mid",
        cppTemplate: `#include <algorithm>
#include <vector>
using namespace std;

int maxMinDistance(vector<int>& pos, int k) {
    sort(pos.begin(), pos.end());
    int low = 1, high = pos.back() - pos.front();

    auto canPlace = [&](int dist) {
        int placed = 1, last = pos[0];
        for (int i = 1; i < (int)pos.size(); ++i) {
            if (pos[i] - last >= dist) {
                ++placed;
                last = pos[i];
            }
        }
        return placed >= k;
    };

    while (low < high) {
        int mid = low + (high - low + 1) / 2;
        if (canPlace(mid)) low = mid;
        else high = mid - 1;
    }
    return low;
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Koko Eating Bananas (Minimize Speed)",
        input: "piles = [3, 6, 7, 11], h = 8",
        steps: [
          { step: 1, state: "low=1, high=11, mid=6", decision: "hours = 1+1+2+2 = 6 <= 8 → feasible, high=6" },
          { step: 2, state: "low=1, high=6, mid=3", decision: "hours = 1+2+3+4 = 10 > 8 → too slow, low=4" },
          { step: 3, state: "low=4, high=6, mid=5", decision: "hours = 1+2+2+3 = 8 <= 8 → feasible, high=5" },
          { step: 4, state: "low=4, high=5, mid=4", decision: "hours = 1+2+2+3 = 8 <= 8 → feasible, high=4" },
        ],
        output: "4",
      },
      {
        title: "Dry Run 2: Aggressive Cows (Maximize Min Distance)",
        input: "pos = [1, 2, 4, 8, 9], k = 3",
        steps: [
          { step: 1, state: "low=1, high=8, mid=5", decision: "place at 1, 8 (only 2 < 3) → high=4" },
          { step: 2, state: "low=1, high=4, mid=3", decision: "place at 1, 4, 8 (3 >= 3) → low=3" },
          { step: 3, state: "low=3, high=4, mid=4", decision: "place at 1, 8 (only 2 < 3) → high=3" },
        ],
        output: "3",
      },
    ],
    whenNotToUse: [
      {
        condition: "Feasibility is not monotonic (e.g. X=5 works, X=6 fails, X=7 works).",
        alternativeName: "1D Dynamic Programming",
        alternativeHref: "/patterns/dynamic-programming/1d-dynamic-programming",
        reason: "Binary search requires a single true/false transition; non-monotonic choices need DP or search.",
      },
    ],
    commonMistakes: [
      {
        title: "Infinite loop when setting low = mid without +1",
        explanation: "When low = 3, high = 4, regular mid = 3. Setting low = mid loops forever.",
        wrongCpp: `while (low < high) {
    int mid = low + (high - low) / 2;
    if (feasible(mid)) low = mid; // BUG: loops when high == low + 1
    else high = mid - 1;
}`,
        fixedCpp: `while (low < high) {
    int mid = low + (high - low + 1) / 2; // upper mid
    if (feasible(mid)) low = mid;
    else high = mid - 1;
}`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Minimize Threshold", time: "O(N log(Range))", space: "O(1)", note: "Use lower mid" },
      { variant: "Maximize Threshold", time: "O(N log(Range))", space: "O(1)", note: "Use upper mid (+1)" },
    ],
    edgeCases: [
      { label: "Tight bounds", handling: "Set low = max(weights) when splitting items that cannot be broken." },
      { label: "Overflow", handling: "Use long long for sum(weights) and mid." },
      { label: "Single element", handling: "Check loop termination when low == high." },
    ],
    nextInPath: { label: "Monotonic Stack", href: "/patterns/stacks/monotonic-stack" },
    isComplete: true,
  },

  "monotonic-stack": {
    slug: "monotonic-stack",
    title: "Monotonic Stack",
    oneSentenceDefinition:
      "Keep a stack of indices in strictly increasing or decreasing order so each element pops everything it dominates in O(N) total time.",
    reachForItClues: [
      "You need the next greater, next smaller, previous greater, or previous smaller element for every index.",
      "You are computing largest rectangle in a histogram or trapped rainwater by horizontal layers.",
      "Sum of subarray minimums or maximums across all subarrays.",
    ],
    keywords: ["next greater", "next smaller", "histogram", "daily temperatures", "span"],
    everydayAnalogy:
      "People standing in a line looking right: if a taller person arrives, anyone shorter in front of them is permanently blocked from being the next taller view for anyone further left.",
    intuitionParagraphs: [
      "A brute-force scan looks right from every index in O(N²). Instead, keep unresolved indices waiting on a stack.",
      "When a new element arrives that is larger (for next greater) than the stack top, the new element is the exact answer for the popped index.",
      "Because each index is pushed once and popped at most once, the entire pass runs in O(N) amortized time.",
    ],
    variations: [
      {
        id: "ms-next-greater",
        name: "Next Greater Element (Decreasing Stack)",
        whenToUse: "Daily Temperatures, Next Greater Element I/II.",
        invariant: "Stack indices hold values in strictly decreasing order from bottom to top.",
        timeComplexity: "O(N)",
        spaceComplexity: "O(N)",
        diagramNote: "while nums[i] > nums[st.top()]: ans[st.top()] = i; st.pop()",
        cppTemplate: `#include <stack>
#include <vector>
using namespace std;

vector<int> dailyTemperatures(const vector<int>& temps) {
    int n = (int)temps.size();
    vector<int> ans(n, 0);
    stack<int> st;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && temps[i] > temps[st.top()]) {
            int idx = st.top();
            st.pop();
            ans[idx] = i - idx;
        }
        st.push(i);
    }
    return ans;
}`,
      },
      {
        id: "ms-histogram",
        name: "Largest Rectangle (Increasing Stack)",
        whenToUse: "Largest Rectangle in Histogram, Maximal Rectangle in binary matrix.",
        invariant: "Stack holds increasing bar heights; popping resolves width [left_boundary + 1 .. i - 1].",
        timeComplexity: "O(N)",
        spaceComplexity: "O(N)",
        diagramNote: "Append sentinel 0 to flush all remaining bars cleanly",
        cppTemplate: `#include <algorithm>
#include <stack>
#include <vector>
using namespace std;

int largestRectangleArea(vector<int> heights) {
    heights.push_back(0);
    stack<int> st;
    int best = 0;
    for (int i = 0; i < (int)heights.size(); ++i) {
        while (!st.empty() && heights[i] < heights[st.top()]) {
            int h = heights[st.top()];
            st.pop();
            int left = st.empty() ? -1 : st.top();
            best = max(best, h * (i - left - 1));
        }
        st.push(i);
    }
    return best;
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Daily Temperatures",
        input: "temps = [73, 74, 75, 71, 69, 72]",
        steps: [
          { step: 1, state: "i=0 (73), st=[]", decision: "push 0 → st=[0]" },
          { step: 2, state: "i=1 (74), st=[0]", decision: "74 > 73 → pop 0, ans[0]=1; push 1" },
          { step: 3, state: "i=2 (75), st=[1]", decision: "75 > 74 → pop 1, ans[1]=1; push 2" },
          { step: 4, state: "i=3..4 (71, 69)", decision: "decreasing → push 3, 4 → st=[2,3,4]" },
          { step: 5, state: "i=5 (72)", decision: "72 > 69 (ans[4]=1), 72 > 71 (ans[3]=2) → st=[2,5]" },
        ],
        output: "[1, 1, 0, 2, 1, 0]",
      },
      {
        title: "Dry Run 2: Largest Rectangle",
        input: "heights = [2, 1, 5, 6, 2, 3]",
        steps: [
          { step: 1, state: "i=1 (h=1), st=[0(2)]", decision: "1 < 2 → pop 2, width=1, area=2" },
          { step: 2, state: "i=4 (h=2), st=[1(1),2(5),3(6)]", decision: "pop 6 (area=6), pop 5 (width=2, area=10)" },
        ],
        output: "10",
      },
    ],
    whenNotToUse: [
      {
        condition: "You only need the maximum inside a fixed-size sliding window.",
        alternativeName: "Sliding Window",
        alternativeHref: "/patterns/arrays/sliding-window",
        reason: "A monotonic deque (not stack) is needed to evict elements from the front as the window slides.",
      },
    ],
    commonMistakes: [
      {
        title: "Storing values instead of indices on the stack",
        explanation: "When you need distances or widths (i - idx), storing only values loses the index.",
        wrongCpp: `stack<int> st;
st.push(temps[i]); // BUG: cannot compute i - idx`,
        fixedCpp: `stack<int> st;
st.push(i); // store index, look up temps[st.top()]`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Next Greater / Smaller", time: "O(N)", space: "O(N)", note: "Single pass" },
      { variant: "Histogram / Boundaries", time: "O(N)", space: "O(N)", note: "Sentinel 0 flushes stack" },
    ],
    edgeCases: [
      { label: "Duplicates", handling: "Use strict < on one side and <= on the other when counting subarray mins/maxes." },
      { label: "Remaining stack", handling: "Unpopped indices have no greater/smaller element to the right (default 0 or -1)." },
      { label: "Empty input", handling: "Return empty vector or 0." },
    ],
    nextInPath: { label: "Breadth-First Search", href: "/patterns/graphs/breadth-first-search" },
    isComplete: true,
  },

  "breadth-first-search": {
    slug: "breadth-first-search",
    title: "Breadth-First Search (BFS)",
    oneSentenceDefinition:
      "Explore a graph or grid layer by layer using a FIFO queue so the first time you reach any node is guaranteed to be the shortest hop count.",
    reachForItClues: [
      "Shortest path in an unweighted graph or grid (4-direction or 8-direction moves).",
      "Multi-source spreading (rotting oranges, walls and gates, nearest 0).",
      "Minimum number of transformations (word ladder, lock combinations).",
    ],
    keywords: ["shortest path", "unweighted", "level order", "multi-source", "minimum steps", "grid"],
    everydayAnalogy:
      "Ripples spreading outward from pebbles dropped into a calm pond at the same moment—every ring reaches distance d before any ripple reaches distance d + 1.",
    intuitionParagraphs: [
      "Because a FIFO queue processes nodes in the exact order they were discovered, every node at distance d is popped before any node at distance d + 1.",
      "For multi-source problems, push all starting nodes into the queue at distance 0 before the loop begins.",
      "Always mark a node visited when you push it into the queue, not when you pop it—otherwise the same node gets enqueued multiple times.",
    ],
    variations: [
      {
        id: "bfs-grid",
        name: "Grid / Multi-Source BFS",
        whenToUse: "Shortest steps in a 2D grid or simultaneous spread from multiple sources.",
        invariant: "Queue holds frontier at distance d and d+1; visited cells are never re-queued.",
        timeComplexity: "O(R · C)",
        spaceComplexity: "O(R · C)",
        diagramNote: "Push all sources (dist=0) → expand 4 neighbors per level",
        cppTemplate: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

int shortestGridDistance(vector<vector<int>>& grid, pair<int,int> start, pair<int,int> goal) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    vector<vector<int>> dist(rows, vector<int>(cols, -1));
    queue<pair<int,int>> q;
    dist[start.first][start.second] = 0;
    q.push(start);
    const int dr[4] = {1, -1, 0, 0};
    const int dc[4] = {0, 0, 1, -1};
    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();
        if (r == goal.first && c == goal.second) return dist[r][c];
        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 0 && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.push({nr, nc});
            }
        }
    }
    return -1;
}`,
      },
      {
        id: "bfs-level-size",
        name: "Level-Order Graph BFS",
        whenToUse: "Tree level-order traversal or finding all nodes at exact distance K.",
        invariant: "Inner loop runs sz = q.size() times, isolating one exact distance layer.",
        timeComplexity: "O(V + E)",
        spaceComplexity: "O(V)",
        diagramNote: "Snapshot sz = q.size() at start of each level",
        cppTemplate: `#include <queue>
#include <vector>
using namespace std;

vector<int> nodesAtDistanceK(int n, const vector<vector<int>>& adj, int src, int k) {
    vector<bool> vis(n, false);
    queue<int> q;
    vis[src] = true;
    q.push(src);
    for (int level = 0; level < k && !q.empty(); ++level) {
        int sz = (int)q.size();
        while (sz--) {
            int u = q.front();
            q.pop();
            for (int v : adj[u]) {
                if (!vis[v]) {
                    vis[v] = true;
                    q.push(v);
                }
            }
        }
    }
    vector<int> result;
    while (!q.empty()) { result.push_back(q.front()); q.pop(); }
    return result;
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Unweighted Graph BFS",
        input: "edges = (0-1, 0-2, 1-3, 2-3, 3-4), src = 0, goal = 4",
        steps: [
          { step: 1, state: "q=[0], dist[0]=0", decision: "pop 0 → push 1 (d=1), 2 (d=1)" },
          { step: 2, state: "q=[1, 2]", decision: "pop 1 → push 3 (d=2); pop 2 → 3 already visited" },
          { step: 3, state: "q=[3]", decision: "pop 3 → push 4 (d=3) → goal reached" },
        ],
        output: "3",
      },
      {
        title: "Dry Run 2: Multi-Source Spread",
        input: "sources = [0, 4], path 0-1-2-3-4",
        steps: [
          { step: 1, state: "q=[0, 4], dist[0]=0, dist[4]=0", decision: "pop 0 → 1 (d=1); pop 4 → 3 (d=1)" },
          { step: 2, state: "q=[1, 3]", decision: "pop 1 → 2 (d=2); pop 3 → 2 already visited" },
        ],
        output: "max distance = 2",
      },
    ],
    whenNotToUse: [
      {
        condition: "Edges have different positive weights.",
        alternativeName: "Weighted Shortest Paths",
        alternativeHref: "/topics/graphs",
        reason: "BFS counts hops, not total weight; use Dijkstra with a min-heap instead.",
      },
    ],
    commonMistakes: [
      {
        title: "Marking visited on pop instead of on push",
        explanation: "If you mark visited only when popping, multiple neighbors will push the same node into the queue, causing TLE/MLE.",
        wrongCpp: `int u = q.front(); q.pop();
vis[u] = true; // BUG: u may already be queued multiple times`,
        fixedCpp: `if (!vis[v]) {
    vis[v] = true; // mark immediately when pushing
    q.push(v);
}`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Adjacency List BFS", time: "O(V + E)", space: "O(V)", note: "Optimal for unweighted shortest path" },
      { variant: "2D Grid BFS", time: "O(R · C)", space: "O(R · C)", note: "4 or 8 directions" },
    ],
    edgeCases: [
      { label: "Start == Goal", handling: "Return 0 immediately." },
      { label: "Disconnected graph", handling: "Return -1 when queue empties without reaching goal." },
      { label: "Empty grid", handling: "Guard rows == 0 or cols == 0." },
    ],
    nextInPath: { label: "Depth-First Search", href: "/patterns/graphs/depth-first-search" },
    isComplete: true,
  },

  "depth-first-search": {
    slug: "depth-first-search",
    title: "Depth-First Search (DFS)",
    oneSentenceDefinition:
      "Follow each path as deep as possible before backtracking, making it ideal for connected components, cycle detection, and subtree aggregation.",
    reachForItClues: [
      "Count connected components or islands in a graph or grid.",
      "Detect cycles in a directed or undirected graph.",
      "Compute tree heights, diameters, or bottom-up subtree properties.",
    ],
    keywords: ["connected components", "islands", "cycle detection", "subtree", "recursion", "backtrack"],
    everydayAnalogy:
      "Exploring a maze by keeping one hand on the wall: walk forward down a corridor until you hit a dead end, then step back to the last junction and try the next turn.",
    intuitionParagraphs: [
      "DFS uses the call stack (or an explicit stack) to explore one branch completely before returning.",
      "In trees, DFS naturally computes bottom-up values: children return their heights or sums, and the parent combines them.",
      "In graphs, a visited array (or 3-color state for directed cycle detection) prevents infinite loops around cycles.",
    ],
    variations: [
      {
        id: "dfs-components",
        name: "Component / Flood-Fill DFS",
        whenToUse: "Number of Islands, Connected Components, Flood Fill.",
        invariant: "Every reachable unvisited node from start is marked visited before dfs returns.",
        timeComplexity: "O(V + E)",
        spaceComplexity: "O(V)",
        diagramNote: "Mark vis[u] = true → recurse on unvisited neighbors",
        cppTemplate: `#include <vector>
using namespace std;

void dfsComponent(int u, const vector<vector<int>>& adj, vector<bool>& vis) {
    vis[u] = true;
    for (int v : adj[u]) {
        if (!vis[v]) dfsComponent(v, adj, vis);
    }
}

int countComponents(int n, const vector<vector<int>>& adj) {
    vector<bool> vis(n, false);
    int components = 0;
    for (int i = 0; i < n; ++i) {
        if (!vis[i]) {
            ++components;
            dfsComponent(i, adj, vis);
        }
    }
    return components;
}`,
      },
      {
        id: "dfs-directed-cycle",
        name: "3-State Directed Cycle Detection",
        whenToUse: "Course Schedule / detecting a cycle in a directed graph.",
        invariant: "state 0=unvisited, 1=visiting (on current recursion stack), 2=done.",
        timeComplexity: "O(V + E)",
        spaceComplexity: "O(V)",
        diagramNote: "Edge to state==1 node means back-edge (cycle found)",
        cppTemplate: `#include <vector>
using namespace std;

bool hasCycleDfs(int u, const vector<vector<int>>& adj, vector<int>& state) {
    state[u] = 1;
    for (int v : adj[u]) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && hasCycleDfs(v, adj, state)) return true;
    }
    state[u] = 2;
    return false;
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Count Components",
        input: "n = 4, edges = [(0,1), (2,3)]",
        steps: [
          { step: 1, state: "i=0 unvisited", decision: "components=1, dfs(0) marks 0, 1" },
          { step: 2, state: "i=1 visited", decision: "skip" },
          { step: 3, state: "i=2 unvisited", decision: "components=2, dfs(2) marks 2, 3" },
        ],
        output: "2",
      },
      {
        title: "Dry Run 2: Directed Cycle",
        input: "0 -> 1 -> 2 -> 0",
        steps: [
          { step: 1, state: "dfs(0): state[0]=1", decision: "visit 1 (state[1]=1), visit 2 (state[2]=1)" },
          { step: 2, state: "at 2, neighbor 0 has state==1", decision: "back-edge found → return true" },
        ],
        output: "true (cycle exists)",
      },
    ],
    whenNotToUse: [
      {
        condition: "You need the shortest path in an unweighted graph.",
        alternativeName: "Breadth-First Search (BFS)",
        alternativeHref: "/patterns/graphs/breadth-first-search",
        reason: "DFS can reach a goal via a long detour before finding the short path.",
      },
    ],
    commonMistakes: [
      {
        title: "Using a 2-state bool visited for directed cycle detection",
        explanation: "In a DAG (0 -> 1, 0 -> 2, 1 -> 2), reaching node 2 twice is NOT a cycle. You need 3 states to tell 'still on stack' from 'already finished'.",
        wrongCpp: `if (vis[v]) return true; // BUG: flags diamond DAGs as cycles`,
        fixedCpp: `if (state[v] == 1) return true; // only a cycle if v is on the active stack`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Graph / Tree DFS", time: "O(V + E)", space: "O(V)", note: "Recursion stack up to V" },
    ],
    edgeCases: [
      { label: "Deep graphs (N = 10^5)", handling: "Use an explicit iterative stack if recursion depth may overflow stack." },
      { label: "Disconnected components", handling: "Always loop i = 0..n-1 in outer driver." },
      { label: "Self-loops", handling: "u -> u hits state[u] == 1 immediately." },
    ],
    nextInPath: { label: "1D Dynamic Programming", href: "/patterns/dynamic-programming/1d-dynamic-programming" },
    isComplete: true,
  },

  "graph-dsu-union-find-mst": {
    slug: "graph-dsu-union-find-mst",
    title: "Union-Find (DSU)",
    oneSentenceDefinition:
      "Track dynamic connected components in near-O(1) per operation using path compression and union by rank/size.",
    reachForItClues: [
      "Edges are added dynamically and you must query whether two nodes are connected.",
      "Detecting redundant edges or cycles in an undirected graph.",
      "Minimum Spanning Tree (Kruskal's algorithm) sorting edges by weight.",
    ],
    keywords: ["union find", "disjoint set", "connected", "redundant connection", "kruskal", "mst"],
    everydayAnalogy:
      "Merging friend groups: each group elects one representative. To check if two people are in the same group, just compare their representatives.",
    intuitionParagraphs: [
      "Each element starts in its own set (parent[i] = i). Calling find(x) follows parent pointers to the root representative.",
      "Path compression flattens the tree during find(x) by pointing visited nodes directly to the root.",
      "Union by size attaches the smaller tree under the larger tree's root, keeping depth tiny—giving O(α(N)) amortized time per operation.",
    ],
    variations: [
      {
        id: "dsu-standard",
        name: "DSU with Path Compression & Size",
        whenToUse: "Dynamic connectivity, cycle detection in undirected graphs, Kruskal's MST.",
        invariant: "parent[root] == root; size[root] holds exact component size.",
        timeComplexity: "O(α(N)) per op",
        spaceComplexity: "O(N)",
        diagramNote: "find(x) compresses path; unite(a,b) merges smaller into larger",
        cppTemplate: `#include <numeric>
#include <utility>
#include <vector>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    int components;
    DSU(int n) : parent(n), sz(n, 1), components(n) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int x) {
        if (parent[x] == x) return x;
        return parent[x] = find(parent[x]);
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        --components;
        return true;
    }
};`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Redundant Edge Detection",
        input: "edges = [[0,1], [1,2], [0,2]]",
        steps: [
          { step: 1, state: "unite(0, 1)", decision: "roots 0 != 1 → merged, components=2" },
          { step: 2, state: "unite(1, 2)", decision: "roots 0 != 2 → merged, components=1" },
          { step: 3, state: "unite(0, 2)", decision: "find(0)==find(2)==0 → returns false (cycle!)" },
        ],
        output: "redundant edge [0, 2]",
      },
      {
        title: "Dry Run 2: Component Count",
        input: "n = 5, edges = [[0,1], [3,4]]",
        steps: [
          { step: 1, state: "init components=5", decision: "unite(0,1) → components=4" },
          { step: 2, state: "unite(3,4)", decision: "components=3" },
        ],
        output: "3 components",
      },
    ],
    whenNotToUse: [
      {
        condition: "Edges are deleted dynamically or you need shortest paths.",
        alternativeName: "Breadth-First Search (BFS)",
        alternativeHref: "/patterns/graphs/breadth-first-search",
        reason: "Standard DSU only supports merging sets, not splitting them, and discards path distances.",
      },
    ],
    commonMistakes: [
      {
        title: "Using parent[a] directly instead of find(a)",
        explanation: "parent[a] may be stale until find(a) compresses the path to the root.",
        wrongCpp: `if (parent[a] == parent[b]) return false; // BUG: stale parent`,
        fixedCpp: `if (find(a) == find(b)) return false;`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Find / Unite", time: "O(α(N)) ≈ O(1)", space: "O(N)", note: "Inverse Ackermann" },
      { variant: "Kruskal's MST", time: "O(E log E)", space: "O(V + E)", note: "Dominated by edge sort" },
    ],
    edgeCases: [
      { label: "1-indexed nodes", handling: "Allocate n + 1 size or subtract 1 from input vertices." },
      { label: "Self-loops", handling: "unite(u, u) returns false immediately." },
    ],
    isComplete: true,
  },

  "sorting-and-partitioning": {
    slug: "sorting-and-partitioning",
    title: "Intervals & Sorting",
    oneSentenceDefinition:
      "Sort intervals by start or end time so overlapping ranges become adjacent and can be merged or scheduled in one linear sweep.",
    reachForItClues: [
      "Input is a list of [start, end] intervals to merge, insert, or count overlaps.",
      "Schedule the maximum number of non-overlapping meetings or remove minimum overlaps.",
      "Custom comparator sorting turns scattered constraints into adjacent checks.",
    ],
    keywords: ["intervals", "merge intervals", "meeting rooms", "overlapping", "non-overlapping"],
    everydayAnalogy:
      "Sorting calendar appointments by start time on a desk planner: once sorted, you only ever compare the next meeting against the end of the current block.",
    intuitionParagraphs: [
      "Unsorted intervals can overlap with any other interval in O(N²). Sorting by start time guarantees that any interval overlapping the current merged block must appear next.",
      "For merging, extend the current end with max(currEnd, nextEnd) whenever nextStart <= currEnd.",
      "For greedy scheduling (max non-overlapping intervals), sort by end time instead so you always keep the interval that frees up the timeline earliest.",
    ],
    variations: [
      {
        id: "int-merge",
        name: "Merge Overlapping Intervals",
        whenToUse: "Merge Intervals, Insert Interval.",
        invariant: "merged.back() is disjoint from all earlier intervals in merged.",
        timeComplexity: "O(N log N)",
        spaceComplexity: "O(N)",
        diagramNote: "Sort by start → if next[0] <= back[1], extend back[1]",
        cppTemplate: `#include <algorithm>
#include <vector>
using namespace std;

vector<vector<int>> mergeIntervals(vector<vector<int>>& intervals) {
    if (intervals.empty()) return {};
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged = {intervals[0]};
    for (int i = 1; i < (int)intervals.size(); ++i) {
        if (intervals[i][0] <= merged.back()[1]) {
            merged.back()[1] = max(merged.back()[1], intervals[i][1]);
        } else {
            merged.push_back(intervals[i]);
        }
    }
    return merged;
}`,
      },
      {
        id: "int-greedy-end",
        name: "Non-Overlapping Scheduling (Sort by End)",
        whenToUse: "Non-overlapping Intervals, Minimum Arrows to Burst Balloons.",
        invariant: "Keeping the interval with the smallest end time leaves maximum room for future intervals.",
        timeComplexity: "O(N log N)",
        spaceComplexity: "O(1) extra",
        diagramNote: "Sort by end → keep if start >= prevEnd",
        cppTemplate: `#include <algorithm>
#include <vector>
using namespace std;

int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    if (intervals.empty()) return 0;
    sort(intervals.begin(), intervals.end(), [](const auto& a, const auto& b) {
        return a[1] < b[1];
    });
    int kept = 1, prevEnd = intervals[0][1];
    for (int i = 1; i < (int)intervals.size(); ++i) {
        if (intervals[i][0] >= prevEnd) {
            ++kept;
            prevEnd = intervals[i][1];
        }
    }
    return (int)intervals.size() - kept;
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Merge Intervals",
        input: "[[1,3], [8,10], [2,6]]",
        steps: [
          { step: 1, state: "sorted: [[1,3], [2,6], [8,10]]", decision: "merged = [[1,3]]" },
          { step: 2, state: "next = [2,6]", decision: "2 <= 3 → extend end to max(3,6)=6 → [[1,6]]" },
          { step: 3, state: "next = [8,10]", decision: "8 > 6 → push [8,10]" },
        ],
        output: "[[1,6], [8,10]]",
      },
      {
        title: "Dry Run 2: Erase Overlap",
        input: "[[1,2], [1,3], [2,3]]",
        steps: [
          { step: 1, state: "sorted by end: [[1,2], [1,3], [2,3]]", decision: "keep [1,2], prevEnd=2" },
          { step: 2, state: "[1,3]: 1 < 2", decision: "overlaps → drop" },
          { step: 3, state: "[2,3]: 2 >= 2", decision: "keep [2,3], kept=2" },
        ],
        output: "1 removed",
      },
    ],
    whenNotToUse: [
      {
        condition: "Intervals arrive one by one online and you cannot re-sort each time.",
        alternativeName: "Segment Trees & Fenwick Trees",
        alternativeHref: "/topics/segment-trees-and-fenwick-trees",
        reason: "Use a balanced BST (std::set) or segment tree for online interval queries.",
      },
    ],
    commonMistakes: [
      {
        title: "Sorting by start time for non-overlapping interval removal",
        explanation: "A long interval starting at 0 like [0, 100] would be kept first if sorted by start, blocking everything else.",
        wrongCpp: `sort(intervals.begin(), intervals.end()); // BUG for greedy scheduling`,
        fixedCpp: `sort(intervals.begin(), intervals.end(), [](const auto& a, const auto& b) {
    return a[1] < b[1]; // sort by earliest end time
});`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Merge / Schedule", time: "O(N log N)", space: "O(N) or O(1)", note: "Sort dominates" },
    ],
    edgeCases: [
      { label: "Touching endpoints [1,2] and [2,3]", handling: "Check <= for merging vs >= for non-overlapping depending on problem rules." },
      { label: "Single interval", handling: "Return intervals as-is or 0 removals." },
    ],
    isComplete: true,
  },

  "1d-dynamic-programming": {
    slug: "1d-dynamic-programming",
    title: "1D Dynamic Programming",
    oneSentenceDefinition:
      "Break a sequential decision problem into overlapping subproblems where dp[i] depends only on a small window of earlier states.",
    reachForItClues: [
      "Count ways, minimum cost, or maximum score over a linear sequence of steps.",
      "Choices at index i depend on previous indices (e.g. take vs skip in House Robber).",
      "Greedy fails because a locally good choice blocks a better global combination.",
    ],
    keywords: ["dp[i]", "climb stairs", "house robber", "coin change", "min cost", "count ways"],
    everydayAnalogy:
      "Climbing stairs where you note down the cheapest cost to reach each step on sticky notes: to find the cost of step 10, you only look at the sticky notes on steps 8 and 9.",
    intuitionParagraphs: [
      "First define what dp[i] means in plain English (for example: 'maximum loot using houses 0..i').",
      "Then write the transition: at index i, either skip i (dp[i-1]) or take i (nums[i] + dp[i-2]).",
      "Because dp[i] only reads dp[i-1] and dp[i-2], you can often compress the whole O(N) array down to two variables in O(1) space.",
    ],
    variations: [
      {
        id: "dp-take-skip",
        name: "Take vs Skip (O(1) Space)",
        whenToUse: "House Robber, Climbing Stairs, Min Cost Climbing Stairs.",
        invariant: "prev1 = dp[i-1], prev2 = dp[i-2] before processing i.",
        timeComplexity: "O(N)",
        spaceComplexity: "O(1)",
        diagramNote: "curr = max(prev1, prev2 + nums[i])",
        cppTemplate: `#include <algorithm>
#include <vector>
using namespace std;

int houseRobber(const vector<int>& nums) {
    int prev2 = 0, prev1 = 0;
    for (int x : nums) {
        int curr = max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}`,
      },
      {
        id: "dp-unbounded-min",
        name: "Unbounded Min-Cost Transition (Coin Change)",
        whenToUse: "Minimum coins to form amount, or Perfect Squares.",
        invariant: "dp[a] holds minimum items needed to form exact sum a (INF if unreachable).",
        timeComplexity: "O(Amount · C)",
        spaceComplexity: "O(Amount)",
        diagramNote: "dp[a] = min(dp[a], 1 + dp[a - coin])",
        cppTemplate: `#include <algorithm>
#include <vector>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    const int INF = amount + 1;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int a = 1; a <= amount; ++a) {
        for (int c : coins) {
            if (a >= c) dp[a] = min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: House Robber",
        input: "nums = [2, 7, 9, 3, 1]",
        steps: [
          { step: 1, state: "x=2: prev2=0, prev1=0", decision: "curr = max(0, 2) = 2" },
          { step: 2, state: "x=7: prev2=0, prev1=2", decision: "curr = max(2, 7) = 7" },
          { step: 3, state: "x=9: prev2=2, prev1=7", decision: "curr = max(7, 2+9) = 11" },
          { step: 4, state: "x=3: prev2=7, prev1=11", decision: "curr = max(11, 7+3) = 11" },
          { step: 5, state: "x=1: prev2=11, prev1=11", decision: "curr = max(11, 11+1) = 12" },
        ],
        output: "12",
      },
      {
        title: "Dry Run 2: Coin Change",
        input: "coins = [1, 3, 4], amount = 6",
        steps: [
          { step: 1, state: "dp[0]=0, dp[1]=1, dp[2]=2", decision: "only coin 1 fits" },
          { step: 2, state: "a=3", decision: "min(1+dp[2], 1+dp[0]) = 1" },
          { step: 3, state: "a=6", decision: "min(1+dp[5], 1+dp[3], 1+dp[2]) = 2 (3+3)" },
        ],
        output: "2",
      },
    ],
    whenNotToUse: [
      {
        condition: "A greedy choice is provably optimal without backtracking.",
        alternativeName: "Greedy Algorithms",
        alternativeHref: "/topics/greedy-algorithms",
        reason: "Greedy avoids the DP table and runs in O(N) or O(N log N) with O(1) space.",
      },
    ],
    commonMistakes: [
      {
        title: "Using INT_MAX as INF and adding 1",
        explanation: "INT_MAX + 1 overflows into INT_MIN (negative!), making min() pick the overflowed value.",
        wrongCpp: `vector<int> dp(amount + 1, INT_MAX);
dp[a] = min(dp[a], 1 + dp[a - c]); // BUG: INT_MAX + 1 overflows`,
        fixedCpp: `const int INF = amount + 1; // safe upper bound without overflow
vector<int> dp(amount + 1, INF);`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Take / Skip", time: "O(N)", space: "O(1)", note: "Rolling variables" },
      { variant: "Target / Coin DP", time: "O(Amount · C)", space: "O(Amount)", note: "Watch loop order for combos vs perms" },
    ],
    edgeCases: [
      { label: "Amount = 0", handling: "Base case dp[0] = 0 returns 0." },
      { label: "Empty array", handling: "Loop returns 0." },
      { label: "Unreachable state", handling: "Return -1 when dp[amount] == INF." },
    ],
    isComplete: true,
  },

  "backtracking": {
    slug: "backtracking",
    title: "Backtracking",
    oneSentenceDefinition:
      "Build candidate solutions step by step, undo the last choice on return, and prune invalid branches early.",
    reachForItClues: [
      "Return ALL valid subsets, permutations, combinations, or board placements.",
      "N is small (typically N <= 15..20) and you must explore combinations.",
      "Constraints let you reject partial states early (e.g. N-Queens, Sudoku).",
    ],
    keywords: ["all subsets", "permutations", "combinations", "n-queens", "generate", "choose undo"],
    everydayAnalogy:
      "Filling out a Sudoku with a pencil: write a digit, try solving the rest, and if you hit a contradiction, erase that digit and try the next one.",
    intuitionParagraphs: [
      "Every backtracking function follows a 3-step rhythm: choose an option, recurse deeper, and undo the choice.",
      "Pruning checks constraints before recursing so dead-end subtrees are skipped immediately.",
      "When duplicates exist in the input, sort first and skip identical choices at the same recursion depth.",
    ],
    variations: [
      {
        id: "bt-subsets",
        name: "Subsets & Combinations (Index-Driven)",
        whenToUse: "Subsets, Combination Sum, Subsets II (with duplicate skip).",
        invariant: "path holds a valid prefix chosen from indices < idx.",
        timeComplexity: "O(N · 2^N)",
        spaceComplexity: "O(N) stack",
        diagramNote: "For i = idx..n-1: push → dfs(i+1) → pop",
        cppTemplate: `#include <vector>
using namespace std;

void dfsSubsets(int idx, const vector<int>& nums, vector<int>& path, vector<vector<int>>& out) {
    out.push_back(path);
    for (int i = idx; i < (int)nums.size(); ++i) {
        path.push_back(nums[i]);
        dfsSubsets(i + 1, nums, path, out);
        path.pop_back();
    }
}`,
      },
      {
        id: "bt-permutations",
        name: "Permutations (Used Array)",
        whenToUse: "Permutations, Permutations II.",
        invariant: "used[i] is true iff nums[i] is currently in path.",
        timeComplexity: "O(N · N!)",
        spaceComplexity: "O(N)",
        diagramNote: "Try every unused i: mark used[i]=true → dfs → unmark",
        cppTemplate: `#include <vector>
using namespace std;

void dfsPermute(const vector<int>& nums, vector<bool>& used, vector<int>& path, vector<vector<int>>& out) {
    if (path.size() == nums.size()) {
        out.push_back(path);
        return;
    }
    for (int i = 0; i < (int)nums.size(); ++i) {
        if (used[i]) continue;
        used[i] = true;
        path.push_back(nums[i]);
        dfsPermute(nums, used, path, out);
        path.pop_back();
        used[i] = false;
    }
}`,
      },
    ],
    dryRuns: [
      {
        title: "Dry Run 1: Subsets of [1, 2]",
        input: "nums = [1, 2]",
        steps: [
          { step: 1, state: "idx=0, path=[]", decision: "record [], try i=0 (push 1)" },
          { step: 2, state: "idx=1, path=[1]", decision: "record [1], try i=1 (push 2)" },
          { step: 3, state: "idx=2, path=[1,2]", decision: "record [1,2], pop 2, pop 1" },
          { step: 4, state: "idx=0, i=1 (push 2)", decision: "record [2], pop 2" },
        ],
        output: "[[], [1], [1,2], [2]]",
      },
      {
        title: "Dry Run 2: Permutations of [1, 2]",
        input: "nums = [1, 2]",
        steps: [
          { step: 1, state: "pick 1 → pick 2", decision: "len==2 → record [1, 2], backtrack" },
          { step: 2, state: "pick 2 → pick 1", decision: "len==2 → record [2, 1], backtrack" },
        ],
        output: "[[1,2], [2,1]]",
      },
    ],
    whenNotToUse: [
      {
        condition: "You only need the COUNT of ways or the optimal score, not all actual configurations.",
        alternativeName: "1D Dynamic Programming",
        alternativeHref: "/patterns/dynamic-programming/1d-dynamic-programming",
        reason: "DP counts ways in polynomial time instead of exponential O(2^N) / O(N!).",
      },
    ],
    commonMistakes: [
      {
        title: "Forgetting to undo state on backtrack",
        explanation: "Leaving path or used[] modified corrupts every sibling branch.",
        wrongCpp: `path.push_back(nums[i]);
dfsSubsets(i + 1, nums, path, out);
// BUG: forgot path.pop_back()`,
        fixedCpp: `path.push_back(nums[i]);
dfsSubsets(i + 1, nums, path, out);
path.pop_back();`,
      },
    ],
    complexityCheatSheet: [
      { variant: "Subsets", time: "O(N · 2^N)", space: "O(N)", note: "2^N subsets, copy costs O(N)" },
      { variant: "Permutations", time: "O(N · N!)", space: "O(N)", note: "N! permutations" },
    ],
    edgeCases: [
      { label: "Duplicates in input", handling: "Sort nums and add: if (i > idx && nums[i] == nums[i - 1]) continue;" },
      { label: "Empty input", handling: "Subsets returns [[]]; permutations returns [[]]." },
    ],
    isComplete: true,
  },
};

