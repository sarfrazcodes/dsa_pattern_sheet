import type {
  Difficulty,
  Platform,
  Question,
  QuestionCompany,
  RecognitionAttempt,
  UserQuestionProgress,
} from "@/domain/types";
import type { DsaSnapshot } from "@/lib/repositories/types";
import { buildNineMainCurriculumGroups } from "@/domain/curriculumHierarchy";

export type SolvedSortMode = "recent" | "oldest" | "alpha" | "difficulty" | "platform";

export interface SolvedPatternSummary {
  topicPatternId: string;
  topicPatternSlug: string;
  topicSlug: string;
  topicName: string;
  patternId: string;
  patternSlug: string;
  patternName: string;
  solvedCount: number;
  totalCount: number;
  completionPercent: number;
  latestSolvedAt: string | null;
  solvedQuestionIds: string[];
}

export interface SolvedMainTopicSummary {
  groupSlug: string;
  numberLabel: string;
  name: string;
  description: string;
  solvedCount: number;
  totalCount: number;
  progressPercent: number;
  solvedPatternsCount: number;
  totalPatternsCount: number;
  patterns: SolvedPatternSummary[];
  solvedQuestionIds: string[];
}

export interface SolvedQuestionItem {
  question: Question;
  progress: UserQuestionProgress;
  mainGroupSlugs: string[];
  topicNames: string[];
  patternSlugs: string[];
  patternNames: string[];
  topicPatternIds: string[];
  hasNotes: boolean;
  hasSolutionContent: boolean;
  isRevisionScheduled: boolean;
  companies: QuestionCompany[];
}

export interface SolvedLibraryData {
  totalSolvedCount: number;
  topicsWithSolvedCount: number;
  patternsWithSolvedCount: number;
  totalNotesSavedCount: number;
  revisionScheduledCount: number;
  recentlySolved: SolvedQuestionItem[];
  mainTopics: SolvedMainTopicSummary[];
  allSolvedItems: SolvedQuestionItem[];
  byQuestionId: Map<string, SolvedQuestionItem>;
  availableCompanies: QuestionCompany[];
}

export interface SolvedLibraryFilters {
  query: string;
  platform: "all" | Platform;
  difficulty: "all" | Difficulty;
  companyId: string;
  sortBy: SolvedSortMode;
  onlyWithNotes: boolean;
}

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  beginner: 0,
  easy: 1,
  medium: 2,
  hard: 3,
};

function hasAnyNote(prog: UserQuestionProgress): boolean {
  return Boolean(
    prog.personalNotes?.trim() ||
      prog.mistakes?.trim() ||
      prog.keyTakeaways?.trim()
  );
}

function hasAnySolution(prog: UserQuestionProgress): boolean {
  return Boolean(prog.personalApproach?.trim() || prog.personalSolution?.trim());
}

/**
 * Builds the deduplicated TOPIC -> PATTERN -> SOLVED QUESTIONS library model strictly
 * from the authenticated user's `status === "solved"` progress records.
 */
export function buildSolvedLibraryData(snapshot: DsaSnapshot): SolvedLibraryData {
  const groups = buildNineMainCurriculumGroups({
    topics: snapshot.topics,
    patterns: snapshot.patterns,
    topicPatterns: snapshot.topicPatterns,
    assignments: snapshot.assignments,
    questions: snapshot.questions,
    progressByQuestionId: snapshot.progressByQuestionId,
  });

  const publishedQuestionMap = new Map<string, Question>(
    snapshot.questions.filter((q) => q.isPublished).map((q) => [q.id, q])
  );
  const topicById = new Map(snapshot.topics.map((t) => [t.id, t]));
  const patternById = new Map(snapshot.patterns.map((p) => [p.id, p]));
  const tpById = new Map(snapshot.topicPatterns.map((tp) => [tp.id, tp]));

  // Map each question -> its assignments & pattern/topic associations
  const tpIdsByQuestionId = new Map<string, string[]>();
  const qIdsByTpId = new Map<string, string[]>();
  for (const a of snapshot.assignments) {
    if (!publishedQuestionMap.has(a.questionId)) continue;
    const tList = tpIdsByQuestionId.get(a.questionId) ?? [];
    if (!tList.includes(a.topicPatternId)) tList.push(a.topicPatternId);
    tpIdsByQuestionId.set(a.questionId, tList);

    const qList = qIdsByTpId.get(a.topicPatternId) ?? [];
    if (!qList.includes(a.questionId)) qList.push(a.questionId);
    qIdsByTpId.set(a.topicPatternId, qList);
  }

  // Track which main groups contain each topicPatternId
  const groupSlugByTopicId = new Map<string, string>();
  for (const g of groups) {
    for (const t of g.topics) {
      groupSlugByTopicId.set(t.id, g.def.slug);
    }
  }

  const byQuestionId = new Map<string, SolvedQuestionItem>();
  const companyMap = new Map<string, QuestionCompany>();

  for (const q of snapshot.questions) {
    if (!q.isPublished) continue;
    const prog = snapshot.progressByQuestionId[q.id];
    if (!prog || prog.status !== "solved") continue;

    const tpIds = tpIdsByQuestionId.get(q.id) ?? [];
    const mainGroupSet = new Set<string>();
    const topicNameSet = new Set<string>();
    const patternSlugSet = new Set<string>();
    const patternNameSet = new Set<string>();

    for (const tpId of tpIds) {
      const tp = tpById.get(tpId);
      if (!tp) continue;
      const t = topicById.get(tp.topicId);
      const p = patternById.get(tp.patternId);
      if (t) {
        topicNameSet.add(t.name);
        const gs = groupSlugByTopicId.get(t.id);
        if (gs) mainGroupSet.add(gs);
      }
      if (p) {
        patternSlugSet.add(p.slug);
        patternNameSet.add(p.name);
      }
    }

    for (const c of q.companies ?? []) {
      if (!companyMap.has(c.companyId)) companyMap.set(c.companyId, c);
    }

    byQuestionId.set(q.id, {
      question: q,
      progress: prog,
      mainGroupSlugs: Array.from(mainGroupSet),
      topicNames: Array.from(topicNameSet),
      patternSlugs: Array.from(patternSlugSet),
      patternNames: Array.from(patternNameSet),
      topicPatternIds: tpIds,
      hasNotes: hasAnyNote(prog),
      hasSolutionContent: hasAnySolution(prog),
      isRevisionScheduled: Boolean(prog.revisionDueAt),
      companies: q.companies ?? [],
    });
  }

  const activePatternIdSet = new Set<string>();

  const mainTopics: SolvedMainTopicSummary[] = groups.map((g) => {
    const distinctSolvedSet = new Set<string>();
    const patterns: SolvedPatternSummary[] = g.orderedPatterns.map((entry) => {
      const tp = entry.topicPattern;
      const t = topicById.get(tp.topicId);
      const p = entry.pattern;
      const allQIds = qIdsByTpId.get(tp.id) ?? [];
      const solvedQIds = allQIds.filter((qid) => byQuestionId.has(qid));

      let latestSolvedAt: string | null = null;
      for (const qid of solvedQIds) {
        distinctSolvedSet.add(qid);
        const item = byQuestionId.get(qid)!;
        const ts = item.progress.solvedAt || item.progress.updatedAt;
        if (ts && (!latestSolvedAt || ts > latestSolvedAt)) {
          latestSolvedAt = ts;
        }
      }

      if (solvedQIds.length > 0 && p) {
        activePatternIdSet.add(tp.id);
      }

      return {
        topicPatternId: tp.id,
        topicPatternSlug: tp.slug,
        topicSlug: entry.topicSlug,
        topicName: t?.name ?? entry.topicSlug,
        patternId: tp.patternId,
        patternSlug: p?.slug ?? tp.slug,
        patternName: p?.name ?? tp.slug,
        solvedCount: solvedQIds.length,
        totalCount: allQIds.length,
        completionPercent:
          allQIds.length === 0 ? 0 : Math.round((solvedQIds.length / allQIds.length) * 100),
        latestSolvedAt,
        solvedQuestionIds: solvedQIds,
      };
    });

    const solvedPatternsCount = patterns.filter((pat) => pat.solvedCount > 0).length;

    return {
      groupSlug: g.def.slug,
      numberLabel: g.def.numberLabel,
      name: g.def.name,
      description: g.def.description,
      solvedCount: distinctSolvedSet.size,
      totalCount: g.stats.total,
      progressPercent:
        g.stats.total === 0 ? 0 : Math.round((distinctSolvedSet.size / g.stats.total) * 100),
      solvedPatternsCount,
      totalPatternsCount: patterns.length,
      patterns,
      solvedQuestionIds: Array.from(distinctSolvedSet),
    };
  });

  const allSolvedItems = Array.from(byQuestionId.values()).sort((a, b) => {
    const aTime = a.progress.solvedAt || a.progress.updatedAt;
    const bTime = b.progress.solvedAt || b.progress.updatedAt;
    return bTime.localeCompare(aTime);
  });

  const topicsWithSolvedCount = mainTopics.filter((t) => t.solvedCount > 0).length;
  const totalNotesSavedCount = allSolvedItems.filter(
    (item) => item.hasNotes || item.hasSolutionContent
  ).length;
  const revisionScheduledCount = allSolvedItems.filter((item) => item.isRevisionScheduled).length;

  return {
    totalSolvedCount: allSolvedItems.length,
    topicsWithSolvedCount,
    patternsWithSolvedCount: activePatternIdSet.size,
    totalNotesSavedCount,
    revisionScheduledCount,
    recentlySolved: allSolvedItems.slice(0, 6),
    mainTopics,
    allSolvedItems,
    byQuestionId,
    availableCompanies: Array.from(companyMap.values()).sort((a, b) =>
      a.companyName.localeCompare(b.companyName)
    ),
  };
}

/**
 * Filters and sorts solved questions cleanly across title, platform ID, internal GrabDSA #,
 * platform, difficulty, company, and notes availability.
 */
export function filterAndSortSolvedItems(
  items: SolvedQuestionItem[],
  filters: SolvedLibraryFilters
): SolvedQuestionItem[] {
  const qNorm = filters.query.trim().toLowerCase().replace(/^#/, "");

  const matched = items.filter((item) => {
    if (filters.platform !== "all" && item.question.platform !== filters.platform) return false;
    if (filters.difficulty !== "all" && item.question.difficulty !== filters.difficulty) return false;
    if (filters.onlyWithNotes && !item.hasNotes && !item.hasSolutionContent) return false;
    if (
      filters.companyId !== "all" &&
      !item.companies.some((c) => c.companyId === filters.companyId)
    ) {
      return false;
    }
    if (qNorm.length > 0) {
      const qNum = item.question.questionNumber ? String(item.question.questionNumber) : "";
      const haystack = [
        item.question.title,
        item.question.platformProblemId,
        qNum,
        `grabdsa ${qNum}`,
        item.question.platform,
        ...item.patternNames,
        ...item.topicNames,
        ...item.companies.map((c) => c.companyName),
        item.progress.personalNotes,
        item.progress.keyTakeaways ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(qNorm)) return false;
    }
    return true;
  });

  return [...matched].sort((a, b) => {
    switch (filters.sortBy) {
      case "oldest": {
        const at = a.progress.solvedAt || a.progress.updatedAt;
        const bt = b.progress.solvedAt || b.progress.updatedAt;
        return at.localeCompare(bt);
      }
      case "alpha":
        return a.question.title.localeCompare(b.question.title);
      case "difficulty":
        return DIFFICULTY_RANK[a.question.difficulty] - DIFFICULTY_RANK[b.question.difficulty];
      case "platform":
        return (
          a.question.platform.localeCompare(b.question.platform) ||
          a.question.title.localeCompare(b.question.title)
        );
      case "recent":
      default: {
        const at = a.progress.solvedAt || a.progress.updatedAt;
        const bt = b.progress.solvedAt || b.progress.updatedAt;
        return bt.localeCompare(at);
      }
    }
  });
}

/**
 * Returns relevant failed recognition attempts matching any topic-pattern or direct question ID.
 */
export function getRelatedRecognitionMistakes(
  item: SolvedQuestionItem,
  attempts: RecognitionAttempt[],
  snapshot: DsaSnapshot
): Array<{
  id: string;
  expectedPatternName: string;
  guessedPatternName: string;
  attemptedAt: string;
}> {
  const tpSet = new Set(item.topicPatternIds);
  const tpById = new Map(snapshot.topicPatterns.map((tp) => [tp.id, tp]));
  const patById = new Map(snapshot.patterns.map((p) => [p.id, p]));

  return attempts
    .filter(
      (a) =>
        !a.isCorrect &&
        (a.questionId === item.question.id || tpSet.has(a.expectedTopicPatternId))
    )
    .slice(0, 5)
    .map((a) => {
      const expectedTp = tpById.get(a.expectedTopicPatternId);
      const expectedPat = expectedTp ? patById.get(expectedTp.patternId) : undefined;
      const guessedPat = patById.get(a.guessedPatternId);
      return {
        id: a.id,
        expectedPatternName: expectedPat?.name ?? expectedTp?.slug ?? "Expected Pattern",
        guessedPatternName: guessedPat?.name ?? "Other Pattern",
        attemptedAt: a.attemptedAt,
      };
    });
}
