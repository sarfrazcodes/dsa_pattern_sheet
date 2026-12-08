"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

interface GraphNodePos {
  id: number;
  label: string;
  x: number;
  y: number;
}

interface GraphEdgeDef {
  u: number;
  v: number;
  weight?: number;
  directed?: boolean;
}

interface GraphFrame {
  caption: string;
  activeNode?: number;
  visited?: number[];
  highlightEdges?: Array<[number, number]>;
  backEdge?: [number, number];
  nodeColors?: Record<number, "0" | "1" | "grey" | "black">;
  nodeBadges?: Record<number, string>;
  stateRows: Array<{ label: string; value: string }>;
}

const BASE_NODES: GraphNodePos[] = [
  { id: 0, label: "0", x: 70, y: 110 },
  { id: 1, label: "1", x: 175, y: 45 },
  { id: 2, label: "2", x: 175, y: 175 },
  { id: 3, label: "3", x: 295, y: 45 },
  { id: 4, label: "4", x: 295, y: 175 },
  { id: 5, label: "5", x: 395, y: 110 },
];

function buildDfsFrames(): { nodes: GraphNodePos[]; edges: GraphEdgeDef[]; frames: GraphFrame[] } {
  const edges: GraphEdgeDef[] = [
    { u: 0, v: 1 },
    { u: 0, v: 2 },
    { u: 1, v: 3 },
    { u: 2, v: 4 },
    { u: 4, v: 5 },
  ];
  const frames: GraphFrame[] = [
    {
      caption: "Start DFS(0): mark 0 visited and push onto recursion stack.",
      activeNode: 0,
      visited: [0],
      stateRows: [
        { label: "Stack", value: "[0]" },
        { label: "Visited", value: "{0}" },
        { label: "DFS Order", value: "0" },
      ],
    },
    {
      caption: "Explore first neighbor 1 of 0. Mark 1 visited.",
      activeNode: 1,
      visited: [0, 1],
      highlightEdges: [[0, 1]],
      stateRows: [
        { label: "Stack", value: "[0, 1]" },
        { label: "Visited", value: "{0, 1}" },
        { label: "DFS Order", value: "0 → 1" },
      ],
    },
    {
      caption: "Explore deeper to neighbor 3 of 1. No unvisited neighbors left at 3.",
      activeNode: 3,
      visited: [0, 1, 3],
      highlightEdges: [[0, 1], [1, 3]],
      stateRows: [
        { label: "Stack", value: "[0, 1, 3]" },
        { label: "Visited", value: "{0, 1, 3}" },
        { label: "DFS Order", value: "0 → 1 → 3" },
      ],
    },
    {
      caption: "Backtrack from 3 → 1 → 0. Now explore unvisited neighbor 2 of 0.",
      activeNode: 2,
      visited: [0, 1, 3, 2],
      highlightEdges: [[0, 2]],
      stateRows: [
        { label: "Stack", value: "[0, 2]" },
        { label: "Visited", value: "{0, 1, 2, 3}" },
        { label: "DFS Order", value: "0 → 1 → 3 → 2" },
      ],
    },
    {
      caption: "Descend 2 → 4 → 5. All reachable vertices in this component visited!",
      activeNode: 5,
      visited: [0, 1, 3, 2, 4, 5],
      highlightEdges: [[0, 2], [2, 4], [4, 5]],
      stateRows: [
        { label: "Stack", value: "[0, 2, 4, 5]" },
        { label: "Visited", value: "{0, 1, 2, 3, 4, 5}" },
        { label: "DFS Order", value: "0 → 1 → 3 → 2 → 4 → 5" },
      ],
    },
  ];
  return { nodes: BASE_NODES, edges, frames };
}

function buildBfsFrames(): { nodes: GraphNodePos[]; edges: GraphEdgeDef[]; frames: GraphFrame[] } {
  const edges: GraphEdgeDef[] = [
    { u: 0, v: 1 },
    { u: 0, v: 2 },
    { u: 1, v: 3 },
    { u: 2, v: 3 },
    { u: 2, v: 4 },
    { u: 3, v: 5 },
    { u: 4, v: 5 },
  ];
  const frames: GraphFrame[] = [
    {
      caption: "Seed BFS at source 0: dist[0] = 0, push 0 into FIFO queue.",
      activeNode: 0,
      visited: [0],
      nodeBadges: { 0: "d=0" },
      stateRows: [
        { label: "Queue", value: "[0]" },
        { label: "Level", value: "0" },
        { label: "dist[]", value: "[0, -1, -1, -1, -1, -1]" },
        { label: "parent[]", value: "[-1, -1, -1, -1, -1, -1]" },
      ],
    },
    {
      caption: "Pop 0: mark & enqueue neighbors 1 and 2 at distance 1 (enqueue-time marking!).",
      activeNode: 0,
      visited: [0, 1, 2],
      highlightEdges: [[0, 1], [0, 2]],
      nodeBadges: { 0: "d=0", 1: "d=1", 2: "d=1" },
      stateRows: [
        { label: "Queue", value: "[1, 2]" },
        { label: "Level", value: "1" },
        { label: "dist[]", value: "[0, 1, 1, -1, -1, -1]" },
        { label: "parent[]", value: "[-1, 0, 0, -1, -1, -1]" },
      ],
    },
    {
      caption: "Pop 1: enqueue 3 (d=2, parent=1). Pop 2: 3 is already visited, enqueue 4 (d=2, parent=2).",
      activeNode: 2,
      visited: [0, 1, 2, 3, 4],
      highlightEdges: [[1, 3], [2, 4]],
      nodeBadges: { 0: "d=0", 1: "d=1", 2: "d=1", 3: "d=2", 4: "d=2" },
      stateRows: [
        { label: "Queue", value: "[3, 4]" },
        { label: "Level", value: "2" },
        { label: "dist[]", value: "[0, 1, 1, 2, 2, -1]" },
        { label: "parent[]", value: "[-1, 0, 0, 1, 2, -1]" },
      ],
    },
    {
      caption: "Pop 3: enqueue 5 (d=3, parent=3). Shortest path 0 → 1 → 3 → 5 = 3 edges.",
      activeNode: 5,
      visited: [0, 1, 2, 3, 4, 5],
      highlightEdges: [[0, 1], [1, 3], [3, 5]],
      nodeBadges: { 0: "d=0", 1: "d=1", 2: "d=1", 3: "d=2", 4: "d=2", 5: "d=3" },
      stateRows: [
        { label: "Queue", value: "[5]" },
        { label: "Level", value: "3" },
        { label: "dist[]", value: "[0, 1, 1, 2, 2, 3]" },
        { label: "Shortest Path", value: "0 → 1 → 3 → 5" },
      ],
    },
  ];
  return { nodes: BASE_NODES, edges, frames };
}

function buildCycleBipartiteFrames(mode: "cycle" | "bipartite"): {
  nodes: GraphNodePos[];
  edges: GraphEdgeDef[];
  frames: GraphFrame[];
} {
  if (mode === "cycle") {
    const nodes = BASE_NODES.slice(0, 4);
    const edges: GraphEdgeDef[] = [
      { u: 0, v: 1, directed: true },
      { u: 1, v: 3, directed: true },
      { u: 3, v: 2, directed: true },
      { u: 2, v: 1, directed: true },
    ];
    return {
      nodes,
      edges,
      frames: [
        {
          caption: "3-Color Directed DFS: 0=Unvisited, Grey=In Stack (1), Black=Done (2). Start at 0.",
          activeNode: 0,
          nodeColors: { 0: "grey" },
          stateRows: [
            { label: "States", value: "0:Grey, 1:Unv, 2:Unv, 3:Unv" },
            { label: "Result", value: "Exploring..." },
          ],
        },
        {
          caption: "Traverse 0 → 1 → 3 → 2; all four are Grey (active on recursion stack).",
          activeNode: 2,
          highlightEdges: [[0, 1], [1, 3], [3, 2]],
          nodeColors: { 0: "grey", 1: "grey", 3: "grey", 2: "grey" },
          stateRows: [
            { label: "States", value: "0:Grey, 1:Grey, 2:Grey, 3:Grey" },
            { label: "Result", value: "Checking outgoing from 2..." },
          ],
        },
        {
          caption: "Edge 2 → 1 hits a Grey node (state = 1)! Back edge detected → Directed Cycle confirmed.",
          activeNode: 2,
          backEdge: [2, 1],
          nodeColors: { 0: "grey", 1: "grey", 3: "grey", 2: "grey" },
          stateRows: [
            { label: "Back Edge", value: "2 → 1 (target is Grey!)" },
            { label: "Result", value: "CYCLE DETECTED (1 → 3 → 2 → 1)" },
          ],
        },
      ],
    };
  }

  const nodes = BASE_NODES.slice(0, 4);
  const edges: GraphEdgeDef[] = [
    { u: 0, v: 1 },
    { u: 1, v: 2 },
    { u: 2, v: 0 },
    { u: 1, v: 3 },
  ];
  return {
    nodes,
    edges,
    frames: [
      {
        caption: "2-Coloring Bipartite Check: color start node 0 with Color A (0).",
        activeNode: 0,
        nodeColors: { 0: "0" },
        stateRows: [
          { label: "Colors", value: "0:A, 1:-, 2:-, 3:-" },
          { label: "Status", value: "Consistent so far" },
        ],
      },
      {
        caption: "Color neighbors of 0: node 1 gets Color B (1), node 2 gets Color B (1).",
        activeNode: 1,
        highlightEdges: [[0, 1], [0, 2]],
        nodeColors: { 0: "0", 1: "1", 2: "1" },
        stateRows: [
          { label: "Colors", value: "0:A, 1:B, 2:B, 3:-" },
          { label: "Status", value: "Inspecting edge (1, 2)..." },
        ],
      },
      {
        caption: "Edge (1, 2) connects two Color B nodes! Odd cycle 0-1-2-0 → NOT Bipartite.",
        activeNode: 2,
        backEdge: [1, 2],
        nodeColors: { 0: "0", 1: "1", 2: "1" },
        stateRows: [
          { label: "Conflict", value: "color[1] == color[2] == B" },
          { label: "Result", value: "NOT BIPARTITE (Odd Cycle)" },
        ],
      },
    ],
  };
}

function buildTopoFrames(): { nodes: GraphNodePos[]; edges: GraphEdgeDef[]; frames: GraphFrame[] } {
  const edges: GraphEdgeDef[] = [
    { u: 0, v: 1, directed: true },
    { u: 0, v: 2, directed: true },
    { u: 1, v: 3, directed: true },
    { u: 2, v: 3, directed: true },
    { u: 3, v: 5, directed: true },
    { u: 4, v: 5, directed: true },
  ];
  const frames: GraphFrame[] = [
    {
      caption: "Compute indegrees: 0 and 4 have indegree 0 → enqueue [0, 4].",
      visited: [],
      nodeBadges: { 0: "in:0", 1: "in:1", 2: "in:1", 3: "in:2", 4: "in:0", 5: "in:2" },
      stateRows: [
        { label: "Queue", value: "[0, 4]" },
        { label: "Order", value: "[]" },
      ],
    },
    {
      caption: "Pop 0: decrement indeg[1]→0, indeg[2]→0. Enqueue 1 and 2.",
      activeNode: 0,
      visited: [0],
      nodeBadges: { 0: "done", 1: "in:0", 2: "in:0", 3: "in:2", 4: "in:0", 5: "in:2" },
      stateRows: [
        { label: "Queue", value: "[4, 1, 2]" },
        { label: "Order", value: "[0]" },
      ],
    },
    {
      caption: "Pop 4 (indeg[5]→1), then pop 1 and 2 (indeg[3]→0 → enqueue 3).",
      activeNode: 2,
      visited: [0, 4, 1, 2],
      nodeBadges: { 0: "done", 1: "done", 2: "done", 3: "in:0", 4: "done", 5: "in:1" },
      stateRows: [
        { label: "Queue", value: "[3]" },
        { label: "Order", value: "[0, 4, 1, 2]" },
      ],
    },
    {
      caption: "Pop 3 (indeg[5]→0 → enqueue 5), then pop 5. All 6 nodes processed → Valid DAG!",
      activeNode: 5,
      visited: [0, 4, 1, 2, 3, 5],
      nodeBadges: { 0: "done", 1: "done", 2: "done", 3: "done", 4: "done", 5: "done" },
      stateRows: [
        { label: "Queue", value: "[]" },
        { label: "Topo Order", value: "[0, 4, 1, 2, 3, 5] (6/6 valid)" },
      ],
    },
  ];
  return { nodes: BASE_NODES, edges, frames };
}

function buildShortestPathFrames(mode: "dijkstra" | "zero_one"): {
  nodes: GraphNodePos[];
  edges: GraphEdgeDef[];
  frames: GraphFrame[];
} {
  if (mode === "dijkstra") {
    const edges: GraphEdgeDef[] = [
      { u: 0, v: 1, weight: 4, directed: true },
      { u: 0, v: 2, weight: 1, directed: true },
      { u: 2, v: 1, weight: 2, directed: true },
      { u: 1, v: 3, weight: 1, directed: true },
      { u: 2, v: 4, weight: 5, directed: true },
      { u: 3, v: 5, weight: 3, directed: true },
      { u: 4, v: 5, weight: 1, directed: true },
    ];
    return {
      nodes: BASE_NODES,
      edges,
      frames: [
        {
          caption: "Init Dijkstra from source 0: dist[0]=0, all others INF. PQ = [(0, 0)].",
          activeNode: 0,
          visited: [],
          nodeBadges: { 0: "0", 1: "∞", 2: "∞", 3: "∞", 4: "∞", 5: "∞" },
          stateRows: [
            { label: "Min-Heap", value: "[(0, 0)]" },
            { label: "prev[]", value: "[-, -, -, -, -, -]" },
          ],
        },
        {
          caption: "Pop (0, 0): relax 0→1 (4) and 0→2 (1). Push (1, 2) and (4, 1).",
          activeNode: 0,
          visited: [0],
          highlightEdges: [[0, 1], [0, 2]],
          nodeBadges: { 0: "0", 1: "4", 2: "1", 3: "∞", 4: "∞", 5: "∞" },
          stateRows: [
            { label: "Min-Heap", value: "[(1, 2), (4, 1)]" },
            { label: "prev[]", value: "[-, 0, 0, -, -, -]" },
          ],
        },
        {
          caption: "Pop (1, 2): relax 2→1 gives 1+2=3 < 4! Update dist[1]=3, prev[1]=2; relax 2→4 (6).",
          activeNode: 2,
          visited: [0, 2],
          highlightEdges: [[0, 2], [2, 1], [2, 4]],
          nodeBadges: { 0: "0", 1: "3", 2: "1", 3: "∞", 4: "6", 5: "∞" },
          stateRows: [
            { label: "Min-Heap", value: "[(3, 1), (4, 1 stale), (6, 4)]" },
            { label: "prev[]", value: "[-, 2, 0, -, 2, -]" },
          ],
        },
        {
          caption: "Pop (3, 1): relax 1→3 (4). Skip stale (4, 1)! Pop (4, 3): relax 3→5 (7).",
          activeNode: 3,
          visited: [0, 2, 1, 3],
          highlightEdges: [[0, 2], [2, 1], [1, 3], [3, 5]],
          nodeBadges: { 0: "0", 1: "3", 2: "1", 3: "4", 4: "6", 5: "7" },
          stateRows: [
            { label: "Min-Heap", value: "[(6, 4), (7, 5)]" },
            { label: "prev[]", value: "[-, 2, 0, 1, 2, 3]" },
          ],
        },
        {
          caption: "Pop (6, 4): 6+1=7 ties dist[5]. Final shortest path 0 → 2 → 1 → 3 → 5 = 7.",
          activeNode: 5,
          visited: [0, 2, 1, 3, 4, 5],
          highlightEdges: [[0, 2], [2, 1], [1, 3], [3, 5]],
          nodeBadges: { 0: "0", 1: "3", 2: "1", 3: "4", 4: "6", 5: "7" },
          stateRows: [
            { label: "Final dist[]", value: "[0, 3, 1, 4, 6, 7]" },
            { label: "Path to 5", value: "0 → 2 → 1 → 3 → 5 (cost 7)" },
          ],
        },
      ],
    };
  }

  const edges: GraphEdgeDef[] = [
    { u: 0, v: 1, weight: 1, directed: true },
    { u: 0, v: 2, weight: 0, directed: true },
    { u: 2, v: 4, weight: 0, directed: true },
    { u: 4, v: 5, weight: 1, directed: true },
    { u: 1, v: 3, weight: 0, directed: true },
    { u: 3, v: 5, weight: 0, directed: true },
  ];
  return {
    nodes: BASE_NODES,
    edges,
    frames: [
      {
        caption: "0-1 BFS Deque: start at 0 with dist[0]=0, deque = [0].",
        activeNode: 0,
        nodeBadges: { 0: "0", 1: "∞", 2: "∞", 3: "∞", 4: "∞", 5: "∞" },
        stateRows: [
          { label: "Deque", value: "[0]" },
          { label: "Rule", value: "w=0 → push_front | w=1 → push_back" },
        ],
      },
      {
        caption: "Pop front 0: 0→2 (w=0) goes to FRONT; 0→1 (w=1) goes to BACK.",
        activeNode: 0,
        visited: [0],
        highlightEdges: [[0, 2], [0, 1]],
        nodeBadges: { 0: "0", 1: "1", 2: "0", 3: "∞", 4: "∞", 5: "∞" },
        stateRows: [
          { label: "Deque", value: "[2, 1]" },
          { label: "dist[]", value: "[0, 1, 0, ∞, ∞, ∞]" },
        ],
      },
      {
        caption: "Pop front 2 (dist=0): 2→4 (w=0) goes to FRONT! Now pop front 4: 4→5 (w=1) goes to BACK.",
        activeNode: 4,
        visited: [0, 2, 4],
        highlightEdges: [[0, 2], [2, 4], [4, 5]],
        nodeBadges: { 0: "0", 1: "1", 2: "0", 3: "∞", 4: "0", 5: "1" },
        stateRows: [
          { label: "Deque", value: "[1, 5]" },
          { label: "Final Path", value: "0 → 2 → 4 → 5 (cost 1) in O(V+E)!" },
        ],
      },
    ],
  };
}

function buildDsuMstFrames(mode: "kruskal" | "prim"): {
  nodes: GraphNodePos[];
  edges: GraphEdgeDef[];
  frames: GraphFrame[];
} {
  const edges: GraphEdgeDef[] = [
    { u: 0, v: 2, weight: 1 },
    { u: 1, v: 3, weight: 2 },
    { u: 2, v: 1, weight: 3 },
    { u: 0, v: 1, weight: 4 },
    { u: 3, v: 5, weight: 4 },
    { u: 4, v: 5, weight: 5 },
    { u: 2, v: 4, weight: 6 },
  ];
  if (mode === "kruskal") {
    return {
      nodes: BASE_NODES,
      edges,
      frames: [
        {
          caption: "Sort edges by weight: (0,2,1), (1,3,2), (2,1,3), (0,1,4), (3,5,4), (4,5,5), (2,4,6).",
          stateRows: [
            { label: "parent[]", value: "[0, 1, 2, 3, 4, 5]" },
            { label: "MST Cost", value: "0 (0/5 edges)" },
          ],
        },
        {
          caption: "Accept (0,2,w=1) and (1,3,w=2): unite different components.",
          highlightEdges: [[0, 2], [1, 3]],
          stateRows: [
            { label: "parent[]", value: "[0, 1, 0, 1, 4, 5]" },
            { label: "MST Cost", value: "3 (2/5 edges)" },
          ],
        },
        {
          caption: "Accept (2,1,w=3): find(2)=0, find(1)=1 → merge! Next (0,1,w=4): find(0)==find(1)==0 → SKIP (cycle!).",
          highlightEdges: [[0, 2], [1, 3], [2, 1]],
          backEdge: [0, 1],
          stateRows: [
            { label: "parent[]", value: "[0, 0, 0, 0 (compressed), 4, 5]" },
            { label: "MST Cost", value: "6 (3/5 edges)" },
          ],
        },
        {
          caption: "Accept (3,5,w=4) and (4,5,w=5). 5 edges reached → MST complete! Total Cost = 15.",
          visited: [0, 1, 2, 3, 4, 5],
          highlightEdges: [[0, 2], [1, 3], [2, 1], [3, 5], [4, 5]],
          stateRows: [
            { label: "parent[]", value: "[0, 0, 0, 0, 0, 0]" },
            { label: "Final MST", value: "1 + 2 + 3 + 4 + 5 = 15" },
          ],
        },
      ],
    };
  }

  return {
    nodes: BASE_NODES,
    edges,
    frames: [
      {
        caption: "Prim's MST starting at vertex 0: cheapest outgoing edge is (0,2,w=1).",
        activeNode: 0,
        visited: [0],
        stateRows: [
          { label: "In Tree", value: "{0}" },
          { label: "MST Cost", value: "0" },
        ],
      },
      {
        caption: "Add (0,2,1). Frontier min edge from {0,2} is (2,1,w=3).",
        activeNode: 2,
        visited: [0, 2],
        highlightEdges: [[0, 2]],
        stateRows: [
          { label: "In Tree", value: "{0, 2}" },
          { label: "MST Cost", value: "1" },
        ],
      },
      {
        caption: "Add (2,1,3), then cheapest edge (1,3,w=2), then (3,5,w=4), then (5,4,w=5).",
        activeNode: 4,
        visited: [0, 1, 2, 3, 4, 5],
        highlightEdges: [[0, 2], [2, 1], [1, 3], [3, 5], [4, 5]],
        stateRows: [
          { label: "In Tree", value: "{0, 1, 2, 3, 4, 5}" },
          { label: "Final MST", value: "15 (matches Kruskal!)" },
        ],
      },
    ],
  };
}

export function GraphVisualizer({ patternSlug }: { patternSlug: string }) {
  const [step, setStep] = useState(0);
  const [subMode, setSubMode] = useState<"a" | "b">("a");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setStep(0);
    setSubMode("a");
  }, [patternSlug]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
  }, []);

  let title = "Graph Algorithm Dry Run";
  let data: { nodes: GraphNodePos[]; edges: GraphEdgeDef[]; frames: GraphFrame[] };

  if (patternSlug === "graph-dfs-connected-components") {
    title = "DFS & Backtracking Traversal";
    data = buildDfsFrames();
  } else if (patternSlug === "graph-bfs-multisource-shortest-path") {
    title = "BFS Level-Order & Shortest Distance";
    data = buildBfsFrames();
  } else if (patternSlug === "graph-cycle-detection-bipartite") {
    title = "Cycle Detection & Bipartite 2-Coloring";
    data = buildCycleBipartiteFrames(subMode === "a" ? "cycle" : "bipartite");
  } else if (patternSlug === "graph-topological-sorting-dag") {
    title = "Kahn's Topological Sort (Indegree Peeling)";
    data = buildTopoFrames();
  } else if (patternSlug === "graph-weighted-shortest-paths") {
    title = "Weighted Shortest Path Algorithms";
    data = buildShortestPathFrames(subMode === "a" ? "dijkstra" : "zero_one");
  } else {
    title = "DSU & Minimum Spanning Tree";
    data = buildDsuMstFrames(subMode === "a" ? "kruskal" : "prim");
  }

  const safeStep = Math.min(step, data.frames.length - 1);
  const frame = data.frames[safeStep];
  const visitedSet = new Set(frame.visited ?? []);

  const hasEdge = (list: Array<[number, number]> | undefined, u: number, v: number) =>
    Boolean(list?.some(([a, b]) => (a === u && b === v) || (a === v && b === u)));

  return (
    <div className="surface-panel rounded-[12px] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <span className="font-mono text-xs text-[var(--accent)]">
            Interactive Graph Visualiser
          </span>
          <h3 className="text-xl text-[var(--text)]">{title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {patternSlug === "graph-cycle-detection-bipartite" ? (
            <div className="flex rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => { setSubMode("a"); setStep(0); }}
                className={`rounded-[6px] px-2.5 py-1 font-medium ${subMode === "a" ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--text-secondary)]"}`}
              >
                Directed Cycle
              </button>
              <button
                type="button"
                onClick={() => { setSubMode("b"); setStep(0); }}
                className={`rounded-[6px] px-2.5 py-1 font-medium ${subMode === "b" ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--text-secondary)]"}`}
              >
                Bipartite Check
              </button>
            </div>
          ) : null}

          {patternSlug === "graph-weighted-shortest-paths" ? (
            <div className="flex rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => { setSubMode("a"); setStep(0); }}
                className={`rounded-[6px] px-2.5 py-1 font-medium ${subMode === "a" ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--text-secondary)]"}`}
              >
                Dijkstra
              </button>
              <button
                type="button"
                onClick={() => { setSubMode("b"); setStep(0); }}
                className={`rounded-[6px] px-2.5 py-1 font-medium ${subMode === "b" ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--text-secondary)]"}`}
              >
                0-1 BFS
              </button>
            </div>
          ) : null}

          {patternSlug === "graph-dsu-union-find-mst" ? (
            <div className="flex rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => { setSubMode("a"); setStep(0); }}
                className={`rounded-[6px] px-2.5 py-1 font-medium ${subMode === "a" ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--text-secondary)]"}`}
              >
                Kruskal + DSU
              </button>
              <button
                type="button"
                onClick={() => { setSubMode("b"); setStep(0); }}
                className={`rounded-[6px] px-2.5 py-1 font-medium ${subMode === "b" ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--text-secondary)]"}`}
              >
                Prim&apos;s MST
              </button>
            </div>
          ) : null}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={safeStep === 0}
              className="btn-3d btn-3d-secondary px-2.5 py-1.5 text-xs disabled:opacity-40"
              aria-label="Previous step"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {safeStep + 1} / {data.frames.length}
            </span>
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(data.frames.length - 1, s + 1))}
              disabled={safeStep === data.frames.length - 1}
              className="btn-3d btn-3d-secondary px-2.5 py-1.5 text-xs disabled:opacity-40"
              aria-label="Next step"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setStep(0)}
              className="btn-3d btn-3d-secondary px-2.5 py-1.5 text-xs"
              aria-label="Reset visualisation"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-6 lg:grid-cols-12">
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3 lg:col-span-7">
          <svg viewBox="0 0 465 220" className="h-auto w-full" role="img" aria-label={title}>
            <defs>
              <marker
                id="graph-arrow"
                viewBox="0 0 10 10"
                refX="23"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)" />
              </marker>
            </defs>

            {data.edges.map((edge, idx) => {
              const a = data.nodes.find((n) => n.id === edge.u);
              const b = data.nodes.find((n) => n.id === edge.v);
              if (!a || !b) return null;
              const isBack =
                frame.backEdge &&
                ((frame.backEdge[0] === edge.u && frame.backEdge[1] === edge.v) ||
                  (!edge.directed &&
                    frame.backEdge[0] === edge.v &&
                    frame.backEdge[1] === edge.u));
              const isHighlighted = hasEdge(frame.highlightEdges, edge.u, edge.v);
              const stroke = isBack
                ? "var(--status-revision-fg)"
                : isHighlighted
                ? "var(--accent)"
                : "var(--border)";

              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2;

              return (
                <g key={`${edge.u}-${edge.v}-${idx}`}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={stroke}
                    strokeWidth={isBack || isHighlighted ? 3 : 1.75}
                    strokeDasharray={isBack ? "5 3" : undefined}
                    markerEnd={edge.directed ? "url(#graph-arrow)" : undefined}
                    className={reducedMotion ? "" : "transition-all duration-200"}
                  />
                  {edge.weight !== undefined ? (
                    <g>
                      <circle cx={mx} cy={my} r={10} fill="var(--surface)" stroke={stroke} strokeWidth={1} />
                      <text
                        x={mx}
                        y={my + 3.5}
                        textAnchor="middle"
                        className="fill-[var(--text)] font-mono text-[10px] font-semibold"
                      >
                        {edge.weight}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {data.nodes.map((node) => {
              const isActive = frame.activeNode === node.id;
              const isVisited = visitedSet.has(node.id);
              const colorTag = frame.nodeColors?.[node.id];

              let fill = "var(--surface)";
              let stroke = "var(--border)";
              let textFill = "var(--text)";

              if (colorTag === "0") {
                fill = "var(--accent)";
                stroke = "var(--accent)";
                textFill = "var(--accent-fg)";
              } else if (colorTag === "1" || colorTag === "grey") {
                fill = "var(--accent-secondary)";
                stroke = "var(--accent-secondary)";
                textFill = "#ffffff";
              } else if (isActive) {
                fill = "var(--accent)";
                stroke = "var(--accent)";
                textFill = "var(--accent-fg)";
              } else if (isVisited) {
                fill = "var(--accent-soft)";
                stroke = "var(--accent)";
                textFill = "var(--text)";
              }

              const badge = frame.nodeBadges?.[node.id];

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isActive ? 3 : 2}
                    className={reducedMotion ? "" : "transition-all duration-200"}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fill={textFill}
                    className="font-mono text-xs font-bold"
                  >
                    {node.label}
                  </text>
                  {badge ? (
                    <text
                      x={node.x}
                      y={node.y - 24}
                      textAnchor="middle"
                      className="fill-[var(--text-secondary)] font-mono text-[10px] font-semibold"
                    >
                      {badge}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4">
            <div className="font-mono text-xs font-semibold text-[var(--accent)]">
              Step {safeStep + 1} Explanation
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text)]">{frame.caption}</p>
          </div>

          <div className="space-y-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4">
            <div className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
              Algorithm State
            </div>
            <dl className="space-y-1.5 text-xs">
              {frame.stateRows.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-3">
                  <dt className="font-mono text-[var(--text-secondary)]">{row.label}:</dt>
                  <dd className="text-right font-mono font-semibold text-[var(--text)]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
