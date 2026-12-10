export interface SolvedExtraFields {
  personalApproach?: string;
  personalSolution?: string;
  solutionLanguage?: string;
  keyTakeaways?: string;
}

const META_MARKER_RE = /\n?<!--grabdsa_solved_meta:(.*?)-->$/s;

/**
 * Strips any legacy pre-010 metadata footer from `personalNotes` and extracts structured fields.
 */
export function unpackSolvedMeta(rawNotes: string | null | undefined): {
  personalNotes: string;
  extra: SolvedExtraFields;
} {
  const input = rawNotes ?? "";
  const match = input.match(META_MARKER_RE);
  if (!match) {
    return { personalNotes: input, extra: {} };
  }
  const cleanNotes = input.slice(0, match.index ?? input.length);
  try {
    const parsed = JSON.parse(match[1]) as SolvedExtraFields;
    return {
      personalNotes: cleanNotes,
      extra: {
        personalApproach: typeof parsed.personalApproach === "string" ? parsed.personalApproach : "",
        personalSolution: typeof parsed.personalSolution === "string" ? parsed.personalSolution : "",
        solutionLanguage: typeof parsed.solutionLanguage === "string" ? parsed.solutionLanguage : "cpp",
        keyTakeaways: typeof parsed.keyTakeaways === "string" ? parsed.keyTakeaways : "",
      },
    };
  } catch {
    return { personalNotes: cleanNotes, extra: {} };
  }
}

/**
 * Packs optional pre-010 solved-library metadata into `personal_notes` when DB columns do not yet exist.
 */
export function packSolvedMeta(personalNotes: string, extra: SolvedExtraFields): string {
  const base = unpackSolvedMeta(personalNotes).personalNotes;
  const cleaned: SolvedExtraFields = {};
  if (extra.personalApproach?.trim()) cleaned.personalApproach = extra.personalApproach;
  if (extra.personalSolution?.trim()) cleaned.personalSolution = extra.personalSolution;
  if (extra.keyTakeaways?.trim()) cleaned.keyTakeaways = extra.keyTakeaways;
  if (extra.solutionLanguage && (extra.solutionLanguage !== "cpp" || extra.personalSolution?.trim())) {
    cleaned.solutionLanguage = extra.solutionLanguage;
  }
  if (Object.keys(cleaned).length === 0) return base;
  return `${base}\n<!--grabdsa_solved_meta:${JSON.stringify(cleaned)}-->`;
}
