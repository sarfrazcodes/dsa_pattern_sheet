export interface GraphConceptDef {
  num: number;
  term: string;
  explanation: string;
}

export const GRAPH_FUNDAMENTAL_CONCEPTS: GraphConceptDef[] = [
  { num: 1, term: "What is a Graph?", explanation: "A non-linear structure G = (V, E) modeling entities (vertices) and pairwise relationships (edges)." },
  { num: 2, term: "Vertices and Edges", explanation: "Vertices V are nodes (|V| = n); edges E are pairs (u, v) connecting them (|E| = m)." },
  { num: 3, term: "Directed Graph", explanation: "Edges have direction (u → v); an edge from u to v does not imply v to u." },
  { num: 4, term: "Undirected Graph", explanation: "Edges are symmetric {u, v}; traversal works in both directions." },
  { num: 5, term: "Weighted Graph", explanation: "Each edge carries a numerical cost, distance, or capacity w(u, v)." },
  { num: 6, term: "Unweighted Graph", explanation: "Every edge has uniform cost 1; shortest path equals minimum edge count." },
  { num: 7, term: "Connected Graph", explanation: "In an undirected graph, a path exists between every pair of vertices." },
  { num: 8, term: "Disconnected Graph", explanation: "Contains two or more isolated connected components with no edges between them." },
  { num: 9, term: "Cyclic Graph", explanation: "Contains at least one non-empty closed walk returning to its starting vertex." },
  { num: 10, term: "Acyclic Graph", explanation: "Contains zero cycles (e.g., trees, forests, and DAGs)." },
  { num: 11, term: "Directed Acyclic Graph (DAG)", explanation: "A directed graph with no directed cycles; admits a valid topological ordering." },
  { num: 12, term: "Degree of a Vertex", explanation: "Number of edges incident on a vertex in an undirected graph (sum of degrees = 2|E|)." },
  { num: 13, term: "In-degree", explanation: "Number of incoming directed edges (u → v) entering vertex v." },
  { num: 14, term: "Out-degree", explanation: "Number of outgoing directed edges (v → w) leaving vertex v." },
  { num: 15, term: "Self-loops", explanation: "An edge (u, u) whose start and end vertex are identical." },
  { num: 16, term: "Parallel Edges", explanation: "Two or more distinct edges connecting the same pair of vertices (multigraph)." },
  { num: 17, term: "Connected Components", explanation: "Maximal subgraphs in which every pair of vertices is mutually reachable." },
  { num: 18, term: "Paths", explanation: "A sequence of vertices v₀, v₁, …, vₖ where each (vᵢ, vᵢ₊₁) ∈ E." },
  { num: 19, term: "Simple Paths", explanation: "A path in which no vertex is visited more than once." },
  { num: 20, term: "Cycles", explanation: "A path of length ≥ 1 (or ≥ 3 in simple undirected graphs) starting and ending at the same vertex." },
  { num: 21, term: "Trees as Graphs", explanation: "A connected, acyclic undirected graph on n vertices with exactly n − 1 edges." },
  { num: 22, term: "Complete Graphs", explanation: "Every pair of distinct vertices is connected by an edge (|E| = n(n − 1) / 2)." },
  { num: 23, term: "Sparse Graphs", explanation: "|E| = O(|V|) or |E| ≪ |V|²; typical in grids, road networks, and CP." },
  { num: 24, term: "Dense Graphs", explanation: "|E| ≈ |V|²; adjacency matrices or Prim's O(V²) shine here." },
  { num: 25, term: "0-based vs 1-based Indexing", explanation: "LeetCode uses 0..n−1; Codeforces uses 1..n (allocate adj(n + 1) to avoid index shifts)." },
];

export const GRAPH_REPRESENTATIONS = [
  {
    name: "Adjacency Matrix",
    memory: "O(V²)",
    edgeCheck: "O(1)",
    iterateNeighbors: "O(V)",
    whenToUse: "Dense graphs, V ≤ 500, Floyd-Warshall all-pairs, or instant O(1) edge existence checks.",
    cpp: `vector<vector<int>> adj(n,\n    vector<int>(n, 0));`,
  },
  {
    name: "Adjacency List",
    memory: "O(V + E)",
    edgeCheck: "O(deg(u))",
    iterateNeighbors: "O(deg(u))",
    whenToUse: "Standard for sparse graphs (V up to 10⁵), DFS, BFS, Cycle Detection, and Topological Sort.",
    cpp: `vector<vector<int>> adj(n);\n\nadj[u].push_back(v);\nadj[v].push_back(u);`,
  },
  {
    name: "Weighted Adjacency List",
    memory: "O(V + E)",
    edgeCheck: "O(deg(u))",
    iterateNeighbors: "O(deg(u))",
    whenToUse: "Dijkstra, Prim's MST, and weighted DAG shortest paths storing {neighbor, weight}.",
    cpp: `vector<vector<pair<int,int>>> adj(n);\n\nadj[u].push_back({v, weight});\nadj[v].push_back({u, weight});`,
  },
];

export const SHORTEST_PATH_COMPARISON = [
  { algorithm: "BFS", useCase: "Unweighted graph (all edge weights = 1)", complexity: "O(V + E)" },
  { algorithm: "0-1 BFS", useCase: "Edge weights strictly 0 or 1 (deque)", complexity: "O(V + E)" },
  { algorithm: "Dijkstra", useCase: "Non-negative edge weights (min-heap)", complexity: "O((V + E) log V)" },
  { algorithm: "Bellman-Ford", useCase: "Negative edge weights / negative cycle / k-stop limits", complexity: "O(V × E)" },
  { algorithm: "Floyd-Warshall", useCase: "All-pairs shortest paths (V ≤ 400)", complexity: "O(V³)" },
  { algorithm: "DAG Shortest Path", useCase: "Directed Acyclic Graph (any weights, 1 topo pass)", complexity: "O(V + E)" },
];
