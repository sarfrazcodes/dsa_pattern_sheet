import type { RawPatternRecognitionChallenge } from "../patternRecognition";

export interface OptionSpec {
  slug: string;
  name: string;
}

/**
 * Places `correct` at `correctSlot` (0..3) and fills remaining slots from `distractors`
 * so correct-answer positions distribute evenly across A, B, C, D before UI shuffling.
 */
export function rotateOptions(
  correct: OptionSpec,
  distractors: [OptionSpec, OptionSpec, OptionSpec],
  correctSlot: 0 | 1 | 2 | 3
): OptionSpec[] {
  const result: OptionSpec[] = [...distractors];
  result.splice(correctSlot, 0, correct);
  return result;
}

export function buildChallenge(
  spec: Omit<RawPatternRecognitionChallenge, "optionSpecs" | "correctPatternSlug" | "correctPatternName"> & {
    correct: OptionSpec;
    distractors: [OptionSpec, OptionSpec, OptionSpec];
    correctSlot: 0 | 1 | 2 | 3;
  }
): RawPatternRecognitionChallenge {
  const { correct, distractors, correctSlot, ...rest } = spec;
  return {
    ...rest,
    correctPatternSlug: correct.slug,
    correctPatternName: correct.name,
    optionSpecs: rotateOptions(correct, distractors, correctSlot),
  };
}
