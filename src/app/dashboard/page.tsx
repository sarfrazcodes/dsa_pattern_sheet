"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Compass, RotateCcw, Target } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import {
  calculateGlobalProgress,
  calculateRecognitionStats,
  calculateTopicProgress,
} from "@/domain/progress";
import { calculateProfileOverview } from "@/domain/profileMetrics";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { LearningMapLazy } from "@/components/three/LearningMapLazy";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function DashboardPage() {
  const { snapshot, loadState, loadError, retryLoad } = useDsa();
  const overview = useMemo(() => calculateProfileOverview(snapshot), [snapshot]);

  const weeklyActivity = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    for (const prog of Object.values(snapshot.progressByQuestionId)) {
      if (prog.status === "not_started") continue;
      const d = new Date(prog.solvedAt ?? prog.updatedAt);
      if (!Number.isNaN(d.getTime())) {
        const dayIdx = (d.getDay() + 6) % 7;
        counts[dayIdx] += 1;
      }
    }
    const maxCount = Math.max(1, ...counts);
    return days.map((label, idx) => ({
      label,
      count: counts[idx],
      heightPct: Math.round((counts[idx] / maxCount) * 100),
    }));
  }, [snapshot.progressByQuestionId]);

  if (loadState === "loading") {
    return <DsaLoadingState label="Loading your DSA progress dashboard..." variant="cards" count={4} />;
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const globalStats = calculateGlobalProgress(
    snapshot.questions,
    snapshot.progressByQuestionId
  );

  const recognitionStats = calculateRecognitionStats(
    snapshot.recognitionAttempts,
    snapshot.topicPatterns,
    snapshot.topics,
    snapshot.patterns
  );

  const patternsPractised = overview.patternsPractised;

  const topicsExplored = snapshot.topics.filter((t) => {
    const s = calculateTopicProgress(
      t.id,
      snapshot.topicPatterns,
      snapshot.assignments,
      snapshot.questions,
      snapshot.progressByQuestionId
    );
    return s.solved + s.attempted + s.needsRevision > 0;
  }).length;

  const revisionQueue = snapshot.questions.filter((q) => {
    const prog = snapshot.progressByQuestionId[q.id];
    return prog?.status === "needs_revision" || Boolean(prog?.revisionDueAt);
  });

  const recentlySolved = snapshot.questions
    .filter((q) => snapshot.progressByQuestionId[q.id]?.status === "solved")
    .sort((a, b) => {
      const da = snapshot.progressByQuestionId[a.id]?.updatedAt ?? "";
      const db = snapshot.progressByQuestionId[b.id]?.updatedAt ?? "";
      return db.localeCompare(da);
    })
    .slice(0, 5);

  const nextSuggested = snapshot.questions.find(
    (q) => (snapshot.progressByQuestionId[q.id]?.status ?? "not_started") === "not_started"
  );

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
        snapshot.progressByQuestionId
      ),
    }));

  return (
    <div className="space-y-8 pb-12">
      <header className="grid gap-6 border-b border-[var(--border)] pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs text-[var(--accent)]">Study Workspace</p>
          <h1 className="mt-1 text-4xl text-[var(--text)]">Welcome back to your DSA lab</h1>
          <p className="mt-1.5 text-base text-[var(--text-secondary)]">
            Current session focus: clear{" "}
            <strong className="font-semibold text-[var(--text)]">
              {revisionQueue.length} revision {revisionQueue.length === 1 ? "item" : "items"}
            </strong>{" "}
            and complete 1 blind pattern-recognition round.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
          <Link href="/pattern-recognition" className="btn-3d btn-3d-primary px-4 py-2.5 text-sm">
            <Compass className="h-4 w-4 text-[var(--accent-secondary)]" />
            <span>Start Recognition</span>
          </Link>
          <Link href="/topics" className="btn-3d btn-3d-secondary px-4 py-2.5 text-sm">
            <span>Explore Topics</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/profile" className="btn-3d btn-3d-secondary px-4 py-2.5 text-sm">
            <span>Profile ({overview.patternsMastered} mastered)</span>
          </Link>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="surface-panel grid gap-4 rounded-[12px] p-6 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-4">
          <div className="flex items-center gap-4">
            <ProgressRing
              percent={globalStats.completionPercent}
              color="var(--accent)"
              label={`${globalStats.solved}/${globalStats.total}`}
            />
            <div>
              <div className="text-xs font-semibold text-[var(--text)]">Questions Solved</div>
              <div className="text-xs text-[var(--text-secondary)]">
                {globalStats.completionPercent}% complete
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing
              percent={Math.round(
                (patternsPractised / Math.max(1, snapshot.topicPatterns.length)) * 100
              )}
              color="var(--accent)"
              label={`${patternsPractised}/${snapshot.topicPatterns.length}`}
            />
            <div>
              <div className="text-xs font-semibold text-[var(--text)]">Patterns Practised</div>
              <div className="text-xs text-[var(--text-secondary)]">Active guides</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing
              percent={Math.round((topicsExplored / Math.max(1, snapshot.topics.length)) * 100)}
              color="var(--accent-secondary)"
              label={`${topicsExplored}/${snapshot.topics.length}`}
            />
            <div>
              <div className="text-xs font-semibold text-[var(--text)]">Topics Explored</div>
              <div className="text-xs text-[var(--text-secondary)]">Across 25 domains</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing
              percent={recognitionStats.accuracyPercent}
              color="var(--text)"
              label={`${recognitionStats.accuracyPercent}%`}
            />
            <div>
              <div className="text-xs font-semibold text-[var(--text)]">Recognition</div>
              <div className="text-xs text-[var(--text-secondary)]">
                {revisionQueue.length} need revision
              </div>
            </div>
          </div>
        </div>

        <div className="surface-panel rounded-[12px] p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text)]">Weekly Activity</h2>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {globalStats.solved + globalStats.attempted + globalStats.needsRevision} touched
            </span>
          </div>
          <div className="mt-4 flex h-20 items-end justify-between gap-2">
            {weeklyActivity.map((day) => (
              <div key={day.label} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-14 w-full items-end rounded bg-[var(--surface-2)] p-0.5">
                  <div
                    className="w-full rounded-sm bg-[var(--accent)] transition-all duration-300"
                    style={{ height: `${Math.max(day.count > 0 ? 18 : 4, day.heightPct)}%` }}
                    title={`${day.label}: ${day.count} problems`}
                  />
                </div>
                <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="surface-panel rounded-[12px] p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl text-[var(--text)]">Learning Journey Across Core Topics</h2>
          <Link href="/topics" className="text-xs font-semibold text-[var(--accent)] hover:underline">
            View full curriculum →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {journeyTopics.map(({ topic, stats }) => (
            <Link
              key={topic.id}
              href={`/topics/${topic.slug}`}
              className="card-interactive rounded-[8px] bg-[var(--surface-2)]/60 p-3.5"
            >
              <div className="truncate text-sm font-semibold text-[var(--text)]">{topic.name}</div>
              <div className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                {stats.solved}/{stats.total} solved
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${stats.completionPercent}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {nextSuggested ? (
            <div className="surface-panel rounded-[12px] p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
                  <Target className="h-3.5 w-3.5" />
                  <span>Recommended Next Step</span>
                </span>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  #{nextSuggested.platformProblemId}
                </span>
              </div>
              <h2 className="mt-2 text-2xl text-[var(--text)]">{nextSuggested.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {nextSuggested.learningObjective}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={nextSuggested.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d btn-3d-primary px-4 py-2 text-xs"
                >
                  Open on {nextSuggested.platform === "leetcode" ? "LeetCode" : "Codeforces"}
                </a>
                <Link href="/questions" className="btn-3d btn-3d-secondary px-4 py-2 text-xs">
                  Open Question Bank
                </Link>
              </div>
            </div>
          ) : null}

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="surface-panel rounded-[12px] p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" />
                <span>Recently Solved</span>
              </div>
              {recentlySolved.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No solved questions yet.</p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {recentlySolved.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate pr-2 font-medium text-[var(--text)]">{q.title}</span>
                      <span className="shrink-0 font-mono text-[var(--text-secondary)]">
                        #{q.platformProblemId}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="surface-panel rounded-[12px] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                  <Clock className="h-4 w-4 text-[var(--accent-secondary)]" />
                  <span>Needs Revision</span>
                </span>
                <Link
                  href="/revision"
                  className="text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  View all →
                </Link>
              </div>
              {revisionQueue.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  No questions in revision queue.
                </p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {revisionQueue.slice(0, 5).map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate pr-2 font-medium text-[var(--text)]">{q.title}</span>
                      <Link
                        href="/revision"
                        className="shrink-0 text-[var(--accent-secondary)] hover:underline"
                      >
                        Review
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <aside className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg text-[var(--text)]">Learning Map Preview</h2>
            <Link
              href="/revision"
              className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{revisionQueue.length} due</span>
            </Link>
          </div>
          <LearningMapLazy compact heightClass="h-[320px]" />
        </aside>
      </div>
    </div>
  );
}
