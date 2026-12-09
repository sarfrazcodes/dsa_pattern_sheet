// Auto-generated verified cross-platform relations, premium flags, tags, and company aliases.
// Used seamlessly alongside live Supabase 009 columns & related_questions table.

export type RelationshipKind = "exact_equivalent" | "similar_concept" | "related_variation";

export interface StaticRelationEntry {
  fromKey: string;
  toKey: string;
  relationshipType: RelationshipKind;
  notes: string;
}

export const LOCKED_LEETCODE_IDS = new Set<string>(["708","1644","1650","1676","1740","1746","2152"]);

export const COMPANY_ALIASES_MAP: Record<string, string[]> = {
  "Meta": [
    "Facebook",
    "FB"
  ],
  "Paytm": [
    "One97"
  ],
  "D-E-Shaw": [
    "DE Shaw",
    "D. E. Shaw",
    "D E Shaw"
  ],
  "PayU": [
    "Payu"
  ],
  "VMware": [
    "VMWare"
  ],
  "LinkedIn": [
    "Linkedin"
  ],
  "Nearbuy": [
    "nearbuy"
  ],
  "ServiceNow": [
    "Service Now"
  ],
  "NVIDIA": [
    "Nvidia"
  ]
};

export const VERIFIED_TAGS_BY_KEY: Record<string, string[]> = {"leetcode:1":["Array","Hash Table"],"leetcode:2":["Linked List","Math","Recursion"],"leetcode:3":["Hash Table","String","Sliding Window"],"leetcode:4":["Array","Binary Search","Divide and Conquer"],"leetcode:5":["Two Pointers","String","Dynamic Programming","Manacher"],"leetcode:11":["Array","Two Pointers","Greedy"],"leetcode:14":["Array","String","Trie"],"leetcode:15":["Array","Two Pointers","Sorting"],"leetcode:16":["Array","Two Pointers","Sorting"],"leetcode:18":["Array","Two Pointers","Sorting"],"leetcode:19":["Linked List","Two Pointers"],"leetcode:20":["String","Stack","Bracket Sequences"],"leetcode:21":["Linked List","Recursion"],"leetcode:23":["Linked List","Divide and Conquer","Heap (Priority Queue)","Merge Sort","Tournament Sort"],"leetcode:24":["Linked List","Recursion"],"leetcode:25":["Linked List","Recursion"],"leetcode:26":["Array","Two Pointers"],"leetcode:27":["Array","Two Pointers"],"leetcode:28":["Two Pointers","String","String Matching","Z Algorithm","Knuth–Morris–Pratt Algorithm","Boyer–Moore String-Search Algorithm"],"leetcode:30":["Hash Table","String","Sliding Window"],"leetcode:32":["String","Dynamic Programming","Stack","Bracket Sequences"],"leetcode:33":["Array","Binary Search"],"leetcode:34":["Array","Binary Search"],"leetcode:35":["Array","Binary Search"],"leetcode:36":["Array","Hash Table","Matrix"],"leetcode:37":["Array","Hash Table","Backtracking","Matrix","Algorithm X","Dancing Links"],"leetcode:39":["Array","Backtracking"],"leetcode:40":["Array","Backtracking"],"leetcode:42":["Array","Two Pointers","Dynamic Programming","Stack","Monotonic Stack"],"leetcode:44":["String","Dynamic Programming","Greedy","Recursion"],"leetcode:45":["Array","Dynamic Programming","Greedy"],"leetcode:46":["Array","Backtracking"],"leetcode:49":["Array","Hash Table","String","Sorting"],"leetcode:50":["Math","Recursion"],"leetcode:51":["Array","Backtracking","Algorithm X"],"leetcode:53":["Array","Divide and Conquer","Dynamic Programming"],"leetcode:55":["Array","Dynamic Programming","Greedy"],"leetcode:56":["Array","Sorting","Quicksort"],"leetcode:57":["Array"],"leetcode:60":["Math","Recursion"],"leetcode:61":["Linked List","Two Pointers"],"leetcode:62":["Math","Dynamic Programming","Combinatorics"],"leetcode:63":["Array","Dynamic Programming","Matrix"],"leetcode:64":["Array","Dynamic Programming","Matrix"],"leetcode:70":["Math","Dynamic Programming","Memoization"],"leetcode:71":["String","Stack"],"leetcode:72":["String","Dynamic Programming"],"leetcode:74":["Array","Binary Search","Matrix"],"leetcode:75":["Array","Two Pointers","Sorting","Quicksort","Bubble Sort"],"leetcode:76":["Hash Table","String","Sliding Window"],"leetcode:78":["Array","Backtracking","Bit Manipulation"],"leetcode:79":["Array","String","Backtracking","Depth-First Search","Matrix"],"leetcode:82":["Linked List","Two Pointers"],"leetcode:83":["Linked List"],"leetcode:84":["Array","Stack","Monotonic Stack","Range Minimum/Maximum Query"],"leetcode:85":["Array","Dynamic Programming","Stack","Matrix","Monotonic Stack"],"leetcode:87":["String","Dynamic Programming"],"leetcode:88":["Array","Two Pointers","Sorting"],"leetcode:91":["String","Dynamic Programming"],"leetcode:92":["Linked List"],"leetcode:94":["Stack","Tree","Depth-First Search","Binary Tree"],"leetcode:97":["String","Dynamic Programming"],"leetcode:98":["Tree","Depth-First Search","Binary Search Tree","Binary Tree"],"leetcode:99":["Tree","Depth-First Search","Binary Search Tree","Binary Tree"],"leetcode:100":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:101":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:102":["Tree","Breadth-First Search","Binary Tree"],"leetcode:103":["Tree","Breadth-First Search","Binary Tree"],"leetcode:104":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:107":["Tree","Breadth-First Search","Binary Tree"],"leetcode:108":["Array","Divide and Conquer","Tree","Binary Search Tree","Binary Tree"],"leetcode:110":["Tree","Depth-First Search","Binary Tree"],"leetcode:111":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:112":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:113":["Backtracking","Tree","Depth-First Search","Binary Tree"],"leetcode:115":["String","Dynamic Programming"],"leetcode:116":["Linked List","Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:117":["Linked List","Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:120":["Array","Dynamic Programming"],"leetcode:124":["Dynamic Programming","Tree","Depth-First Search","Binary Tree","DP on Trees"],"leetcode:125":["Two Pointers","String"],"leetcode:127":["Hash Table","String","Breadth-First Search","Bidirectional Search"],"leetcode:128":["Array","Hash Table","Union-Find"],"leetcode:130":["Array","Depth-First Search","Breadth-First Search","Union-Find","Matrix"],"leetcode:131":["String","Dynamic Programming","Backtracking"],"leetcode:132":["String","Dynamic Programming"],"leetcode:133":["Hash Table","Depth-First Search","Breadth-First Search","Graph Theory"],"leetcode:134":["Array","Greedy"],"leetcode:135":["Array","Greedy"],"leetcode:137":["Array","Bit Manipulation"],"leetcode:138":["Hash Table","Linked List"],"leetcode:141":["Hash Table","Linked List","Two Pointers","Floyd's Cycle Finding Algorithm"],"leetcode:142":["Hash Table","Linked List","Two Pointers","Floyd's Cycle Finding Algorithm"],"leetcode:143":["Linked List","Two Pointers","Stack","Recursion"],"leetcode:144":["Stack","Tree","Depth-First Search","Binary Tree"],"leetcode:145":["Stack","Tree","Depth-First Search","Binary Tree"],"leetcode:146":["Hash Table","Linked List","Design","Doubly-Linked List"],"leetcode:147":["Linked List","Sorting"],"leetcode:148":["Linked List","Two Pointers","Divide and Conquer","Sorting","Merge Sort"],"leetcode:149":["Array","Hash Table","Math","Geometry","Euclidean Algorithm","Greatest Common Divisor"],"leetcode:150":["Array","Math","Stack"],"leetcode:152":["Array","Dynamic Programming"],"leetcode:153":["Array","Binary Search"],"leetcode:154":["Array","Binary Search"],"leetcode:155":["Stack","Design"],"leetcode:160":["Hash Table","Linked List","Two Pointers"],"leetcode:162":["Array","Binary Search"],"leetcode:164":["Array","Sorting","Bucket Sort","Radix Sort","Pigeonhole Principle"],"leetcode:167":["Array","Two Pointers","Binary Search"],"leetcode:173":["Stack","Tree","Design","Binary Search Tree","Binary Tree","Iterator"],"leetcode:174":["Array","Dynamic Programming","Matrix"],"leetcode:179":["Array","String","Greedy","Sorting"],"leetcode:187":["Hash Table","String","Bit Manipulation","Sliding Window","Rolling Hash","Hash Function","Z Algorithm","Boyer–Moore String-Search Algorithm"],"leetcode:198":["Array","Dynamic Programming"],"leetcode:199":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:200":["Array","Depth-First Search","Breadth-First Search","Union-Find","Matrix"],"leetcode:201":["Bit Manipulation"],"leetcode:203":["Linked List","Recursion"],"leetcode:204":["Array","Math","Enumeration","Number Theory","Primality Test","Sieve Theory","Prime Number Sieve"],"leetcode:205":["Hash Table","String"],"leetcode:206":["Linked List","Recursion"],"leetcode:207":["Depth-First Search","Breadth-First Search","Graph Theory","Topological Sort","Directed Acyclic Graph"],"leetcode:208":["Hash Table","String","Design","Trie"],"leetcode:209":["Array","Binary Search","Sliding Window","Prefix Sum"],"leetcode:210":["Depth-First Search","Breadth-First Search","Graph Theory","Topological Sort"],"leetcode:211":["String","Depth-First Search","Design","Trie"],"leetcode:212":["Array","String","Backtracking","Trie","Matrix"],"leetcode:213":["Array","Dynamic Programming"],"leetcode:214":["String","Rolling Hash","String Matching","Hash Function","Manacher","Z Algorithm","Knuth–Morris–Pratt Algorithm"],"leetcode:215":["Array","Divide and Conquer","Sorting","Heap (Priority Queue)","Quickselect"],"leetcode:217":["Array","Hash Table","Sorting"],"leetcode:218":["Array","Divide and Conquer","Binary Indexed Tree","Segment Tree","Sweep Line","Sorting","Heap (Priority Queue)","Ordered Set"],"leetcode:220":["Array","Sliding Window","Sorting","Bucket Sort","Ordered Set"],"leetcode:221":["Array","Dynamic Programming","Matrix"],"leetcode:223":["Math","Geometry"],"leetcode:224":["Math","String","Stack","Recursion"],"leetcode:225":["Stack","Design","Queue"],"leetcode:226":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:227":["Math","String","Stack"],"leetcode:230":["Tree","Depth-First Search","Binary Search Tree","Binary Tree"],"leetcode:232":["Stack","Design","Queue"],"leetcode:233":["Math","Dynamic Programming","Recursion"],"leetcode:234":["Linked List","Two Pointers","Stack","Recursion"],"leetcode:235":["Tree","Depth-First Search","Binary Search Tree","Binary Tree","Binary Lifting","Lowest Common Ancestor"],"leetcode:236":["Tree","Depth-First Search","Binary Tree","Binary Lifting","Lowest Common Ancestor"],"leetcode:237":["Linked List"],"leetcode:239":["Array","Queue","Sliding Window","Heap (Priority Queue)","Monotonic Queue","Range Minimum/Maximum Query"],"leetcode:240":["Array","Binary Search","Divide and Conquer","Matrix"],"leetcode:241":["Math","String","Dynamic Programming","Recursion","Memoization","Bracket Sequences"],"leetcode:242":["Hash Table","String","Sorting"],"leetcode:257":["String","Backtracking","Tree","Depth-First Search","Binary Tree"],"leetcode:260":["Array","Bit Manipulation"],"leetcode:274":["Array","Sorting","Counting Sort"],"leetcode:287":["Array","Two Pointers","Binary Search","Bit Manipulation","Pigeonhole Principle","Floyd's Cycle Finding Algorithm"],"leetcode:295":["Two Pointers","Design","Sorting","Heap (Priority Queue)","Data Stream"],"leetcode:300":["Array","Binary Search","Dynamic Programming","Longest Increasing Subsequence"],"leetcode:301":["String","Backtracking","Breadth-First Search"],"leetcode:303":["Array","Design","Prefix Sum"],"leetcode:307":["Array","Divide and Conquer","Design","Binary Indexed Tree","Segment Tree","Sqrt Decomposition"],"leetcode:310":["Depth-First Search","Breadth-First Search","Graph Theory","Topological Sort"],"leetcode:312":["Array","Dynamic Programming"],"leetcode:315":["Array","Binary Search","Divide and Conquer","Binary Indexed Tree","Segment Tree","Merge Sort","Ordered Set","Treap"],"leetcode:318":["Array","String","Bit Manipulation"],"leetcode:322":["Array","Dynamic Programming","Breadth-First Search","Knapsack Problem","Complete Knapsack"],"leetcode:324":["Array","Divide and Conquer","Greedy","Sorting","Quickselect"],"leetcode:327":["Array","Binary Search","Divide and Conquer","Binary Indexed Tree","Segment Tree","Merge Sort","Ordered Set","Treap"],"leetcode:328":["Linked List"],"leetcode:329":["Array","Dynamic Programming","Depth-First Search","Breadth-First Search","Graph Theory","Topological Sort","Memoization","Matrix","Directed Acyclic Graph"],"leetcode:330":["Array","Greedy"],"leetcode:336":["Array","Hash Table","String","Trie","Hash Function"],"leetcode:337":["Dynamic Programming","Tree","Depth-First Search","Binary Tree","DP on Trees"],"leetcode:344":["Two Pointers","String"],"leetcode:345":["Two Pointers","String"],"leetcode:347":["Array","Hash Table","Divide and Conquer","Sorting","Heap (Priority Queue)","Bucket Sort","Counting","Quickselect"],"leetcode:354":["Array","Binary Search","Dynamic Programming","Sorting","Longest Increasing Subsequence"],"leetcode:372":["Math","Divide and Conquer","Euler's Totient Function","Euler's Theorem"],"leetcode:373":["Array","Heap (Priority Queue)"],"leetcode:380":["Array","Hash Table","Math","Design","Randomized"],"leetcode:387":["Hash Table","String","Queue","Counting"],"leetcode:391":["Array","Hash Table","Math","Geometry","Sweep Line"],"leetcode:392":["Two Pointers","String","Dynamic Programming"],"leetcode:394":["String","Stack","Recursion"],"leetcode:395":["Hash Table","String","Divide and Conquer","Sliding Window"],"leetcode:402":["String","Stack","Greedy","Monotonic Stack"],"leetcode:406":["Array","Binary Indexed Tree","Segment Tree","Sorting"],"leetcode:407":["Array","Breadth-First Search","Heap (Priority Queue)","Matrix"],"leetcode:410":["Array","Binary Search","Dynamic Programming","Greedy","Prefix Sum"],"leetcode:416":["Array","Dynamic Programming","Knapsack Problem","0-1 Knapsack"],"leetcode:417":["Array","Depth-First Search","Breadth-First Search","Matrix"],"leetcode:421":["Array","Hash Table","Bit Manipulation","Trie"],"leetcode:424":["Hash Table","String","Sliding Window"],"leetcode:427":["Array","Divide and Conquer","Tree","Matrix"],"leetcode:430":["Linked List","Depth-First Search","Doubly-Linked List"],"leetcode:435":["Array","Dynamic Programming","Greedy","Sorting"],"leetcode:437":["Tree","Depth-First Search","Binary Tree"],"leetcode:438":["Hash Table","String","Sliding Window"],"leetcode:443":["Two Pointers","String"],"leetcode:450":["Tree","Binary Search Tree","Binary Tree"],"leetcode:451":["Hash Table","String","Sorting","Heap (Priority Queue)","Bucket Sort","Counting"],"leetcode:452":["Array","Greedy","Sorting"],"leetcode:454":["Array","Hash Table"],"leetcode:459":["String","String Matching","Z Algorithm","Knuth–Morris–Pratt Algorithm"],"leetcode:460":["Hash Table","Linked List","Design","Doubly-Linked List"],"leetcode:463":["Array","Depth-First Search","Breadth-First Search","Matrix"],"leetcode:464":["Math","Dynamic Programming","Bit Manipulation","Memoization","Game Theory","Bitmask"],"leetcode:474":["Array","String","Dynamic Programming","Knapsack Problem","0-1 Knapsack"],"leetcode:493":["Array","Binary Search","Divide and Conquer","Binary Indexed Tree","Segment Tree","Merge Sort","Ordered Set","Treap"],"leetcode:494":["Array","Dynamic Programming","Backtracking","Knapsack Problem","0-1 Knapsack"],"leetcode:496":["Array","Hash Table","Stack","Monotonic Stack"],"leetcode:502":["Array","Greedy","Sorting","Heap (Priority Queue)"],"leetcode:503":["Array","Stack","Monotonic Stack"],"leetcode:509":["Math","Dynamic Programming","Recursion","Memoization"],"leetcode:515":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:516":["String","Dynamic Programming"],"leetcode:518":["Array","Dynamic Programming","Knapsack Problem","Complete Knapsack"],"leetcode:523":["Array","Hash Table","Math","Prefix Sum","Pigeonhole Principle"],"leetcode:525":["Array","Hash Table","Prefix Sum"],"leetcode:542":["Array","Dynamic Programming","Breadth-First Search","Matrix"],"leetcode:543":["Tree","Depth-First Search","Binary Tree","DP on Trees"],"leetcode:547":["Depth-First Search","Breadth-First Search","Union-Find","Graph Theory"],"leetcode:560":["Array","Hash Table","Prefix Sum"],"leetcode:567":["Hash Table","Two Pointers","String","Sliding Window"],"leetcode:572":["Tree","Depth-First Search","String Matching","Binary Tree","Hash Function"],"leetcode:583":["String","Dynamic Programming","Longest Common Subsequence"],"leetcode:587":["Array","Math","Geometry","Convex Hull","Polygons"],"leetcode:600":["Dynamic Programming"],"leetcode:621":["Array","Hash Table","Greedy","Sorting","Heap (Priority Queue)","Counting"],"leetcode:622":["Array","Linked List","Design","Queue"],"leetcode:630":["Array","Greedy","Sorting","Heap (Priority Queue)"],"leetcode:637":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:641":["Array","Linked List","Design","Queue"],"leetcode:643":["Array","Sliding Window"],"leetcode:646":["Array","Dynamic Programming","Greedy","Sorting","Longest Increasing Subsequence"],"leetcode:647":["Two Pointers","String","Dynamic Programming"],"leetcode:648":["Array","Hash Table","String","Trie"],"leetcode:649":["String","Greedy","Queue"],"leetcode:652":["Hash Table","Tree","Depth-First Search","Binary Tree"],"leetcode:662":["Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:664":["String","Dynamic Programming"],"leetcode:668":["Math","Binary Search"],"leetcode:673":["Array","Dynamic Programming","Binary Indexed Tree","Segment Tree","Longest Increasing Subsequence"],"leetcode:677":["Hash Table","String","Design","Trie"],"leetcode:680":["Two Pointers","String","Greedy"],"leetcode:682":["Array","Stack","Simulation"],"leetcode:684":["Depth-First Search","Breadth-First Search","Union-Find","Graph Theory"],"leetcode:685":["Depth-First Search","Breadth-First Search","Union-Find","Graph Theory"],"leetcode:686":["String","String Matching","Z Algorithm","Knuth–Morris–Pratt Algorithm","Boyer–Moore String-Search Algorithm"],"leetcode:687":["Tree","Depth-First Search","Binary Tree","DP on Trees"],"leetcode:691":["Array","Hash Table","String","Dynamic Programming","Backtracking","Bit Manipulation","Memoization","Bitmask"],"leetcode:695":["Array","Depth-First Search","Breadth-First Search","Union-Find","Matrix"],"leetcode:698":["Array","Dynamic Programming","Backtracking","Bit Manipulation","Memoization","Bitmask"],"leetcode:699":["Array","Segment Tree","Ordered Set"],"leetcode:700":["Tree","Binary Search Tree","Binary Tree"],"leetcode:701":["Tree","Binary Search Tree","Binary Tree"],"leetcode:704":["Array","Binary Search"],"leetcode:707":["Linked List","Design"],"leetcode:708":["Linked List"],"leetcode:712":["String","Dynamic Programming","Longest Common Subsequence"],"leetcode:715":["Design","Segment Tree","Ordered Set"],"leetcode:719":["Array","Two Pointers","Binary Search","Sorting"],"leetcode:721":["Array","Hash Table","String","Depth-First Search","Breadth-First Search","Union-Find","Sorting"],"leetcode:724":["Array","Prefix Sum"],"leetcode:725":["Linked List"],"leetcode:726":["Hash Table","String","Stack","Sorting"],"leetcode:732":["Binary Search","Design","Segment Tree","Prefix Sum","Ordered Set"],"leetcode:735":["Array","Stack","Simulation"],"leetcode:739":["Array","Stack","Monotonic Stack"],"leetcode:740":["Array","Hash Table","Dynamic Programming"],"leetcode:743":["Depth-First Search","Breadth-First Search","Graph Theory","Heap (Priority Queue)","Shortest Path","Dijkstra's Algorithm"],"leetcode:745":["Array","Hash Table","String","Design","Trie"],"leetcode:746":["Array","Dynamic Programming"],"leetcode:752":["Array","Hash Table","String","Breadth-First Search","Bidirectional Search"],"leetcode:763":["Hash Table","Two Pointers","String","Greedy"],"leetcode:779":["Math","Bit Manipulation","Recursion"],"leetcode:785":["Depth-First Search","Breadth-First Search","Union-Find","Graph Theory","Graph Coloring","Bipartite Graph"],"leetcode:787":["Dynamic Programming","Depth-First Search","Breadth-First Search","Graph Theory","Heap (Priority Queue)","Shortest Path"],"leetcode:790":["Dynamic Programming"],"leetcode:791":["Hash Table","String","Sorting"],"leetcode:796":["String","String Matching"],"leetcode:797":["Backtracking","Depth-First Search","Breadth-First Search","Graph Theory","Directed Acyclic Graph"],"leetcode:802":["Depth-First Search","Breadth-First Search","Graph Theory","Topological Sort","Kosaraju's Algorithm","Tarjan's SCC Algorithm"],"leetcode:815":["Array","Hash Table","Breadth-First Search"],"leetcode:834":["Dynamic Programming","Tree","Depth-First Search","Graph Theory","DP on Trees"],"leetcode:836":["Math","Geometry"],"leetcode:841":["Depth-First Search","Breadth-First Search","Graph Theory"],"leetcode:844":["Two Pointers","String","Stack","Simulation"],"leetcode:847":["Dynamic Programming","Bit Manipulation","Breadth-First Search","Graph Theory","Bitmask"],"leetcode:850":["Array","Segment Tree","Sweep Line","Ordered Set"],"leetcode:856":["String","Stack","Bracket Sequences"],"leetcode:862":["Array","Binary Search","Queue","Sliding Window","Heap (Priority Queue)","Prefix Sum","Monotonic Queue"],"leetcode:875":["Array","Binary Search"],"leetcode:876":["Linked List","Two Pointers"],"leetcode:879":["Array","Dynamic Programming","Knapsack Problem","0-1 Knapsack"],"leetcode:882":["Graph Theory","Heap (Priority Queue)","Shortest Path","Dijkstra's Algorithm"],"leetcode:886":["Depth-First Search","Breadth-First Search","Union-Find","Graph Theory","Graph Coloring","Bipartite Graph"],"leetcode:891":["Array","Math","Sorting"],"leetcode:894":["Dynamic Programming","Tree","Recursion","Memoization","Binary Tree"],"leetcode:901":["Stack","Design","Monotonic Stack","Data Stream"],"leetcode:902":["Array","Math","String","Binary Search","Dynamic Programming"],"leetcode:904":["Array","Hash Table","Sliding Window"],"leetcode:907":["Array","Dynamic Programming","Stack","Monotonic Stack"],"leetcode:909":["Array","Breadth-First Search","Matrix"],"leetcode:912":["Array","Divide and Conquer","Sorting","Heap (Priority Queue)","Merge Sort","Bucket Sort","Radix Sort","Counting Sort"],"leetcode:917":["Two Pointers","String"],"leetcode:918":["Array","Divide and Conquer","Dynamic Programming","Queue","Monotonic Queue"],"leetcode:921":["String","Stack","Greedy","Bracket Sequences"],"leetcode:924":["Array","Hash Table","Depth-First Search","Breadth-First Search","Union-Find","Graph Theory"],"leetcode:931":["Array","Dynamic Programming","Matrix"],"leetcode:933":["Design","Queue","Data Stream"],"leetcode:946":["Array","Stack","Simulation"],"leetcode:950":["Array","Queue","Sorting","Simulation"],"leetcode:952":["Array","Hash Table","Math","Union-Find","Number Theory","Prime Factorization"],"leetcode:956":["Array","Dynamic Programming","Meet in the Middle","Knapsack Problem","0-1 Knapsack"],"leetcode:959":["Array","Hash Table","Depth-First Search","Breadth-First Search","Union-Find","Matrix","Planar Graph"],"leetcode:968":["Dynamic Programming","Tree","Depth-First Search","Binary Tree","DP on Trees"],"leetcode:973":["Array","Math","Divide and Conquer","Geometry","Sorting","Heap (Priority Queue)","Quickselect","K-D Tree"],"leetcode:974":["Array","Hash Table","Prefix Sum"],"leetcode:977":["Array","Two Pointers","Sorting"],"leetcode:978":["Array","Dynamic Programming","Sliding Window"],"leetcode:994":["Array","Breadth-First Search","Matrix"],"leetcode:1000":["Array","Dynamic Programming","Prefix Sum"],"leetcode:1004":["Array","Binary Search","Sliding Window","Prefix Sum"],"leetcode:1008":["Array","Stack","Tree","Binary Search Tree","Monotonic Stack","Binary Tree"],"leetcode:1011":["Array","Binary Search"],"leetcode:1012":["Math","Dynamic Programming"],"leetcode:1021":["String","Stack","Bracket Sequences"],"leetcode:1026":["Tree","Depth-First Search","Binary Tree"],"leetcode:1027":["Array","Hash Table","Binary Search","Dynamic Programming"],"leetcode:1029":["Array","Greedy","Sorting","Hungarian Algorithm","Successive Shortest Path Algorithm"],"leetcode:1032":["Array","String","Design","Trie","Data Stream","Aho–Corasick Algorithm"],"leetcode:1035":["Array","Dynamic Programming","Longest Common Subsequence"],"leetcode:1039":["Array","Dynamic Programming","Triangulation","Polygons"],"leetcode:1044":["String","Binary Search","Sliding Window","Rolling Hash","Suffix Array","Hash Function","Suffix Automaton","Suffix Tree","Z Algorithm","Boyer–Moore String-Search Algorithm"],"leetcode:1047":["String","Stack"],"leetcode:1048":["Array","Hash Table","Two Pointers","String","Dynamic Programming","Sorting"],"leetcode:1049":["Array","Dynamic Programming","Knapsack Problem","0-1 Knapsack"],"leetcode:1051":["Array","Sorting","Counting Sort","Bubble Sort"],"leetcode:1074":["Array","Hash Table","Matrix","Prefix Sum"],"leetcode:1091":["Array","Breadth-First Search","Matrix"],"leetcode:1092":["String","Dynamic Programming","Longest Common Subsequence"],"leetcode:1123":["Hash Table","Tree","Depth-First Search","Breadth-First Search","Binary Tree","Binary Lifting","Lowest Common Ancestor","DP on Trees"],"leetcode:1125":["Array","Dynamic Programming","Bit Manipulation","Bitmask"],"leetcode:1129":["Breadth-First Search","Graph Theory"],"leetcode:1137":["Math","Dynamic Programming","Memoization"],"leetcode:1143":["String","Dynamic Programming","Longest Common Subsequence"],"leetcode:1157":["Array","Binary Search","Design","Binary Indexed Tree","Segment Tree","Sqrt Decomposition","Boyer–Moore Majority Vote Algorithm"],"leetcode:1178":["Array","Hash Table","String","Bit Manipulation","Trie"],"leetcode:1186":["Array","Dynamic Programming"],"leetcode:1190":["String","Stack","Bracket Sequences"],"leetcode:1191":["Array","Dynamic Programming"],"leetcode:1192":["Depth-First Search","Graph Theory","Biconnected Component","Bridge (Graph)"],"leetcode:1202":["Array","Hash Table","String","Depth-First Search","Breadth-First Search","Union-Find","Sorting"],"leetcode:1203":["Depth-First Search","Breadth-First Search","Graph Theory","Topological Sort","Directed Acyclic Graph"],"leetcode:1206":["Linked List","Design"],"leetcode:1220":["Dynamic Programming"],"leetcode:1239":["Array","String","Backtracking","Bit Manipulation"],"leetcode:1249":["String","Stack"],"leetcode:1250":["Array","Math","Number Theory","Bézout's Lemma","Euclidean Algorithm","Greatest Common Divisor","Extended Euclidean Algorithm"],"leetcode:1263":["Array","Breadth-First Search","Heap (Priority Queue)","Matrix"],"leetcode:1268":["Array","String","Binary Search","Trie","Sorting","Heap (Priority Queue)"],"leetcode:1277":["Array","Dynamic Programming","Matrix"],"leetcode:1289":["Array","Dynamic Programming","Matrix"],"leetcode:1290":["Linked List","Math"],"leetcode:1293":["Array","Breadth-First Search","Matrix"],"leetcode:1297":["Hash Table","String","Sliding Window"],"leetcode:1310":["Array","Bit Manipulation","Prefix Sum"],"leetcode:1316":["String","Trie","Rolling Hash","Suffix Array","Hash Function","Suffix Automaton","Suffix Tree"],"leetcode:1319":["Depth-First Search","Breadth-First Search","Union-Find","Graph Theory"],"leetcode:1334":["Dynamic Programming","Graph Theory","Shortest Path","Dijkstra's Algorithm","Bellman–Ford Algorithm","Floyd–Warshall Algorithm"],"leetcode:1335":["Array","Dynamic Programming"],"leetcode:1354":["Array","Heap (Priority Queue)"],"leetcode:1359":["Math","Dynamic Programming","Combinatorics"],"leetcode:1372":["Dynamic Programming","Tree","Depth-First Search","Binary Tree","DP on Trees"],"leetcode:1373":["Dynamic Programming","Tree","Depth-First Search","Binary Search Tree","Binary Tree","DP on Trees"],"leetcode:1382":["Divide and Conquer","Greedy","Tree","Depth-First Search","Binary Search Tree","Binary Tree"],"leetcode:1383":["Array","Greedy","Sorting","Heap (Priority Queue)"],"leetcode:1392":["String","Rolling Hash","String Matching","Hash Function","Z Algorithm","Knuth–Morris–Pratt Algorithm"],"leetcode:1397":["String","Dynamic Programming","String Matching"],"leetcode:1401":["Math","Geometry"],"leetcode:1425":["Array","Dynamic Programming","Queue","Sliding Window","Heap (Priority Queue)","Monotonic Queue"],"leetcode:1434":["Array","Dynamic Programming","Bit Manipulation","Bitmask","Bipartite Graph","Matching (Graph)","Perfect Matching"],"leetcode:1438":["Array","Queue","Sliding Window","Heap (Priority Queue)","Ordered Set","Monotonic Queue"],"leetcode:1442":["Array","Hash Table","Math","Bit Manipulation","Prefix Sum"],"leetcode:1456":["String","Sliding Window"],"leetcode:1457":["Bit Manipulation","Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:1462":["Depth-First Search","Breadth-First Search","Graph Theory","Topological Sort"],"leetcode:1472":["Array","Linked List","Stack","Design","Doubly-Linked List","Data Stream"],"leetcode:1475":["Array","Stack","Monotonic Stack"],"leetcode:1478":["Array","Math","Dynamic Programming","Sorting"],"leetcode:1480":["Array","Prefix Sum"],"leetcode:1483":["Binary Search","Dynamic Programming","Bit Manipulation","Tree","Depth-First Search","Breadth-First Search","Design","Binary Lifting"],"leetcode:1489":["Union-Find","Graph Theory","Sorting","Minimum Spanning Tree","Strongly Connected Component","Prim's Algorithm","Kruskal's Algorithm","Borůvka's Algorithm"],"leetcode:1492":["Math","Number Theory","Prime Factorization"],"leetcode:1494":["Dynamic Programming","Bit Manipulation","Graph Theory","Bitmask","Directed Acyclic Graph"],"leetcode:1497":["Array","Hash Table","Counting"],"leetcode:1499":["Array","Queue","Sliding Window","Heap (Priority Queue)","Monotonic Queue"],"leetcode:1514":["Array","Graph Theory","Heap (Priority Queue)","Shortest Path","Dijkstra's Algorithm"],"leetcode:1521":["Array","Binary Search","Bit Manipulation","Segment Tree","Sparse Table"],"leetcode:1544":["String","Stack"],"leetcode:1545":["String","Recursion","Simulation"],"leetcode:1547":["Array","Dynamic Programming","Sorting"],"leetcode:1559":["Array","Depth-First Search","Breadth-First Search","Union-Find","Matrix"],"leetcode:1567":["Array","Dynamic Programming","Greedy"],"leetcode:1569":["Array","Math","Divide and Conquer","Dynamic Programming","Tree","Union-Find","Binary Search Tree","Memoization","Combinatorics","Binary Tree","Fermat's Little Theorem"],"leetcode:1579":["Union-Find","Graph Theory"],"leetcode:1584":["Array","Union-Find","Graph Theory","Minimum Spanning Tree","Prim's Algorithm","Kruskal's Algorithm","Borůvka's Algorithm"],"leetcode:1610":["Array","Math","Geometry","Sliding Window","Sorting"],"leetcode:1611":["Math","Dynamic Programming","Bit Manipulation","Recursion","Memoization"],"leetcode:1616":["Two Pointers","String"],"leetcode:1627":["Array","Math","Union-Find","Number Theory"],"leetcode:1631":["Array","Binary Search","Depth-First Search","Breadth-First Search","Union-Find","Heap (Priority Queue)","Matrix","Dijkstra's Algorithm"],"leetcode:1636":["Array","Hash Table","Sorting"],"leetcode:1642":["Array","Greedy","Heap (Priority Queue)"],"leetcode:1644":["Tree","Depth-First Search","Binary Tree","Binary Lifting","Lowest Common Ancestor"],"leetcode:1649":["Array","Binary Search","Divide and Conquer","Binary Indexed Tree","Segment Tree","Merge Sort","Ordered Set"],"leetcode:1650":["Hash Table","Two Pointers","Tree","Binary Tree","Binary Lifting","Lowest Common Ancestor"],"leetcode:1655":["Array","Hash Table","Dynamic Programming","Backtracking","Bit Manipulation","Counting","Bitmask"],"leetcode:1657":["Hash Table","String","Sorting","Counting"],"leetcode:1669":["Linked List"],"leetcode:1670":["Array","Linked List","Design","Queue","Doubly-Linked List","Data Stream"],"leetcode:1671":["Array","Binary Search","Dynamic Programming","Greedy"],"leetcode:1676":["Hash Table","Tree","Depth-First Search","Binary Tree","Binary Lifting","Lowest Common Ancestor"],"leetcode:1696":["Array","Dynamic Programming","Queue","Heap (Priority Queue)","Monotonic Queue"],"leetcode:1697":["Array","Two Pointers","Union-Find","Graph Theory","Sorting"],"leetcode:1700":["Array","Stack","Queue","Simulation"],"leetcode:1707":["Array","Bit Manipulation","Trie"],"leetcode:1721":["Linked List","Two Pointers"],"leetcode:1732":["Array","Prefix Sum"],"leetcode:1735":["Array","Math","Dynamic Programming","Combinatorics","Number Theory","Prime Factorization","Fermat's Little Theorem"],"leetcode:1740":["Hash Table","Tree","Depth-First Search","Breadth-First Search","Binary Tree","Binary Lifting","Lowest Common Ancestor"],"leetcode:1746":["Array","Dynamic Programming"],"leetcode:1749":["Array","Dynamic Programming"],"leetcode:1799":["Array","Math","Dynamic Programming","Backtracking","Bit Manipulation","Number Theory","Bitmask"],"leetcode:1819":["Array","Math","Counting","Number Theory","Euclidean Algorithm","Greatest Common Divisor"],"leetcode:1823":["Array","Math","Recursion","Queue","Simulation"],"leetcode:1857":["Hash Table","String","Dynamic Programming","Graph Theory","Topological Sort","Memoization","Counting","Directed Acyclic Graph"],"leetcode:1866":["Math","Dynamic Programming","Combinatorics"],"leetcode:1879":["Array","Dynamic Programming","Bit Manipulation","Bitmask","Hungarian Algorithm","Bipartite Graph","Successive Shortest Path Algorithm"],"leetcode:1928":["Array","Dynamic Programming","Graph Theory","Dijkstra's Algorithm"],"leetcode:1964":["Array","Binary Search","Binary Indexed Tree","Longest Increasing Subsequence"],"leetcode:1971":["Depth-First Search","Breadth-First Search","Union-Find","Graph Theory"],"leetcode:1976":["Dynamic Programming","Graph Theory","Topological Sort","Shortest Path","Dijkstra's Algorithm"],"leetcode:1981":["Array","Dynamic Programming","Matrix"],"leetcode:2050":["Array","Dynamic Programming","Graph Theory","Topological Sort","Directed Acyclic Graph"],"leetcode:2073":["Array","Queue","Simulation"],"leetcode:2074":["Linked List"],"leetcode:2095":["Linked List","Two Pointers"],"leetcode:2096":["String","Tree","Depth-First Search","Binary Tree","Binary Lifting","Lowest Common Ancestor"],"leetcode:2108":["Array","Two Pointers","String"],"leetcode:2111":["Array","Binary Search","Longest Increasing Subsequence"],"leetcode:2115":["Array","Hash Table","String","Graph Theory","Topological Sort","Directed Acyclic Graph"],"leetcode:2130":["Linked List","Two Pointers","Stack"],"leetcode:2140":["Array","Dynamic Programming"],"leetcode:2152":["Array","Hash Table","Math","Dynamic Programming","Backtracking","Bit Manipulation","Geometry","Bitmask"],"leetcode:2181":["Linked List","Simulation"],"leetcode:2183":["Array","Hash Table","Math","Counting","Number Theory","Euclidean Algorithm","Greatest Common Divisor"],"leetcode:2203":["Graph Theory","Heap (Priority Queue)","Shortest Path"],"leetcode:2213":["Array","String","Segment Tree","Ordered Set"],"leetcode:2223":["String","Binary Search","Rolling Hash","Suffix Array","String Matching","Hash Function","Z Algorithm","Knuth–Morris–Pratt Algorithm"],"leetcode:2246":["Array","String","Tree","Depth-First Search","Graph Theory","Topological Sort"],"leetcode:2270":["Array","Prefix Sum"],"leetcode:2276":["Design","Segment Tree","Ordered Set"],"leetcode:2286":["Binary Search","Design","Binary Indexed Tree","Segment Tree"],"leetcode:2304":["Array","Dynamic Programming","Matrix"],"leetcode:2306":["Array","Hash Table","String","Bit Manipulation","Enumeration"],"leetcode:2316":["Depth-First Search","Breadth-First Search","Union-Find","Graph Theory"],"leetcode:2321":["Array","Dynamic Programming"],"leetcode:2360":["Depth-First Search","Breadth-First Search","Graph Theory","Topological Sort","Kosaraju's Algorithm","Tarjan's SCC Algorithm"],"leetcode:2368":["Array","Hash Table","Tree","Depth-First Search","Breadth-First Search","Union-Find","Graph Theory"],"leetcode:2376":["Math","Dynamic Programming"],"leetcode:2407":["Array","Divide and Conquer","Dynamic Programming","Binary Indexed Tree","Segment Tree","Queue","Monotonic Queue"],"leetcode:2429":["Greedy","Bit Manipulation"],"leetcode:2458":["Array","Tree","Depth-First Search","Breadth-First Search","Binary Tree"],"leetcode:2487":["Linked List","Stack","Recursion","Monotonic Stack"],"leetcode:2507":["Math","Simulation","Number Theory","Prime Factorization","Primality Test","Sieve Theory","Prime Number Sieve"],"leetcode:2509":["Array","Tree","Binary Tree","Binary Lifting","Lowest Common Ancestor"],"leetcode:2521":["Array","Hash Table","Math","Number Theory","Prime Factorization","Euclidean Algorithm","Primality Test","Greatest Common Divisor","Sieve Theory","Prime Number Sieve"],"leetcode:2538":["Array","Dynamic Programming","Tree","Depth-First Search","DP on Trees"],"leetcode:2569":["Array","Segment Tree"],"leetcode:2607":["Array","Math","Greedy","Sorting","Number Theory"],"leetcode:2646":["Array","Dynamic Programming","Tree","Depth-First Search","Graph Theory"],"leetcode:2659":["Array","Binary Search","Greedy","Binary Indexed Tree","Segment Tree","Sorting","Ordered Set"],"leetcode:2699":["Graph Theory","Heap (Priority Queue)","Shortest Path"],"leetcode:2719":["Math","String","Dynamic Programming"],"leetcode:2736":["Array","Binary Search","Stack","Binary Indexed Tree","Segment Tree","Sorting","Monotonic Stack"],"leetcode:2762":["Array","Queue","Sliding Window","Heap (Priority Queue)","Ordered Set","Monotonic Queue"],"leetcode:2801":["String","Dynamic Programming"],"leetcode:2810":["String","Simulation"],"leetcode:2827":["Math","Dynamic Programming"],"leetcode:2915":["Array","Dynamic Programming","Knapsack Problem","0-1 Knapsack"],"leetcode:2926":["Array","Binary Search","Dynamic Programming","Binary Indexed Tree","Segment Tree"],"leetcode:2940":["Array","Binary Search","Stack","Binary Indexed Tree","Segment Tree","Heap (Priority Queue)","Monotonic Stack"],"leetcode:2953":["Hash Table","String","Sliding Window"],"leetcode:2973":["Dynamic Programming","Tree","Depth-First Search","Sorting","Heap (Priority Queue)","DP on Trees"],"leetcode:2999":["Math","String","Dynamic Programming"],"leetcode:3007":["Math","Binary Search","Dynamic Programming","Bit Manipulation"],"leetcode:3008":["Two Pointers","String","Binary Search","Rolling Hash","String Matching","Hash Function","Z Algorithm","Knuth–Morris–Pratt Algorithm","Boyer–Moore String-Search Algorithm"],"leetcode:3031":["String","Rolling Hash","String Matching","Hash Function"],"leetcode:3036":["Array","Rolling Hash","String Matching","Hash Function"],"leetcode:3045":["Array","String","Trie","Rolling Hash","String Matching","Hash Function","Z Algorithm"],"leetcode:3072":["Array","Binary Indexed Tree","Segment Tree","Simulation"],"geeksforgeeks:key-pair5616":["gfg-703092","Arrays","Hash"],"geeksforgeeks:triplet-sum-in-array-1587115621":["gfg-701241","two-pointer-algorithm","Arrays","Hash","Sorting"],"geeksforgeeks:container-with-most-water0535":["gfg-701939","Arrays","Mathematics","two-pointer-algorithm"],"geeksforgeeks:trapping-rain-water-1587115621":["gfg-701211","Arrays","Stack","two-pointer-algorithm"],"geeksforgeeks:remove-duplicate-elements-from-sorted-array":["gfg-700246","two-pointer-algorithm","Arrays"],"geeksforgeeks:subarray-with-given-sum-1587115621":["gfg-701236","Arrays","Prefix Sum","Searching","sliding-window"],"geeksforgeeks:max-sum-subarray-of-size-k5313":["gfg-703836","Prefix Sum","sliding-window"],"geeksforgeeks:smallest-subarray-with-sum-greater-than-x5651":["gfg-702894","Arrays","sliding-window"],"geeksforgeeks:equilibrium-point-1587115620":["gfg-701203","Prefix Sum","Arrays"],"geeksforgeeks:largest-subarray-with-0-sum":["gfg-700254","Arrays","Hash"],"geeksforgeeks:subarray-with-0-sum-1587115621":["gfg-701289","sliding-window","Hash","Map","STL"],"geeksforgeeks:majority-element-1587115620":["gfg-701220","Arrays","Searching","Greedy"],"geeksforgeeks:find-all-four-sum-numbers1732":["gfg-702139","Hash","Sorting","two-pointer-algorithm"],"geeksforgeeks:kadanes-algorithm-1587115620":["gfg-701215","Arrays","Dynamic Programming"],"geeksforgeeks:max-circular-subarray-sum-1587115620":["gfg-701216","Arrays","Kadane"],"geeksforgeeks:maximum-product-subarray3604":["gfg-702919","Arrays","Dynamic Programming"],"geeksforgeeks:search-in-a-rotated-array4618":["gfg-702828","Searching","Divide and Conquer"],"geeksforgeeks:allocate-minimum-number-of-pages0937":["gfg-701723","Searching","Divide and Conquer"],"geeksforgeeks:aggressive-cows":["gfg-712207","Binary Search"],"geeksforgeeks:sort-an-array-of-0s-1s-and-2s4231":["gfg-702382","Arrays","Sorting"],"geeksforgeeks:overlapping-intervals--170633":["gfg-708874","Arrays","Hash","Sorting"],"geeksforgeeks:parenthesis-checker2744":["gfg-701331","Strings","Stack","STL"],"geeksforgeeks:longest-valid-parentheses5657":["gfg-705195","Strings","Dynamic Programming","Stack"],"geeksforgeeks:get-minimum-element-from-stack":["gfg-700278","Stack"],"geeksforgeeks:infix-to-postfix-1587115620":["gfg-701345","Stack"],"geeksforgeeks:evaluation-of-postfix-expression1735":["gfg-701339","Stack"],"geeksforgeeks:the-celebrity-problem":["gfg-700253","Arrays","Stack","two-pointer-algorithm"],"geeksforgeeks:next-larger-element-1587115620":["gfg-701343","Stack"],"geeksforgeeks:stock-span-problem-1587115621":["gfg-701342","Arrays","Stack"],"geeksforgeeks:maximum-rectangular-area-in-a-histogram-1587115620":["gfg-701340","Stack","Divide and Conquer"],"geeksforgeeks:implement-queue-using-array":["gfg-700211","Arrays","Queue"],"geeksforgeeks:stack-using-queue":["gfg-700198","Stack","Queue","Design-Pattern"],"geeksforgeeks:circular-tour-1587115620":["gfg-700285","Greedy"],"geeksforgeeks:first-non-repeating-character-in-a-stream1216":["gfg-705333","Hash","Queue"],"geeksforgeeks:rotten-oranges2536":["gfg-701754","Matrix","Graph","Queue"],"geeksforgeeks:steps-by-knight5927":["gfg-701755","Graph","BFS","Queue"],"geeksforgeeks:maximum-of-all-subarrays-of-size-k3101":["gfg-701349","sliding-window","Arrays","Queue","Deque"],"geeksforgeeks:first-negative-integer-in-every-window-of-size-k3345":["gfg-703375","sliding-window","two-pointer-algorithm","Arrays","Queue"],"geeksforgeeks:reverse-first-k-elements-of-queue":["gfg-700649","Stack","Queue"],"geeksforgeeks:finding-middle-element-in-a-linked-list":["gfg-700171","Linked List","two-pointer-algorithm"],"geeksforgeeks:nth-node-from-end-of-linked-list":["gfg-700170","Linked List"],"geeksforgeeks:add-two-numbers-represented-by-linked-lists":["gfg-700043","Linked List","two-pointer-algorithm"],"geeksforgeeks:intersection-point-in-y-shapped-linked-lists":["gfg-700163","Linked List"],"geeksforgeeks:detect-loop-in-linked-list":["gfg-700099","Linked List","two-pointer-algorithm"],"geeksforgeeks:remove-loop-in-linked-list":["gfg-700332","Linked List","two-pointer-algorithm"],"geeksforgeeks:find-length-of-loop":["gfg-700620","Linked List"],"geeksforgeeks:reverse-a-linked-list":["gfg-700005","Linked List"],"geeksforgeeks:check-if-linked-list-is-pallindrome":["gfg-700391","Linked List","palindrome"],"geeksforgeeks:rotate-a-linked-list":["gfg-700023","Linked List"],"geeksforgeeks:merge-two-sorted-linked-lists":["gfg-700176","Linked List"],"geeksforgeeks:flattening-a-linked-list":["gfg-700192","Linked List"],"geeksforgeeks:sorted-insert-for-circular-linked-list":["gfg-700127","Circular Linked List","Linked List"],"geeksforgeeks:lru-cache":["gfg-700366","Doubly Linked List","Hash","Design-Pattern"],"geeksforgeeks:anagram-1587115620":["gfg-701288","Strings","Hash"],"geeksforgeeks:non-repeating-character-1587115620":["gfg-701322","Hash","Strings"],"geeksforgeeks:isomorphic-strings-1587115620":["gfg-701298","Strings","Hash"],"geeksforgeeks:longest-common-prefix-in-an-array5129":["gfg-703199","Arrays","Strings"],"geeksforgeeks:palindrome-string0817":["gfg-703439","Strings","two-pointer-algorithm"],"geeksforgeeks:reverse-words-in-a-given-string5459":["gfg-701308","Strings"],"geeksforgeeks:longest-palindrome-in-a-string3411":["gfg-703220","Strings","Dynamic Programming","palindrome"],"geeksforgeeks:longest-distinct-characters-in-string5848":["gfg-703205","Strings","two-pointer-algorithm","sliding-window"],"geeksforgeeks:longest-k-unique-characters-substring0853":["gfg-703219","two-pointer-algorithm","Hash","Strings","Map"],"geeksforgeeks:smallest-window-in-a-string-containing-all-the-characters-of-another-string-1587115621":["gfg-701310","sliding-window","Hash","Strings","Binary Search"],"geeksforgeeks:search-pattern0205":["gfg-703119","Strings","Pattern Searching"],"geeksforgeeks:search-pattern-rabin-karp-algorithm--141631":["gfg-706183","Strings","Pattern Searching"],"geeksforgeeks:longest-prefix-suffix2527":["gfg-703402","Strings"],"geeksforgeeks:height-of-binary-tree":["gfg-700164","Tree"],"geeksforgeeks:determine-if-two-trees-are-identical":["gfg-700222","Tree"],"geeksforgeeks:mirror-tree":["gfg-700155","Tree"],"geeksforgeeks:binary-tree-to-dll":["gfg-700144","Linked List","Tree"],"geeksforgeeks:level-order-traversal":["gfg-700511","Tree"],"geeksforgeeks:left-view-of-binary-tree":["gfg-700174","Tree"],"geeksforgeeks:zigzag-tree-traversal":["gfg-700688","Traversal","Tree"],"geeksforgeeks:top-view-of-binary-tree":["gfg-700490","Tree"],"geeksforgeeks:diameter-of-binary-tree":["gfg-700165","Tree"],"geeksforgeeks:maximum-path-sum-from-any-node":["gfg-700611","Tree"],"geeksforgeeks:check-for-balanced-tree":["gfg-700166","Tree"],"geeksforgeeks:burning-tree":["gfg-702131","Tree","BFS"],"geeksforgeeks:lowest-common-ancestor-in-a-binary-tree":["gfg-700221","Tree"],"geeksforgeeks:min-distance-between-two-given-nodes-of-a-binary-tree":["gfg-700224","Tree"],"geeksforgeeks:kth-ancestor-in-a-tree":["gfg-700682","Tree"],"geeksforgeeks:check-for-bst":["gfg-700149","Binary Search Tree","Tree"],"geeksforgeeks:lowest-common-ancestor-in-a-bst":["gfg-700236","Binary Search Tree","Tree"],"geeksforgeeks:largest-bst":["gfg-700351","Binary Search Tree","Tree","Sorting"],"geeksforgeeks:delete-a-node-from-bst":["gfg-700209","Binary Search Tree"],"geeksforgeeks:depth-first-traversal-for-a-graph":["gfg-700203","DFS","Graph"],"geeksforgeeks:find-the-number-of-islands":["gfg-700273","DFS","Graph"],"geeksforgeeks:bfs-traversal-of-graph":["gfg-700217","Graph","BFS"],"geeksforgeeks:word-ladder":["gfg-701841","Graph","BFS"],"geeksforgeeks:detect-cycle-in-an-undirected-graph":["gfg-700219","DFS","Graph","union-find"],"geeksforgeeks:detect-cycle-in-a-directed-graph":["gfg-700218","Graph"],"geeksforgeeks:bipartite-graph":["gfg-700410","DFS","Graph","BFS"],"geeksforgeeks:topological-sort":["gfg-700255","Graph","Topological Sort"],"geeksforgeeks:alien-dictionary":["gfg-700494","Strings","Sorting","Graph"],"geeksforgeeks:course-schedule":["gfg-707516","DFS","Graph","BFS"],"geeksforgeeks:implementing-dijkstra-set-1-adjacency-matrix":["gfg-700334","Graph"],"geeksforgeeks:distance-from-the-source-bellman-ford-algorithm":["gfg-706218","Dynamic Programming","Graph"],"geeksforgeeks:implementing-floyd-warshall2042":["gfg-705716","Dynamic Programming","Graph"],"geeksforgeeks:minimum-spanning-tree":["gfg-700343","Greedy","Graph"],"geeksforgeeks:minimum-spanning-tree-kruskals-algorithm":["gfg-888914","Greedy","Disjoint Set","Graph"],"geeksforgeeks:number-of-provinces":["gfg-706298","DFS","Graph"],"geeksforgeeks:count-ways-to-reach-the-nth-stair-1587115620":["gfg-701418","sliding-window","Dynamic Programming","Mathematics"],"geeksforgeeks:stickler-theif-1587115621":["gfg-701417","Arrays","Dynamic Programming"],"geeksforgeeks:word-break1352":["gfg-702073","Dynamic Programming"],"geeksforgeeks:unique-paths-in-a-grid--170647":["gfg-713969","Dynamic Programming","Matrix"],"geeksforgeeks:minimum-cost-path3833":["gfg-701746","Graph","Dynamic Programming","Heap"],"geeksforgeeks:longest-increasing-path-in-a-matrix":["gfg-706338","Dynamic Programming"],"geeksforgeeks:0-1-knapsack-problem0945":["gfg-701431","Dynamic Programming"],"geeksforgeeks:subset-sum-problem2014":["gfg-704573","Dynamic Programming","subset"],"geeksforgeeks:coin-change2448":["gfg-704100","Arrays","Dynamic Programming"],"geeksforgeeks:number-of-coins1824":["gfg-704179","Dynamic Programming"],"geeksforgeeks:rod-cutting0840":["gfg-703296","Arrays","Dynamic Programming"],"geeksforgeeks:longest-increasing-subsequence-1587115620":["gfg-701428","Dynamic Programming","Binary Search"],"geeksforgeeks:maximum-sum-increasing-subsequence4749":["gfg-704037","Dynamic Programming"],"geeksforgeeks:longest-common-subsequence-1587115620":["gfg-701429","Dynamic Programming"],"geeksforgeeks:edit-distance3702":["gfg-703912","Strings","Dynamic Programming"],"geeksforgeeks:longest-common-substring1452":["gfg-703201","Strings","Dynamic Programming"],"geeksforgeeks:wildcard-pattern-matching":["gfg-700287","Dynamic Programming","Recursion","Strings"],"geeksforgeeks:matrix-chain-multiplication0303":["gfg-704556","Dynamic Programming","Matrix"],"geeksforgeeks:palindromic-patitioning4845":["gfg-704187","Dynamic Programming"],"geeksforgeeks:egg-dropping-puzzle-1587115620":["gfg-701420","Dynamic Programming"],"geeksforgeeks:boolean-parenthesization5610":["gfg-705175","Dynamic Programming"],"geeksforgeeks:select-nodes--170645":["gfg-713538","Dynamic Programming","DFS","Tree"],"geeksforgeeks:optimal-binary-search-tree2214":["gfg-705657","Dynamic Programming","Binary Search Tree"],"geeksforgeeks:travelling-salesman-problem2732":["gfg-705721","Matrix","Dynamic Programming","Bit Magic","Arrays"],"geeksforgeeks:partition-array-to-k-subsets":["gfg-700403","Dynamic Programming","Backtracking"],"geeksforgeeks:count-of-n-digit-numbers-whose-sum-of-digits-equals-to-given-sum0733":["gfg-704110","Dynamic Programming","Mathematics"],"geeksforgeeks:number-formation3506":["gfg-704178","Dynamic Programming"],"geeksforgeeks:find-median-in-a-stream-1587115620":["gfg-701360","Heap","Design-Pattern","Sorting"],"geeksforgeeks:merge-k-sorted-arrays":["gfg-700450","Arrays","Sorting","Heap"],"geeksforgeeks:merge-k-sorted-linked-lists":["gfg-700265","Linked List","Heap","Merge Sort","two-pointer-algorithm"],"geeksforgeeks:minimum-cost-of-ropes-1587115620":["gfg-701357","Heap"],"geeksforgeeks:trie-insert-and-search0651":["gfg-701748","Trie","Design-Pattern","Advanced Data Structure"],"geeksforgeeks:phone-directory4628":["gfg-705602","Map","Trie","Advanced Data Structure"],"geeksforgeeks:word-boggle4143":["gfg-702105","Recursion","DFS","Graph","Backtracking","Trie","Advanced Data Structure"],"geeksforgeeks:palindrome-pairs":["gfg-706339","Trie","Advanced Data Structure"],"geeksforgeeks:disjoint-set-union-find":["gfg-700539","union-find"],"geeksforgeeks:job-sequencing-problem-1587115620":["gfg-701367","Greedy","Disjoint Set"],"geeksforgeeks:range-minimum-query":["gfg-700229","Segment-Tree","Advanced Data Structure"],"geeksforgeeks:range-sum-queries2353":["gfg-701689","Arrays","Segment-Tree","Advanced Data Structure"],"geeksforgeeks:count-reverse-pairs":["gfg-712345","Binary Search","Segment-Tree","Binary Indexed Tree","Divide and Conquer","Merge Sort","Arrays"],"geeksforgeeks:sum-of-query-ii5310":["gfg-705010","Mathematics","Prefix Sum"],"geeksforgeeks:median-of-2-sorted-arrays-of-different-sizes":["gfg-702044","Arrays","Binary Search"],"geeksforgeeks:quick-sort":["gfg-700151","Divide and Conquer","Sorting"],"geeksforgeeks:merge-sort":["gfg-700150","Divide and Conquer","Sorting"],"geeksforgeeks:inversion-of-array-1587115620":["gfg-701226","Arrays","Divide and Conquer","Sorting"],"geeksforgeeks:tower-of-hanoi-1587115621":["gfg-701190","Recursion"],"geeksforgeeks:josephus-problem":["gfg-700361","Recursion"],"geeksforgeeks:possible-words-from-phone-digits-1587115620":["gfg-701199","Arrays","Strings","Mathematics","Recursion","Backtracking"],"geeksforgeeks:rat-in-a-maze-problem":["gfg-700408","Backtracking"],"geeksforgeeks:n-queen-problem0315":["gfg-705336","Backtracking"],"geeksforgeeks:solve-the-sudoku-1587115621":["gfg-701375","Matrix","Backtracking"],"geeksforgeeks:m-coloring-problem-1587115620":["gfg-701374","Backtracking"],"geeksforgeeks:activity-selection-1587115620":["gfg-701362","Greedy","Heap"],"geeksforgeeks:fractional-knapsack-1587115620":["gfg-701365","Greedy"],"geeksforgeeks:minimum-platforms-1587115620":["gfg-701368","Arrays","Greedy","Sorting","Binary Search"],"geeksforgeeks:huffman-encoding3345":["gfg-705885","Heap","Priority Queue"],"geeksforgeeks:set-bits0143":["gfg-703762","Bit Magic"],"geeksforgeeks:finding-the-numbers0215":["gfg-703807","Bit Magic"],"geeksforgeeks:find-element-occuring-once-when-all-other-are-present-thrice":["gfg-707278","Arrays","Mathematics","Bit Magic"],"geeksforgeeks:missing-number-in-array1416":["gfg-701889","Arrays","Searching","Bit Magic"],"geeksforgeeks:nth-catalan-number0817":["gfg-701751","Dynamic Programming","Mathematics"],"geeksforgeeks:pascal-triangle0652":["gfg-702695","Arrays","Recursion"],"geeksforgeeks:power-of-numbers-1587115620":["gfg-701195","Mathematics","Recursion","Divide and Conquer"],"geeksforgeeks:sieve-of-eratosthenes5242":["gfg-704146","Mathematics","sieve"],"geeksforgeeks:modular-exponentiation-for-large-numbers5537":["gfg-703909","Divide and Conquer","Binary Search","Number Theory","Mathematics","Modular Arithmetic"],"geeksforgeeks:lcm-and-gcd4516":["gfg-703853","Mathematics"],"geeksforgeeks:convex-hull2138":["gfg-705586","Mathematics","Divide and Conquer","Geometric","Algorithms"],"geeksforgeeks:check-if-two-line-segments-intersect0017":["gfg-705344","Mathematics","Geometric"],"geeksforgeeks:a-point-and-a-polygon":["gfg-709246","Mathematics","Geometric"],"geeksforgeeks:range-lcm-queries3348":["gfg-701713","Arrays","Segment-Tree","Advanced Data Structure"],"geeksforgeeks:range-gcd-queries3654":["gfg-701710","Segment-Tree","Advanced Data Structure","Number Theory","Mathematics"],"geeksforgeeks:range-min-max-queries4557":["gfg-701697","Arrays","Segment-Tree","Advanced Data Structure"]};

export const STATIC_RELATED_QUESTIONS: StaticRelationEntry[] = [
  {
    "fromKey": "leetcode:11",
    "toKey": "geeksforgeeks:container-with-most-water0535",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Container With Most Water\"."
  },
  {
    "fromKey": "leetcode:543",
    "toKey": "geeksforgeeks:diameter-of-binary-tree",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Diameter of Binary Tree\"."
  },
  {
    "fromKey": "leetcode:72",
    "toKey": "geeksforgeeks:edit-distance3702",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Edit Distance\"."
  },
  {
    "fromKey": "leetcode:134",
    "toKey": "geeksforgeeks:circular-tour-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Gas Station\"."
  },
  {
    "fromKey": "leetcode:205",
    "toKey": "geeksforgeeks:isomorphic-strings-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Isomorphic Strings\"."
  },
  {
    "fromKey": "leetcode:1143",
    "toKey": "geeksforgeeks:longest-common-subsequence-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Longest Common Subsequence\"."
  },
  {
    "fromKey": "leetcode:300",
    "toKey": "geeksforgeeks:longest-increasing-subsequence-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Longest Increasing Subsequence\"."
  },
  {
    "fromKey": "leetcode:146",
    "toKey": "geeksforgeeks:lru-cache",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"LRU Cache\"."
  },
  {
    "fromKey": "leetcode:152",
    "toKey": "geeksforgeeks:maximum-product-subarray3604",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Maximum Product Subarray\"."
  },
  {
    "fromKey": "leetcode:234",
    "toKey": "geeksforgeeks:check-if-linked-list-is-pallindrome",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Palindrome Linked List\"."
  },
  {
    "fromKey": "leetcode:336",
    "toKey": "geeksforgeeks:palindrome-pairs",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Palindrome Pairs\"."
  },
  {
    "fromKey": "leetcode:416",
    "toKey": "geeksforgeeks:subset-sum-problem2014",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Partition Equal Subset Sum\"."
  },
  {
    "fromKey": "leetcode:206",
    "toKey": "geeksforgeeks:reverse-a-linked-list",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Reverse Linked List\"."
  },
  {
    "fromKey": "leetcode:33",
    "toKey": "geeksforgeeks:search-in-a-rotated-array4618",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Search in Rotated Sorted Array\"."
  },
  {
    "fromKey": "leetcode:42",
    "toKey": "geeksforgeeks:trapping-rain-water-1587115621",
    "relationshipType": "exact_equivalent",
    "notes": "Exact cross-platform counterpart of GFG \"Trapping Rain Water\"."
  },
  {
    "fromKey": "leetcode:1",
    "toKey": "geeksforgeeks:key-pair5616",
    "relationshipType": "exact_equivalent",
    "notes": "Exact Two Sum pair existence / indices counterpart."
  },
  {
    "fromKey": "leetcode:15",
    "toKey": "geeksforgeeks:triplet-sum-in-array-1587115621",
    "relationshipType": "exact_equivalent",
    "notes": "Same sorted anchor + two-pointer 3Sum formulation."
  },
  {
    "fromKey": "leetcode:18",
    "toKey": "geeksforgeeks:find-all-four-sum-numbers1732",
    "relationshipType": "exact_equivalent",
    "notes": "Exact 4Sum unique quadruple enumeration."
  },
  {
    "fromKey": "leetcode:20",
    "toKey": "geeksforgeeks:parenthesis-checker2744",
    "relationshipType": "exact_equivalent",
    "notes": "Exact balanced delimiter validation problem."
  },
  {
    "fromKey": "leetcode:21",
    "toKey": "geeksforgeeks:merge-two-sorted-linked-lists",
    "relationshipType": "exact_equivalent",
    "notes": "Exact merge of two sorted singly linked lists."
  },
  {
    "fromKey": "leetcode:23",
    "toKey": "geeksforgeeks:merge-k-sorted-linked-lists",
    "relationshipType": "exact_equivalent",
    "notes": "Exact k-way sorted linked list merge."
  },
  {
    "fromKey": "leetcode:26",
    "toKey": "geeksforgeeks:remove-duplicate-elements-from-sorted-array",
    "relationshipType": "exact_equivalent",
    "notes": "Exact in-place deduplication on sorted arrays."
  },
  {
    "fromKey": "leetcode:32",
    "toKey": "geeksforgeeks:longest-valid-parentheses5657",
    "relationshipType": "exact_equivalent",
    "notes": "Exact longest valid parentheses substring length."
  },
  {
    "fromKey": "leetcode:53",
    "toKey": "geeksforgeeks:kadanes-algorithm-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Canonical Maximum Subarray sum (Kadane's Algorithm)."
  },
  {
    "fromKey": "leetcode:56",
    "toKey": "geeksforgeeks:overlapping-intervals--170633",
    "relationshipType": "exact_equivalent",
    "notes": "Exact interval merging problem."
  },
  {
    "fromKey": "leetcode:70",
    "toKey": "geeksforgeeks:count-ways-to-reach-the-nth-stair-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact 1- or 2-step climbing stairs Fibonacci DP."
  },
  {
    "fromKey": "leetcode:75",
    "toKey": "geeksforgeeks:sort-an-array-of-0s-1s-and-2s4231",
    "relationshipType": "exact_equivalent",
    "notes": "Dutch National Flag 0/1/2 three-way partition sort."
  },
  {
    "fromKey": "leetcode:76",
    "toKey": "geeksforgeeks:smallest-window-in-a-string-containing-all-the-characters-of-another-string-1587115621",
    "relationshipType": "exact_equivalent",
    "notes": "Exact minimum covering substring window problem."
  },
  {
    "fromKey": "leetcode:84",
    "toKey": "geeksforgeeks:maximum-rectangular-area-in-a-histogram-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact monotonic stack largest rectangle in histogram."
  },
  {
    "fromKey": "leetcode:98",
    "toKey": "geeksforgeeks:check-for-bst",
    "relationshipType": "exact_equivalent",
    "notes": "Exact Binary Search Tree validation problem."
  },
  {
    "fromKey": "leetcode:100",
    "toKey": "geeksforgeeks:determine-if-two-trees-are-identical",
    "relationshipType": "exact_equivalent",
    "notes": "Exact structural & value equality check for two binary trees."
  },
  {
    "fromKey": "leetcode:102",
    "toKey": "geeksforgeeks:level-order-traversal",
    "relationshipType": "exact_equivalent",
    "notes": "Exact BFS level-order traversal of binary tree."
  },
  {
    "fromKey": "leetcode:103",
    "toKey": "geeksforgeeks:zigzag-tree-traversal",
    "relationshipType": "exact_equivalent",
    "notes": "Exact spiral/zigzag level-order traversal."
  },
  {
    "fromKey": "leetcode:104",
    "toKey": "geeksforgeeks:height-of-binary-tree",
    "relationshipType": "exact_equivalent",
    "notes": "Exact maximum depth / height of binary tree."
  },
  {
    "fromKey": "leetcode:110",
    "toKey": "geeksforgeeks:check-for-balanced-tree",
    "relationshipType": "exact_equivalent",
    "notes": "Exact height-balanced binary tree verification."
  },
  {
    "fromKey": "leetcode:124",
    "toKey": "geeksforgeeks:maximum-path-sum-from-any-node",
    "relationshipType": "exact_equivalent",
    "notes": "Exact maximum node-to-node binary tree path sum."
  },
  {
    "fromKey": "leetcode:132",
    "toKey": "geeksforgeeks:palindromic-patitioning4845",
    "relationshipType": "exact_equivalent",
    "notes": "Exact minimum cuts for palindrome partitioning."
  },
  {
    "fromKey": "leetcode:141",
    "toKey": "geeksforgeeks:detect-loop-in-linked-list",
    "relationshipType": "exact_equivalent",
    "notes": "Exact linked list cycle detection via Floyd pointers."
  },
  {
    "fromKey": "leetcode:155",
    "toKey": "geeksforgeeks:get-minimum-element-from-stack",
    "relationshipType": "exact_equivalent",
    "notes": "Exact O(1) min-tracking stack design."
  },
  {
    "fromKey": "leetcode:200",
    "toKey": "geeksforgeeks:find-the-number-of-islands",
    "relationshipType": "exact_equivalent",
    "notes": "Classic connected grid components island count."
  },
  {
    "fromKey": "leetcode:208",
    "toKey": "geeksforgeeks:trie-insert-and-search0651",
    "relationshipType": "exact_equivalent",
    "notes": "Exact Prefix Tree / Trie insert, search, startsWith."
  },
  {
    "fromKey": "leetcode:210",
    "toKey": "geeksforgeeks:course-schedule",
    "relationshipType": "exact_equivalent",
    "notes": "Exact topological course ordering problem."
  },
  {
    "fromKey": "leetcode:226",
    "toKey": "geeksforgeeks:mirror-tree",
    "relationshipType": "exact_equivalent",
    "notes": "Exact binary tree inversion / mirror transformation."
  },
  {
    "fromKey": "leetcode:235",
    "toKey": "geeksforgeeks:lowest-common-ancestor-in-a-bst",
    "relationshipType": "exact_equivalent",
    "notes": "Exact BST Lowest Common Ancestor problem."
  },
  {
    "fromKey": "leetcode:236",
    "toKey": "geeksforgeeks:lowest-common-ancestor-in-a-binary-tree",
    "relationshipType": "exact_equivalent",
    "notes": "Exact Binary Tree Lowest Common Ancestor problem."
  },
  {
    "fromKey": "leetcode:239",
    "toKey": "geeksforgeeks:maximum-of-all-subarrays-of-size-k3101",
    "relationshipType": "exact_equivalent",
    "notes": "Exact monotonic deque sliding window maximum."
  },
  {
    "fromKey": "leetcode:242",
    "toKey": "geeksforgeeks:anagram-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact valid anagram check."
  },
  {
    "fromKey": "leetcode:295",
    "toKey": "geeksforgeeks:find-median-in-a-stream-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact two-heap streaming median problem."
  },
  {
    "fromKey": "leetcode:322",
    "toKey": "geeksforgeeks:number-of-coins1824",
    "relationshipType": "exact_equivalent",
    "notes": "Exact minimum coin count change DP."
  },
  {
    "fromKey": "leetcode:450",
    "toKey": "geeksforgeeks:delete-a-node-from-bst",
    "relationshipType": "exact_equivalent",
    "notes": "Exact BST node deletion operation."
  },
  {
    "fromKey": "leetcode:518",
    "toKey": "geeksforgeeks:coin-change2448",
    "relationshipType": "exact_equivalent",
    "notes": "Exact count-of-ways coin change DP."
  },
  {
    "fromKey": "leetcode:547",
    "toKey": "geeksforgeeks:number-of-provinces",
    "relationshipType": "exact_equivalent",
    "notes": "Exact connected components count in adjacency graph."
  },
  {
    "fromKey": "leetcode:708",
    "toKey": "geeksforgeeks:sorted-insert-for-circular-linked-list",
    "relationshipType": "exact_equivalent",
    "notes": "Free GFG equivalent for locked LC #708 Insert into a Sorted Circular Linked List."
  },
  {
    "fromKey": "leetcode:785",
    "toKey": "geeksforgeeks:bipartite-graph",
    "relationshipType": "exact_equivalent",
    "notes": "Exact graph 2-colorability / bipartite verification."
  },
  {
    "fromKey": "leetcode:876",
    "toKey": "geeksforgeeks:finding-middle-element-in-a-linked-list",
    "relationshipType": "exact_equivalent",
    "notes": "Exact slow/fast midpoint in linked list."
  },
  {
    "fromKey": "leetcode:918",
    "toKey": "geeksforgeeks:max-circular-subarray-sum-1587115620",
    "relationshipType": "exact_equivalent",
    "notes": "Exact maximum wrap-around circular subarray sum."
  },
  {
    "fromKey": "leetcode:994",
    "toKey": "geeksforgeeks:rotten-oranges2536",
    "relationshipType": "exact_equivalent",
    "notes": "Exact multi-source grid BFS rotting oranges problem."
  },
  {
    "fromKey": "leetcode:1483",
    "toKey": "geeksforgeeks:kth-ancestor-in-a-tree",
    "relationshipType": "exact_equivalent",
    "notes": "Exact kth tree ancestor query problem."
  },
  {
    "fromKey": "leetcode:1740",
    "toKey": "geeksforgeeks:min-distance-between-two-given-nodes-of-a-binary-tree",
    "relationshipType": "exact_equivalent",
    "notes": "Free GFG equivalent for locked LC #1740 Find Distance in a Binary Tree."
  },
  {
    "fromKey": "leetcode:2",
    "toKey": "geeksforgeeks:add-two-numbers-represented-by-linked-lists",
    "relationshipType": "exact_equivalent",
    "notes": "Exact linked list digit-by-digit addition counterpart."
  },
  {
    "fromKey": "leetcode:493",
    "toKey": "geeksforgeeks:count-reverse-pairs",
    "relationshipType": "exact_equivalent",
    "notes": "Exact Merge Sort / BIT significant reverse pairs counting."
  },
  {
    "fromKey": "leetcode:698",
    "toKey": "geeksforgeeks:partition-array-to-k-subsets",
    "relationshipType": "exact_equivalent",
    "notes": "Exact k equal-sum subset partitioning counterpart."
  },
  {
    "fromKey": "leetcode:1644",
    "toKey": "geeksforgeeks:lowest-common-ancestor-in-a-binary-tree",
    "relationshipType": "related_variation",
    "notes": "Free GFG Binary Tree LCA alternative; LC #1644 requires verifying both target nodes exist in the tree."
  },
  {
    "fromKey": "leetcode:1650",
    "toKey": "geeksforgeeks:lowest-common-ancestor-in-a-binary-tree",
    "relationshipType": "related_variation",
    "notes": "Free GFG Binary Tree LCA core; LC #1650 provides parent pointers instead of the root."
  },
  {
    "fromKey": "leetcode:1676",
    "toKey": "geeksforgeeks:lowest-common-ancestor-in-a-binary-tree",
    "relationshipType": "related_variation",
    "notes": "Free GFG Binary Tree LCA foundation; generalize base-case lookup across a target set."
  },
  {
    "fromKey": "leetcode:1746",
    "toKey": "leetcode:53",
    "relationshipType": "related_variation",
    "notes": "2-state Kadane DP variation extending Maximum Subarray to allow squaring one element."
  },
  {
    "fromKey": "leetcode:1746",
    "toKey": "geeksforgeeks:kadanes-algorithm-1587115620",
    "relationshipType": "related_variation",
    "notes": "Free GFG Kadane base pattern extended by LC #1746's single-squaring state."
  },
  {
    "fromKey": "leetcode:2152",
    "toKey": "geeksforgeeks:check-if-two-line-segments-intersect0017",
    "relationshipType": "similar_concept",
    "notes": "Free GFG 2D geometry orientation prerequisite for collinearity checks."
  },
  {
    "fromKey": "leetcode:496",
    "toKey": "geeksforgeeks:next-larger-element-1587115620",
    "relationshipType": "similar_concept",
    "notes": "Next Greater Element mapped onto query subset lookup."
  },
  {
    "fromKey": "leetcode:503",
    "toKey": "geeksforgeeks:next-larger-element-1587115620",
    "relationshipType": "related_variation",
    "notes": "Circular array extension of Next Greater Element using 2*n sweep."
  },
  {
    "fromKey": "leetcode:684",
    "toKey": "geeksforgeeks:detect-cycle-in-an-undirected-graph",
    "relationshipType": "similar_concept",
    "notes": "Union-Find cycle detection applied to identifying the final redundant tree edge."
  },
  {
    "fromKey": "leetcode:167",
    "toKey": "leetcode:1",
    "relationshipType": "similar_concept",
    "notes": "Sorted array Two Sum specialization allowing O(1) converging pointers."
  },
  {
    "fromKey": "leetcode:167",
    "toKey": "geeksforgeeks:key-pair5616",
    "relationshipType": "similar_concept",
    "notes": "Free GFG Two Sum pair existence counterpart."
  },
  {
    "fromKey": "leetcode:912",
    "toKey": "geeksforgeeks:merge-sort",
    "relationshipType": "exact_equivalent",
    "notes": "General O(n log n) comparison sorting."
  },
  {
    "fromKey": "leetcode:148",
    "toKey": "geeksforgeeks:sort-a-linked-list",
    "relationshipType": "exact_equivalent",
    "notes": "O(n log n) Merge Sort on singly linked list."
  },
  {
    "fromKey": "leetcode:215",
    "toKey": "geeksforgeeks:k-largest-elements4206",
    "relationshipType": "similar_concept",
    "notes": "Heap / quickselect top-k order statistics counterpart."
  }
];
