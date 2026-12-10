"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Layers,
  Lock,
  RotateCcw,
  Target,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useDsa } from "@/context/DsaContext";
import {
  calculateGlobalProgress,
  calculateRecognitionStats,
  calculateTopicProgress,
} from "@/domain/progress";
import { calculateProfileOverview } from "@/domain/profileMetrics";
import { calculateDetailedRecognitionBreakdown } from "@/domain/recognitionQuiz";
import { buildCompanyDirectoryFromQuestions } from "@/domain/practiceSession";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function DashboardPage() {
  const router = useRouter();
  const { profile } = useAuth();
  const { snapshot, isGuest, loadState, loadError, retryLoad } = useDsa();
  const [selectedCompanySlug, setSelectedCompanySlug] = useState<string>("");

  const overview = useMemo(() => calculateProfileOverview(snapshot), [snapshot]);

  const companyDirectory = useMemo(
    () =>
      buildCompanyDirectoryFromQuestions(snapshot.companies ?? [], snapshot.questions).filter(
        (d) => d.questionCount > 0
      ),
    [snapshot.companies, snapshot.questions]
  );

  if (loadState === "loading") {
    return (
      <DsaLoadingState
        label="Loading your GrabDSA workspace..."
        variant="cards"
        count={4}
      />
    );
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const globalStats = calculateGlobalProgress(
    snapshot.questions,
    snapshot.progressByQuestionId
  );

  const recognitionProgress = snapshot.recognitionProgressByChallengeId ?? {};
  const recognitionStats = calculateRecognitionStats(
    snapshot.recognitionAttempts,
    snapshot.topicPatterns,
    snapshot.topics,
    snapshot.patterns,
    recognitionProgress
  );
  const recognitionBreakdown = calculateDetailedRecognitionBreakdown(
    snapshot.recognitionAttempts,
    snapshot.patternRecognitionQuestions,
    snapshot.topics,
    recognitionProgress,
    snapshot.patterns
  );

  const topicsExplored = isGuest
    ? 0
    : snapshot.topics.filter((t) => {
        const s = calculateTopicProgress(
          t.id,
          snapshot.topicPatterns,
          snapshot.assignments,
          snapshot.questions,
          snapshot.progressByQuestionId
        );
        return s.solved + s.attempted + s.needsRevision > 0;
      }).length;

  const patternsPractised = isGuest ? 0 : overview.patternsPractised;

  // Determine a genuine, single Recommended Next Action from user state
  const revisionCandidate = !isGuest
    ? snapshot.questions.find((q) => {
        const p = snapshot.progressByQuestionId[q.id];
        return p?.status === "needs_revision" || Boolean(p?.revisionDueAt);
      })
    : undefined;

  const inProgressCandidate = !isGuest
    ? snapshot.questions.find(
        (q) => snapshot.progressByQuestionId[q.id]?.status === "attempted"
      )
    : undefined;

  const firstUnattempted = !isGuest
    ? snapshot.questions.find(
        (q) => (snapshot.progressByQuestionId[q.id]?.status ?? "not_started") === "not_started"
      )
    : undefined;

  const hasAnyActivity =
    !isGuest &&
    (globalStats.solved > 0 ||
      globalStats.attempted > 0 ||
      recognitionStats.totalAttempts > 0);

  const journeyTopics = snapshot.topics
    .filter((t) => snapshot.topicPatterns.some((tp) => tp.topicId === t.id))
    .slice(0, 6)
    .map((t) => ({
      topic: t,
      stats: calculateTopicProgress(
        t.id,
        snapshot.topicPatterns,
        snapshot.assignments,
        snapshot.questions,
        isGuest ? {} : snapshot.progressByQuestionId
      ),
    }));

  const featuredCompanies = companyDirectory.slice(0, 6);

  const handleOpenCompanyPractice = () => {
    if (selectedCompanySlug) {
      router.push(`/practice/${selectedCompanySlug}`);
    } else {
      router.push("/practice");
    }
  };

  return (
    <div className="space-y-5 pb-10 sm:space-y-7 sm:pb-12">
      {/* 1. Welcome & Product Purpose + 2. Primary Actions */}
      <section className="surface-panel rounded-[12px] p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="font-mono text-[11px] text-[var(--accent)] sm:text-xs">
              {isGuest
                ? "Public Workspace Preview"
                : profile?.displayName
                  ? `Signed in as ${profile.displayName}`
                  : "Study Workspace"}
            </p>
            <h1 className="mt-1 font-serif text-2xl leading-tight text-[var(--text)] sm:text-4xl">
              {isGuest || !profile?.displayName
                ? "Welcome to GrabDSA"
                : `Welcome to GrabDSA, ${profile.displayName.split(" ")[0]}`}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Learn DSA by patterns, practise coding questions, prepare for companies, and track
              your progress.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:shrink-0">
            <Link
              href="/topics"
              className="btn-3d btn-3d-primary min-h-[44px] justify-center px-4 py-2 text-xs sm:text-sm"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>Explore Topics</span>
            </Link>
            <Link
              href="/pattern-recognition"
              className="btn-3d btn-3d-secondary min-h-[44px] justify-center px-4 py-2 text-xs sm:text-sm"
            >
              <Compass className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
              <span>
                {!isGuest && recognitionBreakdown.uniqueAttempted > 0
                  ? "Continue Recognition"
                  : "Start Pattern Recognition"}
              </span>
            </Link>
            <Link
              href="/practice"
              className="btn-3d btn-3d-secondary min-h-[44px] justify-center px-4 py-2 text-xs sm:text-sm"
            >
              <Building2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>Practice Questions</span>
            </Link>
          </div>
        </div>

        {isGuest ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              <span>
                You can browse all public topics, pattern guides, and company practice lists right
                now. Sign in to save solved progress and personal notes.
              </span>
            </div>
            <Link
              href="/login?redirect=%2Fdashboard"
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Sign in →
            </Link>
          </div>
        ) : null}
      </section>

      {/* 3. Simple Progress Overview (4 Clean Metrics, Zero Clutter) */}
      <section aria-label="Progress Overview" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="surface-panel rounded-[10px] p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">
            Questions Solved
          </div>
          <div className="mt-1 flex items-baseline gap-1 font-serif text-2xl text-[var(--text)]">
            <span>{isGuest ? 0 : globalStats.solved}</span>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              /{globalStats.total}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
            <div
              className="h-full rounded-full bg-[var(--accent)]"
              style={{ width: `${isGuest ? 0 : globalStats.completionPercent}%` }}
            />
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">
            Patterns Practised
          </div>
          <div className="mt-1 flex items-baseline gap-1 font-serif text-2xl text-[var(--text)]">
            <span>{patternsPractised}</span>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              /{snapshot.topicPatterns.length}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
            <div
              className="h-full rounded-full bg-[var(--accent)]"
              style={{
                width: `${Math.round(
                  (patternsPractised / Math.max(1, snapshot.topicPatterns.length)) * 100
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">
            Topics Explored
          </div>
          <div className="mt-1 flex items-baseline gap-1 font-serif text-2xl text-[var(--text)]">
            <span>{topicsExplored}</span>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              /{snapshot.topics.length}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
            <div
              className="h-full rounded-full bg-[var(--accent-secondary)]"
              style={{
                width: `${Math.round(
                  (topicsExplored / Math.max(1, snapshot.topics.length)) * 100
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">
            Recognition Accuracy
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-1 font-serif text-2xl text-[var(--text)]">
            <span>{isGuest ? 0 : recognitionBreakdown.overallAccuracyPercent}%</span>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              ({isGuest ? 0 : recognitionBreakdown.uniqueAttempted}/
              {recognitionBreakdown.totalQuestions})
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
            <div
              className="h-full rounded-full bg-[var(--accent-secondary)]"
              style={{ width: `${isGuest ? 0 : recognitionBreakdown.overallAccuracyPercent}%` }}
            />
          </div>
          {!isGuest ? (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-[var(--text-secondary)]">
              <span>{recognitionBreakdown.solvedCount} solved</span>
              <span>{recognitionBreakdown.latestIncorrectCount} retry</span>
            </div>
          ) : null}
        </div>
      </section>

      {/* 4. Recommended Next Action + 5. Company Preparation Shortcut */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Recommended Next Action */}
        <section className="surface-panel flex flex-col justify-between rounded-[12px] p-4 sm:p-5 lg:col-span-6">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
              <Target className="h-3.5 w-3.5" />
              <span>Recommended Next Action</span>
            </div>

            {revisionCandidate ? (
              <>
                <h2 className="mt-1.5 font-serif text-xl text-[var(--text)]">
                  Revisit for Revision: {revisionCandidate.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  This problem is scheduled in your revision queue. Reinforce the pattern and
                  review your notes before tackling new variations.
                </p>
              </>
            ) : inProgressCandidate ? (
              <>
                <h2 className="mt-1.5 font-serif text-xl text-[var(--text)]">
                  Finish In-Progress Problem: {inProgressCandidate.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {inProgressCandidate.learningObjective ||
                    "You started this problem previously — revisit and lock in your solution."}
                </p>
              </>
            ) : hasAnyActivity && firstUnattempted ? (
              <>
                <h2 className="mt-1.5 font-serif text-xl text-[var(--text)]">
                  Next Problem: {firstUnattempted.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {firstUnattempted.learningObjective}
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-1.5 font-serif text-xl text-[var(--text)]">
                  Start with Structured Topics &amp; Patterns
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  Explore the 9 core curriculum tracks, read pattern intuitions, or try a blind
                  Pattern Recognition round to test your problem identification skills.
                </p>
              </>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {revisionCandidate ? (
              <Link
                href="/revision"
                className="btn-3d btn-3d-primary min-h-[40px] px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Open Revision Queue</span>
              </Link>
            ) : inProgressCandidate ? (
              <a
                href={inProgressCandidate.canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d btn-3d-primary min-h-[40px] px-4 py-2 text-xs"
              >
                <span>Resume Problem</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : hasAnyActivity && firstUnattempted ? (
              <a
                href={firstUnattempted.canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d btn-3d-primary min-h-[40px] px-4 py-2 text-xs"
              >
                <span>Open Problem</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                href="/topics"
                className="btn-3d btn-3d-primary min-h-[40px] px-4 py-2 text-xs"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Browse Curriculum</span>
              </Link>
            )}

            {!isGuest ? (
              <Link
                href="/my-learning/solved"
                className="btn-3d btn-3d-secondary min-h-[40px] px-4 py-2 text-xs"
              >
                <BookmarkCheck className="h-3.5 w-3.5" />
                <span>My Solved ({globalStats.solved})</span>
              </Link>
            ) : (
              <Link
                href="/about"
                className="btn-3d btn-3d-secondary min-h-[40px] px-4 py-2 text-xs"
              >
                <span>How GrabDSA Works</span>
              </Link>
            )}
          </div>
        </section>

        {/* Company Preparation Shortcut */}
        <section className="surface-panel flex flex-col justify-between rounded-[12px] p-4 sm:p-5 lg:col-span-6">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-secondary)]">
              <Building2 className="h-3.5 w-3.5" />
              <span>Interview Prep</span>
            </div>
            <h2 className="mt-1.5 font-serif text-xl text-[var(--text)]">
              Prepare for Your Target Company
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Pick a company below to open its verified and reported DSA question collection, or
              browse all {globalStats.total} problems in Practice.
            </p>

            {featuredCompanies.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {featuredCompanies.map((entry) => (
                  <Link
                    key={entry.company.id}
                    href={`/practice/${entry.company.slug}`}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>{entry.company.name}</span>
                    <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                      {entry.questionCount}
                    </span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              value={selectedCompanySlug}
              onChange={(e) => setSelectedCompanySlug(e.target.value)}
              aria-label="Choose target company"
              className="min-h-[42px] flex-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs text-[var(--text)] sm:text-sm"
            >
              <option value="">All Companies ({globalStats.total} questions)</option>
              {companyDirectory.map((entry) => (
                <option key={entry.company.id} value={entry.company.slug}>
                  {entry.company.name} ({entry.questionCount} questions)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleOpenCompanyPractice}
              className="btn-3d btn-3d-primary min-h-[42px] shrink-0 px-4 py-2 text-xs sm:text-sm"
            >
              <span>
                {selectedCompanySlug ? "Open Company Practice" : "Open All Practice"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* 6. Learning Journey */}
      <section className="surface-panel rounded-[12px] p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 sm:mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="font-serif text-lg text-[var(--text)] sm:text-xl">Learning Journey</h2>
          </div>
          <Link href="/topics" className="text-xs font-semibold text-[var(--accent)] hover:underline">
            View all {snapshot.topics.length} topics →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {journeyTopics.map(({ topic, stats }) => (
            <Link
              key={topic.id}
              href={`/topics/${topic.slug}`}
              className="card-interactive block rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/50 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="truncate text-sm font-semibold text-[var(--text)]">
                  {topic.name}
                </div>
                <div className="shrink-0 font-mono text-xs text-[var(--text-secondary)]">
                  {stats.solved}/{stats.total} solved
                </div>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${stats.completionPercent}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
