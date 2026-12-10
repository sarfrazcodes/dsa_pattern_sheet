import {
  buildNineMainCurriculumGroups,
  NINE_MAIN_CURRICULUM_GROUPS,
} from "@/domain/curriculumHierarchy";
import type {
  Company,
  Difficulty,
  Pattern,
  Platform,
  ProgressStatus,
  Question,
  QuestionCompany,
  QuestionPatternAssignment,
  RelatedQuestionLink,
  Topic,
  TopicPattern,
  UserQuestionProgress,
  VerificationStatus,
} from "@/domain/types";
import {
  COMPANY_ALIASES_MAP,
  LOCKED_LEETCODE_IDS,
  STATIC_RELATED_QUESTIONS,
  VERIFIED_TAGS_BY_KEY,
} from "./enrichmentFallback";

export interface RawCompanyRow {
  id: string;
  slug: string;
  name: string;
  aliases?: string[] | null;
}

export interface RawQuestionCompanyRow {
  question_id: string;
  company_id: string;
  evidence_source_url: string;
  evidence_type: string;
  verification_status: VerificationStatus;
  source_platform?: string | null;
  date_checked: string;
}

export interface RawRelatedQuestionRow {
  question_id: string;
  related_question_id: string;
  relationship_type: "exact_equivalent" | "similar_concept" | "related_variation";
  notes?: string | null;
}

export function cleanSearchQuery(raw: string): { clean: string; num: number | null } {
  const stripped = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^(grabdsa|leetcode|lc|codeforces|cf|geeksforgeeks|gfg)\s*#?\s*/, "")
    .replace(/^#+/, "")
    .trim();
  const num = /^\d+$/.test(stripped) ? Number.parseInt(stripped, 10) : null;
  return { clean: stripped, num };
}

function getAliasesForCompany(name: string, dbAliases?: string[] | null): string[] {
  const set = new Set<string>(dbAliases ?? []);
  const extra = COMPANY_ALIASES_MAP[name];
  if (extra) {
    for (const a of extra) set.add(a);
  }
  return Array.from(set);
}

/**
 * Hydrates questions and company directory with deterministic GrabDSA #N numbering,
 * tags, premium indicators, verified company associations, and cross-platform links.
 * Safe whether Supabase Migration 009 has been executed or not.
 */
export function enrichQuestionsAndCompanies(params: {
  questions: Question[];
  dbCompanies?: RawCompanyRow[];
  dbQuestionCompanies?: RawQuestionCompanyRow[];
  dbRelatedQuestions?: RawRelatedQuestionRow[];
}): { questions: Question[]; companies: Company[] } {
  const { questions, dbCompanies, dbQuestionCompanies, dbRelatedQuestions } = params;

  const companyById = new Map<string, Company>();

  if (dbCompanies && dbCompanies.length > 0) {
    for (const c of dbCompanies) {
      companyById.set(c.id, {
        id: c.id,
        slug: c.slug,
        name: c.name,
        aliases: getAliasesForCompany(c.name, c.aliases),
      });
    }
  } else {
    // Derive normalized company list from pre-hydrated questions (e.g. LocalDemoRepository)
    for (const q of questions) {
      for (const qc of q.companies ?? []) {
        if (!companyById.has(qc.companyId)) {
          companyById.set(qc.companyId, {
            id: qc.companyId,
            slug: qc.companyName
              .toLowerCase()
              .replace(/&/g, "and")
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
            name: qc.companyName,
            aliases: getAliasesForCompany(qc.companyName),
          });
        }
      }
    }
  }

  const qcByQuestionId = new Map<string, QuestionCompany[]>();
  if (dbQuestionCompanies && dbQuestionCompanies.length > 0) {
    for (const row of dbQuestionCompanies) {
      const comp = companyById.get(row.company_id);
      if (!comp) continue;
      const list = qcByQuestionId.get(row.question_id) ?? [];
      list.push({
        companyId: comp.id,
        companyName: comp.name,
        evidenceSourceUrl: row.evidence_source_url,
        evidenceType: row.evidence_type,
        verificationStatus: row.verification_status,
        sourcePlatform: row.source_platform ?? undefined,
        dateChecked: row.date_checked,
      });
      qcByQuestionId.set(row.question_id, list);
    }
  }

  // First pass: assign numbers, tags, premium flag, and companies
  const enriched: Question[] = questions.map((q, idx) => {
    const key = `${q.platform}:${q.platformProblemId}`;
    const tags =
      q.tags && q.tags.length > 0
        ? q.tags
        : VERIFIED_TAGS_BY_KEY[key] ?? [];
    const isPremium =
      q.isPremium !== undefined
        ? q.isPremium
        : q.platform === "leetcode" && LOCKED_LEETCODE_IDS.has(q.platformProblemId);
    const companies = qcByQuestionId.get(q.id) ?? q.companies ?? [];

    return {
      ...q,
      questionNumber: q.questionNumber ?? idx + 1,
      tags,
      isPremium,
      companies: [...companies].sort((a, b) => a.companyName.localeCompare(b.companyName)),
    };
  });

  // Second pass: resolve cross-platform related questions & GFG alternatives
  const byId = new Map(enriched.map((q) => [q.id, q]));
  const byKey = new Map(enriched.map((q) => [`${q.platform}:${q.platformProblemId}`, q]));
  const relatedByQId = new Map<string, RelatedQuestionLink[]>();

  const pushRelated = (sourceId: string, target: Question, type: RelatedQuestionLink["relationshipType"], notes: string) => {
    if (sourceId === target.id) return;
    const list = relatedByQId.get(sourceId) ?? [];
    if (list.some((item) => item.relatedQuestionId === target.id)) return;
    list.push({
      relatedQuestionId: target.id,
      title: target.title,
      platform: target.platform,
      platformProblemId: target.platformProblemId,
      canonicalUrl: target.canonicalUrl,
      difficulty: target.difficulty,
      relationshipType: type,
      notes,
    });
    relatedByQId.set(sourceId, list);
  };

  if (dbRelatedQuestions && dbRelatedQuestions.length > 0) {
    for (const r of dbRelatedQuestions) {
      const target = byId.get(r.related_question_id);
      if (target) {
        pushRelated(r.question_id, target, r.relationship_type, r.notes ?? "");
      }
    }
  } else {
    for (const rel of STATIC_RELATED_QUESTIONS) {
      const fromQ = byKey.get(rel.fromKey);
      const toQ = byKey.get(rel.toKey);
      if (!fromQ || !toQ) continue;
      pushRelated(fromQ.id, toQ, rel.relationshipType, rel.notes);
      if (rel.relationshipType === "exact_equivalent" || rel.relationshipType === "similar_concept") {
        pushRelated(toQ.id, fromQ, rel.relationshipType, rel.notes);
      }
    }
  }

  const finalQuestions = enriched.map((q) => ({
    ...q,
    relatedQuestions: relatedByQId.get(q.id) ?? q.relatedQuestions ?? [],
  }));

  const companies = Array.from(companyById.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return { questions: finalQuestions, companies };
}

export type EvidenceFilterMode =
  | "all"
  | "verified_official"
  | "verified_reliable"
  | "community";

export interface SearchFilterOptions {
  query?: string;
  platform?: "all" | Platform;
  difficulty?: "all" | Difficulty;
  topicSlug?: string;
  patternId?: string;
  companyIds?: string[];
  status?: "all" | ProgressStatus;
  hasCompanies?: boolean;
  verifiedCompaniesOnly?: boolean;
  evidenceFilter?: EvidenceFilterMode;
  hasRelated?: boolean;
  premiumFilter?: "all" | "free" | "premium";
  sort?: "rank" | "number_asc" | "title_asc" | "difficulty_asc" | "platform_asc";
  page?: number;
  pageSize?: number;
}

export interface RankedQuestionContext {
  topicNames: string[];
  topicSlugs: string[];
  patternIds: string[];
  patternNames: string[];
  companyAliasesMap: Map<string, string[]>;
}

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  beginner: 1,
  easy: 2,
  medium: 3,
  hard: 4,
};

export function resolveTopicSlugsForFilter(topicSlug: string | undefined, topics: Topic[]): Set<string> | null {
  if (!topicSlug || topicSlug === "all") return null;
  const groupDef = NINE_MAIN_CURRICULUM_GROUPS.find((g) => g.slug === topicSlug);
  if (groupDef) {
    if (groupDef.isCoreTopic && groupDef.primaryTopicSlug) {
      return new Set([groupDef.primaryTopicSlug]);
    }
    const coreSet = new Set(
      NINE_MAIN_CURRICULUM_GROUPS.filter((g) => g.isCoreTopic && g.primaryTopicSlug).map(
        (g) => g.primaryTopicSlug as string
      )
    );
    return new Set(topics.filter((t) => !coreSet.has(t.slug)).map((t) => t.slug));
  }
  const direct = topics.find((t) => t.slug === topicSlug);
  return direct ? new Set([direct.slug]) : new Set([topicSlug]);
}

export function buildScopedPatternList(params: {
  topicSlug: string | undefined;
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
}): Pattern[] {
  const { topicSlug, topics, patterns, topicPatterns } = params;
  const allowedSlugs = resolveTopicSlugsForFilter(topicSlug, topics);
  if (!allowedSlugs) return patterns;

  const allowedTopicIds = new Set(topics.filter((t) => allowedSlugs.has(t.slug)).map((t) => t.id));
  const allowedPatternIds = new Set(
    topicPatterns.filter((tp) => allowedTopicIds.has(tp.topicId)).map((tp) => tp.patternId)
  );
  return patterns.filter((p) => allowedPatternIds.has(p.id));
}

export function getTopicFilterOptions(topics: Topic[]): Array<{ value: string; label: string; isGroup: boolean }> {
  const groups = buildNineMainCurriculumGroups({
    topics,
    patterns: [],
    topicPatterns: [],
    questions: [],
    assignments: [],
    progressByQuestionId: {},
  });

  const options: Array<{ value: string; label: string; isGroup: boolean }> = groups.map((g) => ({
    value: g.def.slug,
    label: g.def.name,
    isGroup: true,
  }));

  const coreSlugs = new Set(groups.flatMap((g) => (g.def.isCoreTopic && g.def.primaryTopicSlug ? [g.def.primaryTopicSlug] : [])));
  const subtopics = topics
    .filter((t) => !coreSlugs.has(t.slug))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const sub of subtopics) {
    options.push({
      value: sub.slug,
      label: `  ↳ ${sub.name}`,
      isGroup: false,
    });
  }

  return options;
}

export function scoreQuestionMatch(
  q: Question,
  rawQuery: string,
  ctx: RankedQuestionContext
): number {
  const { clean, num } = cleanSearchQuery(rawQuery);
  if (!clean) return 10;

  const pidLower = q.platformProblemId.toLowerCase();
  const titleLower = q.title.toLowerCase();
  const urlLower = q.canonicalUrl.toLowerCase();

  const slugMatch =
    clean.length >= 2 &&
    (urlLower.endsWith(`/${clean}/1`) || urlLower.endsWith(`/${clean}`) || urlLower.endsWith(`/${clean}/`));

  if (pidLower === clean || slugMatch) {
    return 100;
  }
  if (num !== null && q.questionNumber === num) {
    return 95;
  }
  if (titleLower === clean) {
    return 90;
  }
  if (clean.length >= 2 && pidLower.startsWith(clean)) {
    return 82;
  }
  if (titleLower.startsWith(clean)) {
    return 75;
  }
  if (clean.length >= 2 && titleLower.includes(clean)) {
    return 60;
  }
  if (
    (num === null && clean.length >= 2 && urlLower.includes(clean)) ||
    (num === null && clean.length >= 2 && q.learningObjective.toLowerCase().includes(clean)) ||
    (q.tags ?? []).some((tg) => {
      const tLow = tg.toLowerCase();
      return tLow === clean || (num === null && clean.length >= 2 && tLow.includes(clean));
    })
  ) {
    return 45;
  }

  const metaMatch =
    ctx.patternNames.some((n) => n.toLowerCase().includes(clean)) ||
    ctx.topicNames.some((n) => n.toLowerCase().includes(clean)) ||
    q.companies.some((c) => {
      if (c.companyName.toLowerCase().includes(clean)) return true;
      const aliases = ctx.companyAliasesMap.get(c.companyName) ?? [];
      return aliases.some((al) => al.toLowerCase().includes(clean));
    });

  if (metaMatch) return 30;

  // Multi-word AND matching (e.g. "Graph BFS", "Google Arrays", "Tree LCA")
  const tokens = clean.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length >= 2) {
    const companyText = q.companies
      .flatMap((c) => [c.companyName, ...(ctx.companyAliasesMap.get(c.companyName) ?? [])])
      .join(" ");
    const haystack = [
      q.title,
      q.platformProblemId,
      q.learningObjective,
      ...(q.tags ?? []),
      ...ctx.topicNames,
      ...ctx.patternNames,
      companyText,
    ]
      .join(" ")
      .toLowerCase();

    if (tokens.every((tok) => haystack.includes(tok))) {
      return 20;
    }
  }

  return 0;
}

export function filterAndRankQuestions(params: {
  questions: Question[];
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  assignments: QuestionPatternAssignment[];
  companies?: Company[];
  progressByQuestionId?: Record<string, UserQuestionProgress>;
  isGuest?: boolean;
  filters: SearchFilterOptions;
}): {
  items: Question[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
} {
  const {
    questions,
    topics,
    patterns,
    topicPatterns,
    assignments,
    companies = [],
    progressByQuestionId = {},
    isGuest = false,
    filters,
  } = params;

  const topicById = new Map(topics.map((t) => [t.id, t]));
  const patternById = new Map(patterns.map((p) => [p.id, p]));
  const tpById = new Map(topicPatterns.map((tp) => [tp.id, tp]));

  const companyAliasesMap = new Map<string, string[]>();
  for (const c of companies) {
    companyAliasesMap.set(c.name, c.aliases ?? []);
  }
  for (const [k, v] of Object.entries(COMPANY_ALIASES_MAP)) {
    if (!companyAliasesMap.has(k)) companyAliasesMap.set(k, v);
  }

  const assignsByQId = new Map<string, QuestionPatternAssignment[]>();
  for (const a of assignments) {
    const list = assignsByQId.get(a.questionId) ?? [];
    list.push(a);
    assignsByQId.set(a.questionId, list);
  }

  const allowedTopicSlugs = resolveTopicSlugsForFilter(filters.topicSlug, topics);
  const selectedCompanySet =
    filters.companyIds && filters.companyIds.length > 0 ? new Set(filters.companyIds) : null;
  const queryText = (filters.query ?? "").trim();

  const scored: Array<{ question: Question; score: number }> = [];

  for (const q of questions) {
    if (filters.platform && filters.platform !== "all" && q.platform !== filters.platform) continue;
    if (filters.difficulty && filters.difficulty !== "all" && q.difficulty !== filters.difficulty) continue;

    if (filters.premiumFilter === "free" && q.isPremium) continue;
    if (filters.premiumFilter === "premium" && !q.isPremium) continue;

    const qAssigns = assignsByQId.get(q.id) ?? [];
    const qTopicNames: string[] = [];
    const qTopicSlugs: string[] = [];
    const qPatternIds: string[] = [];
    const qPatternNames: string[] = [];

    for (const a of qAssigns) {
      const tp = tpById.get(a.topicPatternId);
      if (!tp) continue;
      const t = topicById.get(tp.topicId);
      const p = patternById.get(tp.patternId);
      if (t) {
        qTopicNames.push(t.name);
        qTopicSlugs.push(t.slug);
      }
      if (p) {
        qPatternIds.push(p.id);
        qPatternNames.push(p.name);
      }
    }

    if (allowedTopicSlugs && !qTopicSlugs.some((slug) => allowedTopicSlugs.has(slug))) continue;
    if (filters.patternId && filters.patternId !== "all" && !qPatternIds.includes(filters.patternId)) continue;

    const qCompanies = filters.verifiedCompaniesOnly
      ? q.companies.filter((c) => c.verificationStatus === "verified")
      : q.companies;

    const evidenceMatchingCompanies =
      filters.evidenceFilter && filters.evidenceFilter !== "all"
        ? qCompanies.filter((c) => {
            if (filters.evidenceFilter === "verified_official") {
              return (
                c.verificationStatus === "verified" &&
                /official/i.test(c.evidenceType ?? "")
              );
            }
            if (filters.evidenceFilter === "verified_reliable") {
              return (
                c.verificationStatus === "verified" &&
                !/official/i.test(c.evidenceType ?? "")
              );
            }
            return c.verificationStatus === "community_reported";
          })
        : qCompanies;

    if (filters.hasCompanies && evidenceMatchingCompanies.length === 0) continue;
    if (
      filters.evidenceFilter &&
      filters.evidenceFilter !== "all" &&
      evidenceMatchingCompanies.length === 0
    ) {
      continue;
    }
    if (
      selectedCompanySet &&
      !evidenceMatchingCompanies.some((c) => selectedCompanySet.has(c.companyId))
    ) {
      continue;
    }
    if (filters.hasRelated && (q.relatedQuestions?.length ?? 0) === 0) continue;

    if (filters.status && filters.status !== "all") {
      if (isGuest) {
        if (filters.status !== "not_started") continue;
      } else {
        const st = progressByQuestionId[q.id]?.status ?? "not_started";
        if (st !== filters.status) continue;
      }
    }

    const score = scoreQuestionMatch(q, queryText, {
      topicNames: qTopicNames,
      topicSlugs: qTopicSlugs,
      patternIds: qPatternIds,
      patternNames: qPatternNames,
      companyAliasesMap,
    });

    if (queryText && score <= 0) continue;
    scored.push({ question: q, score });
  }

  const sortMode = filters.sort ?? (queryText ? "rank" : "number_asc");
  scored.sort((a, b) => {
    if (sortMode === "rank" && a.score !== b.score) {
      return b.score - a.score;
    }
    if (sortMode === "title_asc") {
      const t = a.question.title.localeCompare(b.question.title);
      if (t !== 0) return t;
    } else if (sortMode === "difficulty_asc") {
      const d = DIFFICULTY_RANK[a.question.difficulty] - DIFFICULTY_RANK[b.question.difficulty];
      if (d !== 0) return d;
    } else if (sortMode === "platform_asc") {
      const p = a.question.platform.localeCompare(b.question.platform);
      if (p !== 0) return p;
    }
    const na = a.question.questionNumber ?? Number.MAX_SAFE_INTEGER;
    const nb = b.question.questionNumber ?? Number.MAX_SAFE_INTEGER;
    if (na !== nb) return na - nb;
    return a.question.title.localeCompare(b.question.title);
  });

  const pageSize = Math.max(1, Math.min(100, filters.pageSize ?? 30));
  const totalCount = scored.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.max(1, Math.min(totalPages, filters.page ?? 1));
  const start = (safePage - 1) * pageSize;

  return {
    items: scored.slice(start, start + pageSize).map((x) => x.question),
    totalCount,
    page: safePage,
    pageSize,
    totalPages,
  };
}
