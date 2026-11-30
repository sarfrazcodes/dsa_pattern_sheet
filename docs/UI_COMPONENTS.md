# DSA Nexus — UI & 3D Component Architecture

## Layout & Navigation
- `src/components/layout/AppShell.tsx`: Collapsible desktop sidebar (264px expanded / 72px collapsed), global quick-search (`Cmd/Ctrl + K` or click), user demo profile area, and mobile bottom-accessible drawer. On `/` (landing page), renders a clean editorial top bar instead of an admin sidebar.
- `src/components/layout/CommandSearchModal.tsx`: Keyboard-accessible search across all 25 Topics, Pattern Guides, and Questions.

## 3D Interactive Learning Map
- `src/components/three/LearningMapLazy.tsx`: Client-only dynamic wrapper (`next/dynamic` with `ssr: false`), `IntersectionObserver` visibility pause, WebGL capability detection, and `prefers-reduced-motion` awareness.
- `src/components/three/LearningMapCanvas.tsx`: React Three Fiber + Three.js 3D knowledge graph showing:
  - **Major nodes:** Data Structures & Algorithms (`Arrays`, `Linked Lists`, `Stacks`, `Trees`, `Graphs`, `Dynamic Programming`, `Searching & Binary Search`).
  - **Secondary nodes:** Patterns (`Two Pointers`, `Sliding Window`, `Fast & Slow Pointers`, `Monotonic Stack`, `DFS`, `BFS`, `Binary Search on Answer`, `1D DP`).
  - **Leaf nodes:** Curated representative problems (`Two Sum II`, `Linked List Cycle`, `Rotting Oranges`, etc.).
  - Supports hover inspection, node selection, smooth camera focus transitions, and direct navigation to `/topics/[slug]` or `/patterns/[topicSlug]/[patternSlug]`.
- `src/components/three/LearningMapFallback.tsx`: High-craft SVG network diagram rendered when WebGL is unavailable or on constrained devices.

## Educational Pattern Visualisations
- `src/components/patterns/PatternVisualizer.tsx`: Interactive, step-by-step algorithm visualiser tailored to the active pattern:
  - **Two Pointers:** Array elements with animated `L` and `R` pointers, sum comparison, and step controls.
  - **Sliding Window:** Contiguous window highlight expanding/contracting with running sum/length.
  - **Monotonic Stack:** Vertical stack blocks animating push/pop with next-greater resolution.
  - **Fast and Slow Pointers:** Linked-node chain with 1x `slow` and 2x `fast` pointers detecting cycle intersection.
  - **DFS / BFS:** Node-edge graph/tree traversal highlighting visited order and queue/stack frontier.
  - **Binary Search on Answer:** Bisecting feasibility bar `[low, mid, high]` converging on optimal value.
  - **1D Dynamic Programming:** Step-by-step `dp[i]` recurrence table fill.

## Dashboard & Practice Components
- `src/components/ui/ProgressRing.tsx`: Precision SVG ring gauge for completion and accuracy metrics.
- `src/components/questions/QuestionTable.tsx`: High-density editorial table with mobile-responsive card adaptation, filters, status select, and expandable notes/mistakes drawer.
- `src/components/questions/AddQuestionModal.tsx`: Validated question creation modal with duplicate prevention.
