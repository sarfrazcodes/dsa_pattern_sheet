import type { DsaSnapshot } from "@/lib/repositories/types";
import { buildNineMainCurriculumGroups } from "./curriculumHierarchy";
import { calculateTopicPatternProgress } from "./progress";
import type { ProgressStats, Question, RecognitionAttempt } from "./types";

export type PatternMasteryFilterStatus =
  | "not_started"
  | "practicing"
  | "mastery_eligible"
  | "mastered";

export interface PatternProgressRow {
  topicPatternId: string;
  topicId: string;
  topicSlug: string;
  topicName: string;
  patternId: string;
  patternSlug: string;
  patternName: string;
  stats: ProgressStats;
  isEligible: boolean;
  isMastered: boolean;
  masteredAt: string | null;
  status: PatternMasteryFilterStatus;
}

export interface ProfileOverviewMetrics {
  totalQuestions: number;
  totalSolved: number;
  totalAttempted: number;
  questionsRequiringRevision: number;
  patternsPractised: number;
  patternsMastered: number;
  masteryEligibleCount: number;
  overallCompletionPercent: number;
}

export interface PlatformBreakdownRow {
  key: "leetcode" | "codeforces" | "custom";
  label: string;
  total: number;
  solved: number;
  attempted: number;
  completionPercent: number;
}

export interface ActivityDayBucket {
  date: string; // YYYY-MM-DD in local/selected timezone
  solvedCount: number;
  recognitionCount: number;
  totalActivity: number;
}

export interface ProfileActivitySummary {
  weeklySolvedCount: number;
  weeklyActivityCount: number;
  currentStreakDays: number;
  heatmapDays: ActivityDayBucket[];
  recentSolved: Array<{ question: Question; solvedAt: string }>;
  recentAttempts: Array<{ attempt: RecognitionAttempt; questionTitle: string }>;
  revisionWorkload: number;
}

export interface ProfileAchievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export function isTopicPatternMasteryEligible(stats: ProgressStats): boolean {
  if (stats.total === 0) return false;
  const pctOk = stats.solved / stats.total >= 0.8;
  const minCountOk = stats.total < 5 ? stats.solved === stats.total : stats.solved >= 5;
  return pctOk && minCountOk;
}

export function calculatePatternProgressRows(snapshot: DsaSnapshot): PatternProgressRow[] {
  const topicById = new Map(snapshot.topics.map((t) => [t.id, t]));
  const patternById = new Map(snapshot.patterns.map((p) => [p.id, p]));
  const masteryMap = snapshot.patternMasteryByTopicPatternId ?? {};

  return snapshot.topicPatterns
    .map((tp) => {
      const topic = topicById.get(tp.topicId);
      const pattern = patternById.get(tp.patternId);
      const stats = calculateTopicPatternProgress(
        tp.id,
        snapshot.assignments,
        snapshot.questions,
        snapshot.progressByQuestionId
      );
      const isEligible = isTopicPatternMasteryEligible(stats);
      const mastery = masteryMap[tp.id];
      const isMastered = Boolean(isEligible && mastery?.confirmationStatus === "confirmed");

      let status: PatternMasteryFilterStatus = "not_started";
      if (isMastered) {
        status = "mastered";
      } else if (isEligible) {
        status = "mastery_eligible";
      } else if (stats.solved + stats.attempted + stats.needsRevision > 0) {
        status = "practicing";
      }

      return {
        topicPatternId: tp.id,
        topicId: tp.topicId,
        topicSlug: topic?.slug ?? "",
        topicName: topic?.name ?? "Unknown Topic",
        patternId: tp.patternId,
        patternSlug: tp.slug,
        patternName: pattern?.name ?? tp.slug,
        stats,
        isEligible,
        isMastered,
        masteredAt: isMastered ? mastery?.masteredAt ?? null : null,
        status,
      };
    })
    .sort((a, b) => a.topicName.localeCompare(b.topicName) || a.patternName.localeCompare(b.patternName));
}

export function calculateProfileOverview(snapshot: DsaSnapshot): ProfileOverviewMetrics {
  const publishedQuestions = snapshot.questions.filter((q) => q.isPublished);
  let totalSolved = 0;
  let totalAttempted = 0;
  let questionsRequiringRevision = 0;

  for (const q of publishedQuestions) {
    const p = snapshot.progressByQuestionId[q.id];
    if (!p) continue;
    if (p.status === "solved") totalSolved += 1;
    if (p.status === "attempted" || p.status === "needs_revision" || p.status === "solved" || p.attempts > 0) {
      totalAttempted += 1;
    }
    if (p.status === "needs_revision") questionsRequiringRevision += 1;
  }

  const patternRows = calculatePatternProgressRows(snapshot);
  const practisedPatternIds = new Set<string>();
  const masteredPatternIds = new Set<string>();
  let masteryEligibleCount = 0;

  for (const row of patternRows) {
    if (row.stats.solved + row.stats.attempted + row.stats.needsRevision > 0) {
      practisedPatternIds.add(row.patternId);
    }
    if (row.isMastered) {
      masteredPatternIds.add(row.patternId);
    } else if (row.isEligible) {
      masteryEligibleCount += 1;
    }
  }

  const totalQuestions = publishedQuestions.length;
  const overallCompletionPercent =
    totalQuestions === 0 ? 0 : Math.round((totalSolved / totalQuestions) * 100);

  return {
    totalQuestions,
    totalSolved,
    totalAttempted,
    questionsRequiringRevision,
    patternsPractised: practisedPatternIds.size,
    patternsMastered: masteredPatternIds.size,
    masteryEligibleCount,
    overallCompletionPercent,
  };
}

export function calculatePlatformBreakdown(snapshot: DsaSnapshot): PlatformBreakdownRow[] {
  const published = snapshot.questions.filter((q) => q.isPublished);
  const buckets: Array<{ key: "leetcode" | "codeforces" | "custom"; label: string; items: Question[] }> = [
    {
      key: "leetcode",
      label: "LeetCode",
      items: published.filter((q) => !q.isCustom && q.platform === "leetcode"),
    },
    {
      key: "codeforces",
      label: "Codeforces",
      items: published.filter((q) => !q.isCustom && q.platform === "codeforces"),
    },
    {
      key: "custom",
      label: "User-Added Questions",
      items: published.filter((q) => Boolean(q.isCustom)),
    },
  ];

  return buckets.map((b) => {
    let solved = 0;
    let attempted = 0;
    for (const q of b.items) {
      const st = snapshot.progressByQuestionId[q.id]?.status;
      if (st === "solved") solved += 1;
      else if (st === "attempted" || st === "needs_revision") attempted += 1;
    }
    const total = b.items.length;
    return {
      key: b.key,
      label: b.label,
      total,
      solved,
      attempted,
      completionPercent: total === 0 ? 0 : Math.round((solved / total) * 100),
    };
  });
}

function toLocalDateKey(iso: string, timeZone?: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone || undefined,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    return y && m && d ? `${y}-${m}-${d}` : null;
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function calculateActivitySummary(
  snapshot: DsaSnapshot,
  options?: { now?: Date; timeZone?: string }
): ProfileActivitySummary {
  const now = options?.now ?? new Date();
  const timeZone = options?.timeZone;
  const qMap = new Map(snapshot.questions.map((q) => [q.id, q]));

  const solvedPerDay = new Map<string, number>();
  const recognitionPerDay = new Map<string, number>();
  const recentSolved: Array<{ question: Question; solvedAt: string }> = [];
  let revisionWorkload = 0;

  for (const progress of Object.values(snapshot.progressByQuestionId)) {
    if (progress.status === "needs_revision") {
      revisionWorkload += 1;
    }
    if (progress.status === "solved") {
      const ts = progress.solvedAt || progress.updatedAt;
      const dayKey = ts ? toLocalDateKey(ts, timeZone) : null;
      if (dayKey) {
        solvedPerDay.set(dayKey, (solvedPerDay.get(dayKey) ?? 0) + 1);
      }
      const q = qMap.get(progress.questionId);
      if (q && ts) {
        recentSolved.push({ question: q, solvedAt: ts });
      }
    }
  }

  for (const attempt of snapshot.recognitionAttempts) {
    const dayKey = attempt.attemptedAt ? toLocalDateKey(attempt.attemptedAt, timeZone) : null;
    if (dayKey) {
      recognitionPerDay.set(dayKey, (recognitionPerDay.get(dayKey) ?? 0) + 1);
    }
  }

  recentSolved.sort((a, b) => b.solvedAt.localeCompare(a.solvedAt));

  // Build 28-day heatmap ending today
  const heatmapDays: ActivityDayBucket[] = [];
  let weeklySolvedCount = 0;
  let weeklyActivityCount = 0;
  for (let i = 27; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400_000);
    const key = toLocalDateKey(d.toISOString(), timeZone) ?? d.toISOString().slice(0, 10);
    const count = solvedPerDay.get(key) ?? 0;
    const recCount = recognitionPerDay.get(key) ?? 0;
    const totalActivity = count + recCount;
    heatmapDays.push({
      date: key,
      solvedCount: count,
      recognitionCount: recCount,
      totalActivity,
    });
    if (i < 7) {
      weeklySolvedCount += count;
      weeklyActivityCount += totalActivity;
    }
  }

  // Genuine daily streak ending today or yesterday
  let currentStreakDays = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(now.getTime() - i * 86400_000);
    const key = toLocalDateKey(d.toISOString(), timeZone) ?? d.toISOString().slice(0, 10);
    const count = (solvedPerDay.get(key) ?? 0) + (recognitionPerDay.get(key) ?? 0);
    if (count > 0) {
      currentStreakDays += 1;
    } else if (i === 0) {
      // Allow streak to continue if user hasn't recorded activity yet today
      continue;
    } else {
      break;
    }
  }

  const recentAttempts = snapshot.recognitionAttempts.slice(0, 8).map((attempt) => ({
    attempt,
    questionTitle: qMap.get(attempt.questionId)?.title ?? "Question",
  }));

  return {
    weeklySolvedCount,
    weeklyActivityCount,
    currentStreakDays,
    heatmapDays,
    recentSolved: recentSolved.slice(0, 8),
    recentAttempts,
    revisionWorkload,
  };
}

export function calculateAchievements(
  snapshot: DsaSnapshot,
  overview: ProfileOverviewMetrics
): ProfileAchievement[] {
  const nineGroups = buildNineMainCurriculumGroups({
    topics: snapshot.topics,
    patterns: snapshot.patterns,
    topicPatterns: snapshot.topicPatterns,
    assignments: snapshot.assignments,
    questions: snapshot.questions,
    progressByQuestionId: snapshot.progressByQuestionId,
  });
  const anyTopicCompleted = nineGroups.some(
    (g) => g.stats.total > 0 && g.stats.solved === g.stats.total
  );

  return [
    {
      id: "first-solved",
      title: "First Question Solved",
      description: "Solved your first curated DSA problem.",
      unlocked: overview.totalSolved >= 1,
    },
    {
      id: "first-pattern-practised",
      title: "First Pattern Practised",
      description: "Attempted or solved a problem in a pattern module.",
      unlocked: overview.patternsPractised >= 1,
    },
    {
      id: "first-pattern-mastered",
      title: "First Pattern Mastered",
      description: "Reached 80%+ (min 5 solved) and confirmed mastery.",
      unlocked: overview.patternsMastered >= 1,
    },
    {
      id: "ten-solved",
      title: "10 Problems Solved",
      description: "Solved 10 distinct questions across the curriculum.",
      unlocked: overview.totalSolved >= 10,
    },
    {
      id: "fifty-solved",
      title: "50 Problems Solved",
      description: "Solved 50 distinct questions across the curriculum.",
      unlocked: overview.totalSolved >= 50,
    },
    {
      id: "first-topic-completed",
      title: "First Topic Completed",
      description: "Solved 100% of distinct questions in one main learning area.",
      unlocked: anyTopicCompleted,
    },
  ];
}
