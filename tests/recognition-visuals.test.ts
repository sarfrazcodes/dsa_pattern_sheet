import { describe, expect, it } from "vitest";
import {
  buildCompactPrompt,
  extractChallengeConstraints,
  selectChallengeVisual,
} from "@/domain/recognitionVisuals";

describe("recognitionVisuals", () => {
  it("extracts only grounded constraint chips from the prompt", () => {
    const chips = extractChallengeConstraints({
      title: "Subarray Sum Equals K",
      promptScenario:
        "Given an integer array nums (length up to 2×10⁴) that may contain negative, zero, and positive integers, return the total number of contiguous subarrays whose elements sum to k.",
    });

    expect(chips).toContain("length up to 2×10⁴");
    expect(chips).toContain("Contiguous Subarray");
    expect(chips).toContain("Negative Values");
    expect(chips).not.toContain("Sorted Input");
  });

  it("extracts sorted and O(1) space constraints when explicitly present", () => {
    const chips = extractChallengeConstraints({
      title: "Trapping Rain Water",
      promptScenario:
        "Given n non-negative integers (n ≤ 2×10⁴), compute trapped water using O(1) auxiliary space.",
    });

    expect(chips).toContain("n ≤ 2×10⁴");
    expect(chips).toContain("O(1) Expected");
    expect(chips).toContain("Non-negative");
  });

  it("truncates long prompts cleanly for expandable full-question view", () => {
    const shortRes = buildCompactPrompt("Short prompt.");
    expect(shortRes.isTruncated).toBe(false);
    expect(shortRes.shortPrompt).toBe("Short prompt.");

    const longText =
      "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.";
    const longRes = buildCompactPrompt(longText, 120);
    expect(longRes.isTruncated).toBe(true);
    expect(longRes.shortPrompt.length).toBeLessThanOrEqual(121);
  });

  it("selects non-spoiler visualisations matching topic & problem concepts", () => {
    expect(
      selectChallengeVisual({
        topicSlug: "stacks",
        title: "Valid Parentheses",
        promptScenario: "Check bracket balance.",
      })?.kind
    ).toBe("stack");

    expect(
      selectChallengeVisual({
        topicSlug: "queues",
        title: "Sliding Window Maximum",
        promptScenario: "Maintain window maximum.",
      })?.kind
    ).toBe("queue");

    expect(
      selectChallengeVisual({
        topicSlug: "linked-lists",
        title: "Reverse Linked List",
        promptScenario: "Reverse singly linked list.",
      })?.kind
    ).toBe("linked_list");

    expect(
      selectChallengeVisual({
        topicSlug: "graphs",
        title: "Course Schedule",
        promptScenario: "Given directed prerequisites between courses, check if all can finish.",
      })
    ).toMatchObject({ kind: "graph", directed: true });

    expect(
      selectChallengeVisual({
        topicSlug: "dynamic-programming",
        title: "Unique Paths",
        promptScenario: "Count paths on an m x n 2D grid.",
      })
    ).toMatchObject({ kind: "dp_table", is2D: true });

    expect(
      selectChallengeVisual({
        topicSlug: "tries",
        title: "Word Search II",
        promptScenario: "Search words in dictionary.",
      })?.kind
    ).toBe("trie");

    expect(
      selectChallengeVisual({
        topicSlug: "segment-trees-and-fenwick-trees",
        title: "Range Sum Query",
        promptScenario: "Query range [L, R].",
      })?.kind
    ).toBe("segment_tree");

    expect(
      selectChallengeVisual({
        topicSlug: "number-theory",
        title: "Modular Exponentiation",
        promptScenario: "Compute a^b mod m.",
      })
    ).toBeNull();
  });
});
