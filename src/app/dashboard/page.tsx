"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Compass, RotateCcw, Target } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import {
  calculateGlobalProgress,
  calculateRecognitionStats,
  calculateTopicPatternProgress,
  calculateTopicProgress,
} from "@/domain/progress";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { LearningMapLazy } from "@/components/three/LearningMapLazy";

export default function DashboardPage() {
  const { snapshot } = useDsa();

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

  const patternsPractised = snapshot.topicPatterns.filter((tp) => {
    const s = calculateTopicPatternProgress(
      tp.id,
      snapshot.assignments,
      snapshot.questions,
      snapshot.progressByQuestionId
    );
    return s.solved + s.attempted + s.needsRevision > 0;
  }).length;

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

  // Derive 7-day activity bars from actual progress updatedAt / solvedAt timestamps
  const weeklyActivity = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    for (const prog of Object.values(snapshot.progressByQuestionId)) {
      if (prog.status === "not_started") continue;
      const d = new Date(prog.solvedAt ?? prog.updatedAt);
      if (!Number.isNaN(d.getTime())) {
        const dayIdx = (d.getDay() + 6) % 7; // Mon=0..Sun=6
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

  // Visual learning journey across active topics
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
      {/* Personal Welcome + Current Study Session */}
      <header className="grid gap-6 border-b border-[#E3E1D8] pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs text-[#456454]">Study Workspace</p>
          <h1 className="mt-1 text-4xl text-[#202922]">Welcome back to your DSA lab</h1>
          <p className="mt-1.5 text-base text-[#68716A]">
            Current session focus: clear{" "}
            <strong className="font-semibold text-[#202922]">
              {revisionQueue.length} revision {revisionQueue.length === 1 ? "item" : "items"}
            </strong>{" "}
            and complete 1 blind pattern-recognition round.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
          <Link
            href="/pattern-recognition"
            className="inline-flex items-center gap-2 rounded-[8px] bg-[#263F34] px-4 py-2.5 text-sm font-medium text-[#F4F3EE] hover:bg-[#456454]"
          >
            <Compass className="h-4 w-4 text-[#B77B57]" />
            <span>Start Recognition</span>
          </Link>
          <Link
            href="/topics"
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#E3E1D8] bg-white px-4 py-2.5 text-sm font-medium text-[#202922] hover:border-[#456454]"
          >
            <span>Explore Topics</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Progress Summary Band + Weekly Activity Chart */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="grid gap-4 rounded-[12px] border border-[#E3E1D8] bg-white p-6 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-4">
          <div className="flex items-center gap-4">
            <ProgressRing
              percent={globalStats.completionPercent}
              color="#263F34"
              label={`${globalStats.solved}/${globalStats.total}`}
            />
            <div>
              <div className="text-xs font-semibold text-[#202922]">Questions Solved</div>
              <div className="text-xs text-[#68716A]">{globalStats.completionPercent}% complete</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing
              percent={Math.round(
                (patternsPractised / Math.max(1, snapshot.topicPatterns.length)) * 100
              )}
              color="#456454"
              label={`${patternsPractised}/${snapshot.topicPatterns.length}`}
            />
            <div>
              <div className="text-xs font-semibold text-[#202922]">Patterns Practised</div>
              <div className="text-xs text-[#68716A]">Active guides</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing
              percent={Math.round((topicsExplored / Math.max(1, snapshot.topics.length)) * 100)}
              color="#B77B57"
              label={`${topicsExplored}/${snapshot.topics.length}`}
            />
            <div>
              <div className="text-xs font-semibold text-[#202922]">Topics Explored</div>
              <div className="text-xs text-[#68716A]">Across 25 domains</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing
              percent={recognitionStats.accuracyPercent}
              color="#202922"
              label={`${recognitionStats.accuracyPercent}%`}
            />
            <div>
              <div className="text-xs font-semibold text-[#202922]">Recognition</div>
              <div className="text-xs text-[#68716A]">{revisionQueue.length} need revision</div>
            </div>
          </div>
        </div>

        {/* Weekly Activity Chart */}
        <div className="rounded-[12px] border border-[#E3E1D8] bg-white p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#202922]">Weekly Activity</h2>
            <span className="font-mono text-xs text-[#68716A]">
              {globalStats.solved + globalStats.attempted + globalStats.needsRevision} touched
            </span>
          </div>
          <div className="mt-4 flex h-20 items-end justify-between gap-2">
            {weeklyActivity.map((day) => (
              <div key={day.label} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-14 w-full items-end rounded bg-[#F4F3EE] p-0.5">
                  <div
                    className="w-full rounded-sm bg-[#456454] transition-all duration-300"
                    style={{ height: `${Math.max(day.count > 0 ? 18 : 4, day.heightPct)}%` }}
                    title={`${day.label}: ${day.count} problems`}
                  />
                </div>
                <span className="font-mono text-[10px] text-[#68716A]">{day.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prominent Visual Learning Journey */}
      <section className="rounded-[12px] border border-[#E3E1D8] bg-white p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl text-[#202922]">Learning Journey Across Core Topics</h2>
          <Link href="/topics" className="text-xs font-semibold text-[#263F34] hover:underline">
            View full curriculum →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {journeyTopics.map(({ topic, stats }) => (
            <Link
              key={topic.id}
              href={`/topics/${topic.slug}`}
              className="rounded-[8px] border border-[#E3E1D8] bg-[#F4F3EE]/60 p-3.5 transition-colors hover:border-[#456454] hover:bg-white"
            >
              <div className="truncate text-sm font-semibold text-[#202922]">{topic.name}</div>
              <div className="mt-1 font-mono text-xs text-[#68716A]">
                {stats.solved}/{stats.total} solved
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E3E1D8]">
                <div
                  className="h-full rounded-full bg-[#263F34]"
                  style={{ width: `${stats.completionPercent}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Main Split: Recommended Step + Activity + Map Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {nextSuggested ? (
            <div className="rounded-[12px] border border-[#E3E1D8] bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#456454]">
                  <Target className="h-3.5 w-3.5" />
                  <span>Recommended Next Step</span>
                </span>
                <span className="font-mono text-xs text-[#68716A]">
                  #{nextSuggested.platformProblemId}
                </span>
              </div>
              <h2 className="mt-2 text-2xl text-[#202922]">{nextSuggested.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#68716A]">
                {nextSuggested.learningObjective}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={nextSuggested.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[8px] bg-[#263F34] px-4 py-2 text-xs font-medium text-[#F4F3EE] hover:bg-[#456454]"
                >
                  Open on {nextSuggested.platform === "leetcode" ? "LeetCode" : "Codeforces"}
                </a>
                <Link
                  href="/questions"
                  className="rounded-[8px] border border-[#E3E1D8] bg-[#F4F3EE] px-4 py-2 text-xs font-medium text-[#202922] hover:bg-[#EAE8E0]"
                >
                  Open Question Bank
                </Link>
              </div>
            </div>
          ) : null}

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-[12px] border border-[#E3E1D8] bg-white p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#202922]">
                <CheckCircle2 className="h-4 w-4 text-[#263F34]" />
                <span>Recently Solved</span>
              </div>
              {recentlySolved.length === 0 ? (
                <p className="text-xs text-[#68716A]">No solved questions yet.</p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {recentlySolved.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between border-b border-[#E3E1D8] pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate pr-2 font-medium text-[#202922]">{q.title}</span>
                      <span className="shrink-0 font-mono text-[#68716A]">
                        #{q.platformProblemId}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-[12px] border border-[#E3E1D8] bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-[#202922]">
                  <Clock className="h-4 w-4 text-[#B77B57]" />
                  <span>Needs Revision</span>
                </span>
                <Link href="/revision" className="text-xs font-medium text-[#263F34] hover:underline">
                  View all →
                </Link>
              </div>
              {revisionQueue.length === 0 ? (
                <p className="text-xs text-[#68716A]">No questions in revision queue.</p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {revisionQueue.slice(0, 5).map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between border-b border-[#E3E1D8] pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate pr-2 font-medium text-[#202922]">{q.title}</span>
                      <Link href="/revision" className="shrink-0 text-[#B77B57] hover:underline">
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
            <h2 className="text-lg text-[#202922]">Learning Map Preview</h2>
            <Link href="/revision" className="inline-flex items-center gap-1 text-xs text-[#68716A] hover:text-[#202922]">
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
