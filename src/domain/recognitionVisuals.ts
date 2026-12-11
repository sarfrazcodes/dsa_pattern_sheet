import type { PatternRecognitionQuestion } from "@/domain/types";

export type RecognitionVisualKind =
  | "array"
  | "array_sorted"
  | "array_subarray"
  | "matrix"
  | "string"
  | "stack"
  | "queue"
  | "linked_list"
  | "tree"
  | "graph"
  | "dp_table"
  | "heap"
  | "trie"
  | "segment_tree"
  | "dsu"
  | "bit_register"
  | "recursion_tree"
  | "geometry";

export interface RecognitionVisualSpec {
  kind: RecognitionVisualKind;
  title: string;
  subtitle: string;
  directed?: boolean;
  weighted?: boolean;
  is2D?: boolean;
}

/**
 * Extracts compact, genuinely supported constraint/fact chips from the question text.
 * Never invents constraints or complexity requirements not present in the prompt.
 */
export function extractChallengeConstraints(
  challenge: Pick<PatternRecognitionQuestion, "promptScenario" | "title">
): string[] {
  const text = `${challenge.title} ${challenge.promptScenario}`;
  const lower = text.toLowerCase();
  const chips: string[] = [];

  const pushUnique = (chip: string) => {
    if (!chips.includes(chip) && chips.length < 5) {
      chips.push(chip);
    }
  };

  // Explicit size bounds (e.g., n <= 10^5, N ≤ 1000, length up to 2×10⁴)
  const boundMatch = text.match(
    /(?:[nNVmMkK]|length)\s*(?:<=|≤|<|up to)\s*(?:[0-9]+[×x*]10[⁰¹²³⁴⁵⁶⁷⁸⁹0-9^]+|10[⁰¹²³⁴⁵⁶⁷⁸⁹0-9^]+|[0-9,]+)/
  );
  if (boundMatch) {
    pushUnique(boundMatch[0].replace(/\s+/g, " ").trim());
  }

  // Explicit time/space expectations stated in the prompt
  const bigOMatch = text.match(/O\([^)]{1,22}\)/);
  if (bigOMatch && /\b(time|space|expected|strictly|auxiliary|extra)\b/i.test(text)) {
    pushUnique(`${bigOMatch[0]} Expected`);
  }

  if (/\bsorted\b/i.test(lower)) pushUnique("Sorted Input");
  if (/\bcontiguous\b/i.test(lower)) pushUnique("Contiguous Subarray");
  if (/\bnon-negative\b/i.test(lower)) pushUnique("Non-negative");
  else if (/\bnegative\b/i.test(lower)) pushUnique("Negative Values");
  else if (/\bpositive integers?\b/i.test(lower)) pushUnique("Positive Integers");

  if (/\bcircular\b/i.test(lower)) pushUnique("Circular");
  if (/\bunweighted\b|\bunit weight\b/i.test(lower)) pushUnique("Unweighted");
  else if (/\bweighted\b|\bweights?\b|\bcost\b/i.test(lower) && /\bgraph|edge|path/i.test(lower)) {
    pushUnique("Weighted");
  }
  if (/\bdirected\b|\bdag\b|\bprerequisite/i.test(lower)) pushUnique("Directed");
  else if (/\bundirected\b/i.test(lower)) pushUnique("Undirected");

  if (/\b2d\b|\bmatrix\b|\bgrid\b/i.test(lower)) pushUnique("2D Grid");
  if (/\bin-place\b/i.test(lower)) pushUnique("In-place");

  return chips;
}

/**
 * Produces a concise problem statement for quick scanning while preserving
 * the full text behind an expandable "View full question" toggle.
 */
export function buildCompactPrompt(promptScenario: string, maxChars = 165): {
  shortPrompt: string;
  isTruncated: boolean;
} {
  const clean = promptScenario.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) {
    return { shortPrompt: clean, isTruncated: false };
  }

  const slice = clean.slice(0, maxChars);
  const lastPeriod = slice.lastIndexOf(". ");
  if (lastPeriod >= 85) {
    return { shortPrompt: slice.slice(0, lastPeriod + 1), isTruncated: true };
  }
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > 60 ? slice.slice(0, lastSpace) : slice;
  return { shortPrompt: `${cut}…`, isTruncated: true };
}

/**
 * Selects a non-spoiler problem visual based strictly on topic & problem statement concepts.
 * Never inspects correctPatternSlug or topicPatternSlug so the answer is never given away.
 */
export function selectChallengeVisual(
  challenge: Pick<PatternRecognitionQuestion, "topicSlug" | "promptScenario" | "title">
): RecognitionVisualSpec | null {
  const text = `${challenge.title} ${challenge.promptScenario}`.toLowerCase();
  const topic = challenge.topicSlug;

  if (topic === "stacks") {
    return {
      kind: "stack",
      title: "Stack State",
      subtitle: "Push / pop elements at the top pointer",
    };
  }

  if (topic === "queues") {
    return {
      kind: "queue",
      title: "Queue Buffer",
      subtitle: "FIFO order with front & rear pointers",
    };
  }

  if (topic === "linked-lists") {
    return {
      kind: "linked_list",
      title: "Linked Nodes",
      subtitle: "Step pointers across connected nodes",
    };
  }

  if (topic === "trees" || topic === "binary-search-trees") {
    return {
      kind: "tree",
      title: topic === "binary-search-trees" ? "Binary Search Tree" : "Tree Structure",
      subtitle: "Parent-child hierarchy & traversal",
    };
  }

  if (topic === "graphs") {
    const directed = /\bdirected\b|\bdag\b|\bprerequisite|\border\b/.test(text);
    const weighted = /\bweight|\bcost\b|\bdistance|\btime\b/.test(text) && !/\bunit weight|unweighted/.test(text);
    return {
      kind: "graph",
      title: directed ? "Directed Graph" : "Graph Network",
      subtitle: weighted ? "Vertices & weighted edges" : "Vertices & edges traversal",
      directed,
      weighted,
    };
  }

  if (topic === "dynamic-programming") {
    const is2D = /\bgrid\b|\bmatrix\b|\b2d\b|\btwo strings?\b|\bsubsequence\b|\bknapsack\b/.test(text);
    return {
      kind: "dp_table",
      title: is2D ? "2D State Table" : "1D State Table",
      subtitle: "Step through state dependencies",
      is2D,
    };
  }

  if (topic === "heaps-and-priority-queues") {
    return {
      kind: "heap",
      title: "Heap Tree",
      subtitle: "Parent-child priority ordering",
    };
  }

  if (topic === "tries") {
    return {
      kind: "trie",
      title: "Prefix Trie",
      subtitle: "Character paths from root",
    };
  }

  if (topic === "segment-trees-and-fenwick-trees" || topic === "advanced-range-query-algorithms") {
    return {
      kind: "segment_tree",
      title: "Range Tree",
      subtitle: "Interval nodes & query range",
    };
  }

  if (topic === "disjoint-set-union") {
    return {
      kind: "dsu",
      title: "Disjoint Sets",
      subtitle: "Connected components & unions",
    };
  }

  if (topic === "bit-manipulation") {
    return {
      kind: "bit_register",
      title: "Bit Register",
      subtitle: "Toggle bits & inspect binary state",
    };
  }

  if (topic === "strings" || topic === "string-matching-algorithms") {
    return {
      kind: "string",
      title: "Character Sequence",
      subtitle: "Indexed characters & pointer scan",
    };
  }

  if (
    topic === "arrays" ||
    topic === "searching-and-binary-search" ||
    topic === "sorting-algorithms" ||
    topic === "hash-tables-and-hashing"
  ) {
    if (/\bmatrix\b|\bgrid\b|\b2d\b/.test(text)) {
      return {
        kind: "matrix",
        title: "2D Matrix",
        subtitle: "Row & column cell coordinates",
      };
    }
    if (/\bsorted\b/.test(text)) {
      return {
        kind: "array_sorted",
        title: "Sorted Array",
        subtitle: "Monotonic elements with boundary pointers",
      };
    }
    if (/\bsubarray\b|\bcontiguous\b|\bwindow\b/.test(text)) {
      return {
        kind: "array_subarray",
        title: "Array Subrange",
        subtitle: "Slide range [L..R] across indices",
      };
    }
    return {
      kind: "array",
      title: "Indexed Array",
      subtitle: "Inspect array elements & boundaries",
    };
  }

  if (topic === "recursion" || topic === "backtracking") {
    return {
      kind: "recursion_tree",
      title: "Decision / Call Tree",
      subtitle: "Branching choices across depth",
    };
  }

  if (topic === "computational-geometry") {
    return {
      kind: "geometry",
      title: "2D Coordinate Plane",
      subtitle: "Points & spatial segments",
    };
  }

  // Abstract topics (e.g. mathematical-algorithms, number-theory, greedy-algorithms without spatial data)
  // remain clean text-based questions rather than inventing misleading diagrams.
  return null;
}
