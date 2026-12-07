import type { ExtendedPatternGuide } from "./queuePatternGuides";

export const LINKED_LIST_PATTERN_GUIDES: Record<string, ExtendedPatternGuide> = {
  "linked-list-fundamentals-traversal-dummy-nodes": {
    mentalModel:
      "Picture a treasure hunt where each clue card only tells you the address of the next card. Adding a permanent Dummy card before the first clue ensures even removing or replacing the first real clue follows the exact same `prev->next = curr->next` rule.",
    whenNotToUse: [
      "When you need O(1) random index lookup `arr[i]` — use a contiguous array/vector.",
      "When cache locality and low per-element memory overhead matter most.",
      "When you only need LIFO/FIFO at endpoints — `std::vector` or `std::deque` is simpler.",
    ],
    variations: [
      { name: "Singly Linked List", summary: "Each node holds `data` and `next`; O(1) head insertion/deletion." },
      { name: "Dummy / Sentinel Head", summary: "`Node dummy(0); dummy.next = head;` removes all head-mutation branches." },
      { name: "Tail-Pointer Builder", summary: "Keep `Node* tail = &dummy` to append nodes in O(1) while preserving `dummy.next`." },
      { name: "STL `forward_list` & `list`", summary: "C++ standard singly (`forward_list`) and doubly (`list`) linked containers." },
    ],
    requiredStl: [
      "Custom `struct Node { int data; Node* next; }` with constructor `next = nullptr`",
      "`std::forward_list<int>` (singly) and `std::list<int>` (doubly) in C++ STL",
      "`new` / `delete` (or `unique_ptr<Node>`) when managing heap ownership manually",
    ],
    correctnessReasoning:
      "Because `dummy` sits strictly before `head` and is never deleted, `prev` always points to a valid node whose `next` can be safely rewired without special-casing `head == nullptr` or single-node deletion.",
    edgeCases: [
      "Empty list (`head == nullptr`)",
      "Single-node list where deleting head leaves `nullptr`",
      "Deleting consecutive matching nodes (advance `prev` only when NOT deleting!)",
      "Dangling pointers or memory leaks if heap nodes are deleted in the wrong order",
    ],
    interviewApplications: [
      "Implementing linked containers from scratch (LC 707)",
      "Big-integer digit addition & carry propagation (LC 2)",
      "Deduplication & value filtering (LC 82, LC 83, LC 203)",
      "Splicing & partitioning lists into k parts (LC 725, LC 1669)",
    ],
    advancedVariations: [
      "Interactive next-index sorted linked list traversal (CF 843B)",
      "In-place node value overwrite when head is inaccessible (LC 237)",
    ],
    patternCombinations: [
      "Dummy Node + Two-Pointer Merge (LC 21)",
      "Dummy Node + Sublist Reversal (LC 92, LC 25)",
    ],
    practiceRoadmap: [
      "1. Easy: 203, 83, 21, 1290 — master traversal and dummy-tail splicing.",
      "2. Medium: 707, 82, 237, 2, 1669, 725 — design, deduplication, carry math & splitting.",
      "3. Hard Extension: CF 843B — interactive index-linked sorted search.",
    ],
  },
  "fast-slow-pointers-cycle-detection-linked-list": {
    mentalModel:
      "Two runners on a track: Fast runs at 2x speed, Slow runs at 1x speed. On a straight track, Fast hits the finish line when Slow is halfway. On a circular track, Fast laps Slow by 1 step per tick, guaranteeing they meet on the exact same node.",
    whenNotToUse: [
      "When you already have O(n) hash-set space and need to inspect arbitrary historical nodes.",
      "When nodes are stored in an array with O(1) random access and simple index math suffices.",
    ],
    variations: [
      { name: "Middle Finder (1x / 2x)", summary: "Start both at `head` for second middle; start `fast = head->next` for first middle." },
      { name: "Floyd's Cycle Detection & Entry", summary: "Meet inside cycle (`slow == fast` by address), then reset one pointer to `head` at 1x speed." },
      { name: "Fixed-Gap Nth From End", summary: "Advance `fast` N steps ahead of `slow` from `dummy`, then move both at 1x." },
      { name: "Two-List Intersection", summary: "Switch `pA` to `headB` and `pB` to `headA` on `nullptr` to equalize path lengths." },
    ],
    requiredStl: [
      "Raw `Node*` / `ListNode*` pointer arithmetic (zero extra STL containers needed)",
      "Optional `std::unordered_set<Node*>` for O(n)-space verification during debugging",
    ],
    correctnessReasoning:
      "Let distance from `head` to cycle entry be `a`, and cycle length be `c`. When `slow` and `fast` meet after `k` steps inside the cycle, `2(a + k) - (a + k) = m*c`, so `a = m*c - k`. Advancing from `head` and the meeting point at 1x speed meets at the exact cycle start.",
    edgeCases: [
      "Null-check order: `fast != nullptr && fast->next != nullptr` (never swap these!)",
      "Comparing node addresses (`slow == fast`), never `slow->val == fast->val`",
      "Empty list (`head == nullptr`) or single-node self-loop",
      "LC 287: functional-graph cycle detection on an array, not a `ListNode*` input",
    ],
    interviewApplications: [
      "Cycle detection & entry point in O(1) space (LC 141, LC 142)",
      "One-pass Nth-from-end deletion (LC 19)",
      "Palindrome & twin-sum verification (LC 234, LC 2130)",
      "Memory-leak / pointer-graph loop detection",
    ],
    advancedVariations: [
      "Floyd's cycle detection on array functional graphs (LC 287)",
      "Calculating exact cycle length after first meeting",
    ],
    patternCombinations: [
      "Fast & Slow Middle + In-Place Reversal (LC 234, LC 143, LC 2130)",
      "Dummy Node + Fixed-Gap Two Pointers (LC 19)",
    ],
    practiceRoadmap: [
      "1. Easy: 141, 876, 160, 234 — cycle detection, middle node, intersection & palindrome.",
      "2. Medium: 142, 19, 2095, 1721, 2130, 287 — cycle entry, fixed-gap removal & functional graphs.",
    ],
  },
  "linked-list-reversal-reordering": {
    mentalModel:
      "Imagine reversing a chain of people holding hands one link at a time: before letting go of the person in front of you (`curr->next`), remember who they are (`nextNode = curr->next`), turn around to hold the person behind you (`curr->next = prev`), and step forward.",
    whenNotToUse: [
      "When you only need to read values in reverse — a recursion/stack avoids mutating list links.",
      "When a problem only needs a monotonic stack over values (e.g., LC 2487 alternative).",
    ],
    variations: [
      { name: "Full Iterative Reversal", summary: "4-step loop returning `prev` as the new head (LC 206)." },
      { name: "Sublist [L, R] Reversal", summary: "Anchor `pre` before `L`, reverse `R - L + 1` links, reconnect both ends (LC 92)." },
      { name: "Pair & K-Group Reversal", summary: "Verify k nodes remain, reverse k links, splice `groupTail` to next group (LC 24, LC 25)." },
      { name: "Split & Interleave Reordering", summary: "Find middle, reverse second half, interleave alternating links (LC 143, LC 328)." },
    ],
    requiredStl: [
      "`Node* prev = nullptr; Node* curr = head; Node* nextNode = nullptr;`",
      "Stack `std::vector<Node*>` as an alternative for LC 2487 (not mandatory reversal)",
    ],
    correctnessReasoning:
      "At every iteration, `prev` heads the already-reversed prefix and `curr` heads the untouched suffix. Saving `nextNode = curr->next` before `curr->next = prev` preserves the invariant without losing any node.",
    edgeCases: [
      "Empty list or single-node list",
      "Forgetting to set the original head's `next` to `nullptr` (creating a 2-node cycle)",
      "Partial final group smaller than K (do not reverse in LC 25; reverse only even-length in LC 2074)",
      "`k >= n` in Rotate List (always take `k %= n`)",
    ],
    interviewApplications: [
      "In-place list & sublist reversal (LC 206, LC 92)",
      "K-group batch rewiring (LC 25)",
      "Folded/interleaved list reordering (LC 143)",
      "Odd-even index partitioning & rotation (LC 328, LC 61)",
    ],
    advancedVariations: [
      "Even-length group parity reversal (LC 2074)",
      "Suffix-maximum pruning via reverse + scan or monotonic stack (LC 2487)",
    ],
    patternCombinations: [
      "Fast & Slow Middle + Reversal + Merge (LC 143)",
      "Dummy Sentinel + K-Group Reversal (LC 25)",
    ],
    practiceRoadmap: [
      "1. Easy: 206 — master the exact 4-step pointer flip.",
      "2. Medium: 92, 24, 143, 328, 61, 2074, 2487, 2181 — sublists, rotations & reordering.",
      "3. Hard: 25 — k-group lookahead, reversal & boundary reconnection.",
    ],
  },
  "linked-list-merge-doubly-circular-design": {
    mentalModel:
      "A Doubly Linked List with sentinel `head` and `tail` nodes is a two-way train track with permanent bumpers at both ends: any car can be unhooked (`prev->next = next; next->prev = prev`) or moved to the front in O(1) without ever checking for null bumpers.",
    whenNotToUse: [
      "When backward traversal or O(1) arbitrary-node deletion is not needed — a singly list uses half the pointers.",
      "When sorted random access is frequent — a balanced BST or sorted vector is better than a circular list.",
    ],
    variations: [
      { name: "In-Place Merge & Merge Sort", summary: "Splice existing nodes onto a dummy tail; split via middle for O(n log n) sort (LC 148)." },
      { name: "K-Way Heap Merge", summary: "Min-heap of K list heads yields O(N log K) total time (LC 23)." },
      { name: "Doubly Linked + Hash Map Cache", summary: "O(1) lookup via map + O(1) LRU/LFU eviction via doubly linked sentinels (LC 146, LC 460)." },
      { name: "Circular & Layered Structures", summary: "Circular wrap-around (`708`, `CF 1482D`) and probabilistic Skiplist (`1206`)." },
    ],
    requiredStl: [
      "`std::unordered_map<int, DNode*>` for O(1) node indexing in LRU/LFU",
      "`std::priority_queue` with custom min-comparator for Merge K Sorted Lists",
      "`std::list<T>` + `splice()` for concise C++ LRU implementations",
    ],
    correctnessReasoning:
      "Because sentinel `head` and `tail` nodes are never removed, every real node always has non-null `prev` and `next` neighbors. Unlinking and inserting thus execute unconditional pointer assignments in strict O(1) time.",
    edgeCases: [
      "Updating `prev` AND `next` on both neighbors during doubly linked unlinking",
      "Capacity = 1 or duplicate key updates in LRU/LFU Cache",
      "Empty circular list or all-equal circular list in LC 708",
      "Severing `mid->next = nullptr` before recursive Merge Sort on lists",
    ],
    interviewApplications: [
      "LRU & LFU Cache system design (LC 146, LC 460, Gym 102394L)",
      "External/K-way sorted stream merging (LC 23)",
      "Browser back/forward history (LC 1472)",
      "Deep-copying graphs/lists with random pointers (LC 138)",
    ],
    advancedVariations: [
      "Multi-level doubly linked flattening (LC 430)",
      "Probabilistic layered Skiplist (LC 1206 — not an ordinary singly/doubly list)",
      "Prev/next survivor arrays for cyclic/monster elimination (CF 1482D, CF 1922D)",
    ],
    patternCombinations: [
      "Doubly Linked List + Hash Map (LC 146, LC 460)",
      "Linked List + Min-Heap (LC 23)",
      "Prev/Next Array + Queue/Set for neighbor deletion (CF 1482D, CF 1922D)",
    ],
    practiceRoadmap: [
      "1. Medium: 148, 147, 146, 708, 1472, 430, 138, CF 847A, CF 1131F — sorting, LRU, circular & doubly design.",
      "2. Hard: 23, 460, 1206, CF 1482D, CF 1922D, Gym 102394L — K-way merge, LFU, Skiplist & cyclic deletions.",
    ],
  },
};
