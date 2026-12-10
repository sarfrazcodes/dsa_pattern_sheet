import type {
  Company,
  Difficulty,
  Pattern,
  Platform,
  Question,
  QuestionPatternAssignment,
  Topic,
  TopicPattern,
} from "@/domain/types";

export interface PracticeSummaryStats {
  totalQuestions: number;
  byDifficulty: Record<Difficulty, number>;
  platforms: Array<{ platform: Platform; count: number }>;
  topTopics: Array<{ slug: string; name: string; count: number }>;
  topPatterns: Array<{ id: string; slug: string; name: string; topicSlug: string; count: number }>;
  verifiedOfficialCount: number;
  verifiedReliableCount: number;
  communityCount: number;
}

export interface CompanyDirectorySummary {
  company: Company;
  questionCount: number;
  verifiedCount: number;
  communityCount: number;
}

/**
 * Computes live dynamic company list with distinct question counts (no fake or zero-count inflation).
 */
export function buildCompanyDirectoryFromQuestions(
  companies: Company[],
  questions: Question[]
): CompanyDirectorySummary[] {
  const counts = new Map<
    string,
    { qIds: Set<string>; verifiedIds: Set<string>; communityIds: Set<string> }
  >();

  for (const q of questions) {
    if (!q.isPublished) continue;
    for (const c of q.companies ?? []) {
      const bucket = counts.get(c.companyId) ?? {
        qIds: new Set<string>(),
        verifiedIds: new Set<string>(),
        communityIds: new Set<string>(),
      };
      bucket.qIds.add(q.id);
      if (c.verificationStatus === "verified") {
        bucket.verifiedIds.add(q.id);
      } else if (c.verificationStatus === "community_reported") {
        bucket.communityIds.add(q.id);
      }
      counts.set(c.companyId, bucket);
    }
  }

  return companies
    .map((company) => {
      const b = counts.get(company.id);
      return {
        company,
        questionCount: b?.qIds.size ?? 0,
        verifiedCount: b?.verifiedIds.size ?? 0,
        communityCount: b?.communityIds.size ?? 0,
      };
    })
    .sort((a, b) => b.questionCount - a.questionCount || a.company.name.localeCompare(b.company.name));
}

/**
 * Computes aggregate breakdown for the current Practice collection (distinct questions only).
 */
export function computePracticeSummaryStats(params: {
  questions: Question[];
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  assignments: QuestionPatternAssignment[];
  selectedCompanyIds?: string[];
}): PracticeSummaryStats {
  const {
    questions,
    topics,
    patterns,
    topicPatterns,
    assignments,
    selectedCompanyIds = [],
  } = params;

  const selectedSet = selectedCompanyIds.length > 0 ? new Set(selectedCompanyIds) : null;
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const patternById = new Map(patterns.map((p) => [p.id, p]));
  const tpById = new Map(topicPatterns.map((tp) => [tp.id, tp]));

  const assignsByQ = new Map<string, QuestionPatternAssignment[]>();
  for (const a of assignments) {
    const arr = assignsByQ.get(a.questionId) ?? [];
    arr.push(a);
    assignsByQ.set(a.questionId, arr);
  }

  const byDifficulty: Record<Difficulty, number> = {
    beginner: 0,
    easy: 0,
    medium: 0,
    hard: 0,
  };
  const platformMap = new Map<Platform, number>();
  const topicCounts = new Map<string, { slug: string; name: string; qIds: Set<string> }>();
  const patternCounts = new Map<
    string,
    { id: string; slug: string; name: string; topicSlug: string; qIds: Set<string> }
  >();

  let verifiedOfficialCount = 0;
  let verifiedReliableCount = 0;
  let communityCount = 0;

  for (const q of questions) {
    byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] ?? 0) + 1;
    platformMap.set(q.platform, (platformMap.get(q.platform) ?? 0) + 1);

    const relevantLinks = selectedSet
      ? q.companies.filter((c) => selectedSet.has(c.companyId))
      : q.companies;
    if (
      relevantLinks.some(
        (c) => c.verificationStatus === "verified" && /official/i.test(c.evidenceType ?? "")
      )
    ) {
      verifiedOfficialCount += 1;
    } else if (relevantLinks.some((c) => c.verificationStatus === "verified")) {
      verifiedReliableCount += 1;
    } else if (relevantLinks.some((c) => c.verificationStatus === "community_reported")) {
      communityCount += 1;
    }

    for (const a of assignsByQ.get(q.id) ?? []) {
      const tp = tpById.get(a.topicPatternId);
      if (!tp) continue;
      const top = topicById.get(tp.topicId);
      const pat = patternById.get(tp.patternId);
      if (top) {
        const entry = topicCounts.get(top.id) ?? {
          slug: top.slug,
          name: top.name,
          qIds: new Set<string>(),
        };
        entry.qIds.add(q.id);
        topicCounts.set(top.id, entry);
      }
      if (pat && top) {
        const entry = patternCounts.get(pat.id) ?? {
          id: pat.id,
          slug: pat.slug,
          name: pat.name,
          topicSlug: top.slug,
          qIds: new Set<string>(),
        };
        entry.qIds.add(q.id);
        patternCounts.set(pat.id, entry);
      }
    }
  }

  return {
    totalQuestions: questions.length,
    byDifficulty,
    platforms: Array.from(platformMap.entries())
      .map(([platform, count]) => ({ platform, count }))
      .sort((a, b) => b.count - a.count),
    topTopics: Array.from(topicCounts.values())
      .map((t) => ({ slug: t.slug, name: t.name, count: t.qIds.size }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    topPatterns: Array.from(patternCounts.values())
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        topicSlug: p.topicSlug,
        count: p.qIds.size,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    verifiedOfficialCount,
    verifiedReliableCount,
    communityCount,
  };
}

/**
 * Builds an ordered or deterministic-shuffled practice session queue capped at requested limit.
 */
export function buildPracticeSessionQueue(
  matchingQuestions: Question[],
  options: { limit: number | "all"; shuffle: boolean; seed?: number }
): Question[] {
  const pool = [...matchingQuestions];
  if (options.shuffle) {
    let s = (options.seed ?? 2026) >>> 0 || 1;
    for (let i = pool.length - 1; i > 0; i -= 1) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
  }
  if (options.limit === "all") return pool;
  return pool.slice(0, Math.max(1, options.limit));
}
