import type { ExtendedPatternGuide } from "./queuePatternGuides";

export const STRING_PATTERN_GUIDES: Record<string, ExtendedPatternGuide> = {
  "string-fundamentals-frequency-anagrams": {
    mentalModel:
      "Think of a string as a mutable character array in C++ (`std::string`) and a frequency table as a compact fingerprint: two anagrams have the exact same character fingerprint regardless of letter order.",
    whenNotToUse: [
      "When character order and contiguous substring positions matter — use Sliding Window or KMP.",
      "When input contains arbitrary Unicode/UTF-8 codepoints — `c - 'a'` (size 26) is invalid; use `unordered_map<char32_t, int>`.",
    ],
    variations: [
      { name: "26-Slot Lowercase Array", summary: "`vector<int> freq(26, 0)` with `freq[c - 'a']++` for lowercase `'a'..'z'` only." },
      { name: "256-Slot Byte / Hash Map", summary: "Handles mixed case, digits, symbols (`isomorphic` bijections in LC 205)." },
      { name: "Canonical Anagram Key", summary: "Sort word (`sort(w.begin(), w.end())`) or encode 26 counts as a bucket key (LC 49)." },
      { name: "In-Place Run-Length Compression", summary: "Read/write two pointers emitting char + digit count (LC 443)." },
    ],
    requiredStl: [
      "`std::string` — `.size()`, `.substr()`, `.push_back()`, `+=`, `getline(cin, s)`",
      "`std::vector<int>(26, 0)` or `std::unordered_map<char, int>`",
      "`std::sort`, `std::tolower`, `std::isalnum` (`<cctype>`)",
    ],
    correctnessReasoning:
      "Two finite strings over a fixed alphabet are permutations (anagrams) of each other if and only if every character `c` has identical multiplicity in both strings. Bijective mapping checks (`s[i] -> t[i]` and `t[i] -> s[i]`) guarantee 1-to-1 structural equivalence.",
    edgeCases: [
      "Empty string `\"\"` or single-character string",
      "Uppercase vs. lowercase (`'A'` vs. `'a'` in `c - 'a'`)",
      "`getline(cin, s)` after `cin >> n` (consume trailing newline with `cin.ignore()`)",
      "Multi-digit compression counts (e.g., 12 -> `'1'`, `'2'` in LC 443)",
    ],
    interviewApplications: [
      "Anagram detection & grouping (LC 242, LC 49)",
      "Isomorphic & bijection validation (LC 205)",
      "Frequency-ordered sorting & custom alphabets (LC 451, LC 791)",
      "In-place run-length encoding (LC 443)",
    ],
    advancedVariations: [
      "Frequency-multiset isomorphism (LC 1657 — same alphabet + same sorted frequency multiset)",
      "Custom order bucket emission in O(n) (LC 791)",
    ],
    patternCombinations: [
      "Frequency Array + Bucket Sort (LC 451)",
      "Frequency Array + Two Pointers (LC 443)",
    ],
    practiceRoadmap: [
      "1. Easy: 344, 387, 14, 205, 242, CF 71A, 112A, 236A, 520A, 118A — master std::string & frequency arrays.",
      "2. Medium: 49, 451, 791, 1657, 443 — anagram grouping, frequency sorting & in-place compression.",
    ],
  },
  "string-two-pointers-palindromes-subsequences": {
    mentalModel:
      "Opposite-direction pointers mirror characters from the outside in (`left` vs. `right`); same-direction pointers march forward greedily to match a subsequence; Expand Around Center grows outward from every odd/even midpoint.",
    whenNotToUse: [
      "When non-contiguous palindromic *subsequences* need longest length — that requires DP, not two pointers.",
      "When searching an arbitrary pattern inside a text in O(N + M) — use KMP or Z-Algorithm.",
    ],
    variations: [
      { name: "Opposite-Direction Palindrome Check", summary: "Compare `s[left]` vs. `s[right]` moving inward (LC 125, LC 680)." },
      { name: "Selective In-Place Swap", summary: "Skip non-target chars before swapping letters/vowels (LC 917, LC 345)." },
      { name: "Same-Direction Subsequence Match", summary: "Advance `i` only on `s[i] == t[j]` while `j` scans `t` (LC 392)." },
      { name: "Expand Around Center (Related)", summary: "Grow `[l, r]` outward from `2n - 1` centers for palindromic substrings (LC 5, LC 647)." },
    ],
    requiredStl: [
      "`std::isalnum`, `std::isalpha`, `std::tolower` (`<cctype>`)",
      "`std::swap(s[left], s[right])`",
    ],
    correctnessReasoning:
      "A string `s` is a palindrome iff `s[i] == s[n - 1 - i]` for all `0 <= i < n / 2`. Skipping ignored characters preserves symmetry over the filtered subsequence. Note that center expansion checks all `2n - 1` centers so no odd or even palindromic substring can be missed.",
    edgeCases: [
      "Empty string or string with only punctuation (LC 125 -> `true`)",
      "Unsigned `s.size() - 1` underflow when `s.empty()` (always cast to `int`)",
      "Distinguishing Valid Palindrome vs. Palindromic Substring vs. Palindromic Subsequence",
    ],
    interviewApplications: [
      "Filtered & one-deletion palindrome validation (LC 125, LC 680)",
      "O(1)-space backspace comparison (LC 844)",
      "Subsequence matching (LC 392)",
      "Longest/count palindromic substrings via center expansion (LC 5, LC 647)",
    ],
    advancedVariations: [
      "Cross-string palindrome split `a_prefix + b_suffix` (LC 1616)",
      "Outer two-pointer trim + KMP/Manacher inner palindrome (CF 1326D1 / 1326D2)",
      "Monotonic index transformation validation (CF 1697C)",
    ],
    patternCombinations: [
      "Two Pointers + KMP/Z-Algorithm (CF 1326D2)",
      "Two Pointers + Greedy (LC 680, LC 1616, CF 550A)",
    ],
    practiceRoadmap: [
      "1. Easy: 125, 680, 917, 345, 392, 844, 2108 — opposite & same-direction pointer fluency.",
      "2. Medium/Hard: 5, 647, 1616, CF 1697C, 550A, 1326D1, 1948D, 1326D2 — center expansion & prefix-suffix trims.",
    ],
  },
  "string-sliding-window": {
    mentalModel:
      "Picture a rubber band `[left, right]` stretching over contiguous characters: `right` expands to absorb new characters, and `left` shrinks whenever duplicates, distinct count, or window length violate the target invariant.",
    whenNotToUse: [
      "When the target is a non-contiguous *subsequence* rather than a contiguous *substring*.",
      "When shrinking `left` cannot monotonically restore validity (unless decomposed by fixed alphabet counts, as in LC 2953).",
    ],
    variations: [
      { name: "Variable Window (Max Valid)", summary: "Expand `right`; shrink `left` while invalid (LC 3, LC 424, CF 676C)." },
      { name: "Variable Window (Min Covering)", summary: "Expand `right` until `have == need`; shrink `left` while valid (LC 76, CF 701C)." },
      { name: "Fixed-Length k Window", summary: "Slide `[i - k + 1, i]` in O(1) per step (LC 438, LC 567, LC 1456)." },
      { name: "Fixed Window + Rolling Encoding", summary: "2-bit DNA encoding + hash set for repeated 10-mers (LC 187)." },
    ],
    requiredStl: [
      "`vector<int> freq(256, 0)` indexed with `static_cast<unsigned char>(s[i])`",
      "`unordered_map<char, int>` for `have`/`need` tracking",
      "`unordered_set<int>` / `unordered_map<string, int>` for rolling/word windows",
    ],
    correctnessReasoning:
      "Because adding characters to `[left, right]` only increases frequencies (monotonicity), once `[left, right]` becomes invalid (or valid for min-window), `left` only ever moves forward. Each index is processed at most twice -> strict O(N) time.",
    edgeCases: [
      "Signed `char` negative index bug on bytes >= 128 (always cast to `unsigned char`)",
      "Window size `k > s.size()` in fixed-window problems",
      "Duplicate target characters in `t` for Minimum Window Substring (LC 76)",
    ],
    interviewApplications: [
      "Longest substring without repeats / with K replacements (LC 3, LC 424)",
      "Minimum window covering required multiset (LC 76, CF 701C)",
      "Anagram & permutation substring detection (LC 438, LC 567)",
    ],
    advancedVariations: [
      "Word-aligned offset sliding windows (LC 30)",
      "26-window decomposition for bounded character counts (LC 2953)",
      "Parity DP / greedy jump-pointer strings (CF 1535C, CF 165C, CF 1845C)",
    ],
    patternCombinations: [
      "Sliding Window + Frequency Array (LC 438, LC 567, LC 76)",
      "Sliding Window + Rolling Hash (LC 187)",
      "Prefix Sums + Hash Map (CF 165C)",
    ],
    practiceRoadmap: [
      "1. Medium: 3, 424, 438, 567, 1456, 1297, 187, CF 1535C, 1845C, 701C, 676C, 165C.",
      "2. Hard: 76, 30, 2953 — minimum covering window, word offsets & complete substrings.",
    ],
  },
  "string-matching-kmp-z-rolling-hash": {
    mentalModel:
      "Instead of restarting from scratch after a mismatch, KMP asks 'what is the longest prefix of my pattern that matches the suffix I just read?' (LPS), Z-Algorithm asks 'how far does a substring at `i` match the start of the string?' (Z-box), and Rolling Hash compares substring fingerprints in O(1).",
    whenNotToUse: [
      "When a simple O(n) single-pass scan or `s.find()` on small inputs is clearer.",
      "Never rely on a single 32-bit modulo hash in competitive programming — always use double hashing.",
    ],
    variations: [
      { name: "KMP Prefix Function (LPS)", summary: "`lps[i]` = longest proper prefix of `s[0..i]` that is also a suffix." },
      { name: "Z-Algorithm", summary: "`z[i]` = LCP of `s` and `s[i..]`, reusing `[l, r]` Z-box bounds in O(n)." },
      { name: "Double Rolling Hash (Rabin-Karp)", summary: "Two independent `(base, mod)` prefix hashes for O(1) substring equality." },
      { name: "Trie / Border Hybrid", summary: "Pair-keyed Trie `(s[i], s[n-1-i])` for prefix-suffix pair queries (LC 3045)." },
    ],
    requiredStl: [
      "`vector<int> lps(n, 0)` / `vector<int> z(n, 0)`",
      "`vector<long long> pow1, hash1, pow2, hash2` for double rolling hash",
    ],
    correctnessReasoning:
      "In KMP, `len = lps[len - 1]` jumps directly to the next longest valid border without ever moving `i` backward, bounding total fallback steps by total increments (O(N)). In Z-Algorithm, `r` never decreases, guaranteeing O(N) total character comparisons.",
    edgeCases: [
      "Missing `#` sentinel between `pattern` and `text` causing cross-boundary false matches",
      "Periodicity check: `lps[n - 1] > 0 && n % (n - lps[n - 1]) == 0` (LC 459)",
      "Hash collisions with single modulus (always pair two large primes like `10^9+7` and `10^9+9`)",
    ],
    interviewApplications: [
      "Linear-time substring search & repeated pattern detection (LC 28, LC 459, LC 686)",
      "Shortest palindrome prefix & longest happy prefix (LC 214, LC 1392)",
      "Suffix-prefix word compression & difference-array pattern matching (CF 1200E, CF 471D)",
    ],
    advancedVariations: [
      "Border occurrence counting via Z-array / KMP DP (CF 126B, CF 432D)",
      "Difference-array transformation + KMP (CF 471D)",
      "Overlap verification with Z/hashing (CF 535D)",
    ],
    patternCombinations: [
      "KMP/Z + Binary Search (LC 3008)",
      "Difference Array + KMP (CF 471D)",
      "Trie + Prefix-Suffix Symmetry (LC 3045)",
    ],
    practiceRoadmap: [
      "1. Easy/Medium: 28, 459, 796, 686, CF 126B — build LPS & check periodicity/borders.",
      "2. Hard: 214, 1392, 3031, 2223, 3008, 3045, CF 471D, 535D, 432D, 1200E — Z-box, double hashing & overlap compression.",
    ],
  },
};
