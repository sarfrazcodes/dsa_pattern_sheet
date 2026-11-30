"use client";

import React from "react";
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
import { ProgressBar } from "@/components/ui/Badges";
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

  const patternsMastered = snapshot.topicPatterns.filter((tp) => {
    const s = calculateTopicPatternProgress(
      tp.id,
      snapshot.assignments,
      snapshot.questions,
      snapshot.progressByQuestionId
    );
    return s.total > 0 && s.solved === s.total;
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
    .slice(0, 4);

  const recentlyAttempted = snapshot.questions
    .filter((q) => {
      const st = snapshot.progressByQuestionId[q.id]?.status;
      return st === "attempted" || st === "needs_revision";
    })
    .slice(0, 4);

  // Suggest next unstarted question from an active topic-pattern
  const nextSuggested = snapshot.questions.find(
    (q) => (snapshot.progressByQuestionId[q.id]?.status ?? "not_started") === "not_started"
  );

  const weeklyGoalTarget = 5;
  const weeklyCompleted = Math.min(weeklyGoalTarget, globalStats.solved);
  const weeklyPercent = Math.round((weeklyCompleted / weeklyGoalTarget) * 100);

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      {/* Workspace Header & Today's Objective */}
      <header className="grid gap-6 border-b border-[#DEDCD4] pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#54718B]">
            Personal Learning Workspace
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-[#141B27]">
            Welcome back to your practice log
          </h1>
          <p className="mt-1.5 text-sm text-[#5E6875]">
            Today&apos;s objective: complete 1 pattern-recognition round and clear{" "}
            <strong className="font-medium text-[#141B27]">
              {revisionQueue.length} revision {revisionQueue.length === 1 ? "item" : "items"}
            </strong>
            .
          </p>
        </div>

        <div className="rounded-[8px] border border-[#DEDCD4] bg-white p-4 lg:col-span-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#141B27]">Weekly Practice Cadence</span>
            <span className="font-mono text-[#54718B]">
              {weeklyCompleted} / {weeklyGoalTarget} solved
            </span>
          </div>
          <div className="mt-2">
            <ProgressBar percent={weeklyPercent} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/pattern-recognition"
              className="inline-flex items-center gap-1.5 rounded-[5px] bg-[#141B27] px-3 py-1.5 text-xs font-medium text-[#F2EFE7] hover:bg-[#222D3B]"
            >
              <Compass className="h-3.5 w-3.5 text-[#B8795B]" />
              <span>Start Recognition</span>
            </Link>
            <Link
              href="/topics"
              className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-1.5 text-xs font-medium text-[#141B27] hover:bg-[#E9E5DB]"
            >
              <span>Browse Topics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Progress Rings Strip (Varied, non-generic layout) */}
      <section className="grid gap-4 rounded-[10px] border border-[#DEDCD4] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-4 border-b border-[#DEDCD4] pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
          <ProgressRing
            percent={globalStats.completionPercent}
            color="#54718B"
            label={`${globalStats.solved}/${globalStats.total}`}
          />
          <div>
            <div className="text-xs font-medium text-[#141B27]">Problems Completed</div>
            <div className="mt-0.5 text-xs text-[#5E6875]">
              {globalStats.completionPercent}% of library
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 border-b border-[#DEDCD4] pb-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-4">
          <ProgressRing
            percent={
              snapshot.topicPatterns.length === 0
                ? 0
                : Math.round((patternsMastered / snapshot.topicPatterns.length) * 100)
            }
            color="#4A5F47"
            label={`${patternsMastered}/${snapshot.topicPatterns.length}`}
          />
          <div>
            <div className="text-xs font-medium text-[#141B27]">Patterns Mastered</div>
            <div className="mt-0.5 text-xs text-[#5E6875]">100% solved guides</div>
          </div>
        </div>

        <div className="flex items-center gap-4 border-b border-[#DEDCD4] pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
          <ProgressRing
            percent={Math.round((topicsExplored / Math.max(1, snapshot.topics.length)) * 100)}
            color="#B8795B"
            label={`${topicsExplored}/${snapshot.topics.length}`}
          />
          <div>
            <div className="text-xs font-medium text-[#141B27]">Topics Explored</div>
            <div className="mt-0.5 text-xs text-[#5E6875]">Active domains</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ProgressRing
            percent={recognitionStats.accuracyPercent}
            color="#141B27"
            label={`${recognitionStats.accuracyPercent}%`}
          />
          <div>
            <div className="text-xs font-medium text-[#141B27]">Recognition Accuracy</div>
            <div className="mt-0.5 text-xs text-[#5E6875]">
              {revisionQueue.length} due for revision
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Learning Activity + Learning Map Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Learning Activity */}
        <section className="space-y-5 lg:col-span-7">
          {/* Suggested Next Practice */}
          {nextSuggested ? (
            <div className="rounded-[10px] border border-[#DEDCD4] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#54718B]">
                  <Target className="h-3.5 w-3.5" />
                  <span>Suggested Next Practice</span>
                </span>
                <span className="font-mono text-xs text-[#5E6875]">
                  #{nextSuggested.platformProblemId}
                </span>
              </div>
              <h2 className="mt-2 text-lg font-semibold text-[#141B27]">{nextSuggested.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5E6875]">
                {nextSuggested.learningObjective}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={nextSuggested.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[5px] bg-[#54718B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#425B72]"
                >
                  Open on {nextSuggested.platform === "leetcode" ? "LeetCode" : "Codeforces"}
                </a>
                <Link
                  href="/questions"
                  className="rounded-[5px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-1.5 text-xs font-medium text-[#141B27] hover:bg-[#E9E5DB]"
                >
                  Manage in Question Bank
                </Link>
              </div>
            </div>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Recently Solved */}
            <div className="rounded-[10px] border border-[#DEDCD4] bg-white p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#141B27]">
                <CheckCircle2 className="h-4 w-4 text-[#4A5F47]" />
                <span>Recently Solved</span>
              </div>
              {recentlySolved.length === 0 ? (
                <p className="text-xs text-[#5E6875]">No solved questions yet.</p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {recentlySolved.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between border-b border-[#DEDCD4] pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate pr-2 font-medium text-[#141B27]">{q.title}</span>
                      <span className="shrink-0 font-mono text-[11px] text-[#5E6875]">
                        #{q.platformProblemId}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recently Attempted / Revision */}
            <div className="rounded-[10px] border border-[#DEDCD4] bg-white p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#141B27]">
                <Clock className="h-4 w-4 text-[#B8795B]" />
                <span>Attempted &amp; Revision</span>
              </div>
              {recentlyAttempted.length === 0 ? (
                <p className="text-xs text-[#5E6875]">No pending attempts.</p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {recentlyAttempted.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between border-b border-[#DEDCD4] pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate pr-2 font-medium text-[#141B27]">{q.title}</span>
                      <Link href="/revision" className="shrink-0 text-[#B8795B] hover:underline">
                        Review
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Patterns Needing Improvement */}
          <div className="rounded-[10px] border border-[#DEDCD4] bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#141B27]">
                Patterns Needing Improvement
              </h2>
              <Link
                href="/pattern-recognition"
                className="text-xs font-medium text-[#54718B] hover:underline"
              >
                Practice Recognition →
              </Link>
            </div>
            {recognitionStats.weakPatterns.length === 0 ? (
              <p className="text-xs text-[#5E6875]">
                No recognition misses logged yet. Test yourself in Pattern Recognition Mode.
              </p>
            ) : (
              <ul className="divide-y divide-[#DEDCD4] text-xs">
                {recognitionStats.weakPatterns.map((wp) => (
                  <li key={wp.topicPatternId} className="flex items-center justify-between py-2">
                    <div>
                      <span className="font-medium text-[#141B27]">{wp.patternName}</span>
                      <span className="ml-2 text-[#5E6875]">({wp.topicName})</span>
                    </div>
                    <span className="rounded bg-[#F6E9E7] px-2 py-0.5 font-mono text-[#873A32]">
                      {wp.mistakes} miss{wp.mistakes > 1 ? "es" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Compact Learning Map Preview */}
        <aside className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#141B27]">Learning Map Preview</h2>
            <Link href="/revision" className="inline-flex items-center gap-1 text-xs text-[#5E6875] hover:text-[#141B27]">
              <RotateCcw className="h-3 w-3" />
              <span>{revisionQueue.length} in revision</span>
            </Link>
          </div>
          <LearningMapLazy compact heightClass="h-[290px]" />
        </aside>
      </div>
    </div>
  );
}
