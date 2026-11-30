"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, RotateCcw } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import {
  calculateGlobalProgress,
  calculateRecognitionStats,
  calculateTopicProgress,
} from "@/domain/progress";
import { ProgressBar } from "@/components/ui/Badges";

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

  const activeTopics = snapshot.topics.filter((t) =>
    snapshot.topicPatterns.some((tp) => tp.topicId === t.id)
  );

  const revisionQueue = snapshot.questions.filter((q) => {
    const prog = snapshot.progressByQuestionId[q.id];
    return prog?.status === "needs_revision" || Boolean(prog?.revisionDueAt);
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E1D9] pb-5">
        <div>
          <h1 className="text-3xl font-semibold text-[#292D29]">Dashboard</h1>
          <p className="mt-1 text-sm text-[#777B73]">
            All counts are derived automatically from distinct question records—never manual counters.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/pattern-recognition"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E1D9] bg-white px-3.5 py-2 text-xs font-medium text-[#292D29] hover:bg-[#EFECE4]"
          >
            <Compass className="h-3.5 w-3.5 text-[#B8795B]" />
            <span>Pattern Recognition</span>
          </Link>
          <Link
            href="/topics"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#526B55] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#435946]"
          >
            <span>Explore Topics</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Top Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <div className="text-xs text-[#777B73]">Questions Solved</div>
          <div className="mt-1 font-serif text-3xl font-semibold text-[#526B55]">
            {globalStats.solved}
            <span className="text-base font-normal text-[#777B73]"> / {globalStats.total}</span>
          </div>
          <div className="mt-3">
            <ProgressBar percent={globalStats.completionPercent} />
          </div>
        </div>

        <div className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <div className="text-xs text-[#777B73]">In Progress / Attempted</div>
          <div className="mt-1 font-serif text-3xl font-semibold text-[#B8795B]">
            {globalStats.attempted}
          </div>
          <p className="mt-2 text-xs text-[#777B73]">
            {globalStats.notStarted} not started yet
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <div className="text-xs text-[#777B73]">Pattern Recognition Accuracy</div>
          <div className="mt-1 font-serif text-3xl font-semibold text-[#292D29]">
            {recognitionStats.accuracyPercent}%
          </div>
          <p className="mt-2 text-xs text-[#777B73]">
            {recognitionStats.correctAttempts} / {recognitionStats.totalAttempts} identifications
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E1D9] bg-white p-5">
          <div className="text-xs text-[#777B73]">Needs Revision</div>
          <div className="mt-1 font-serif text-3xl font-semibold text-[#8D3F36]">
            {revisionQueue.length}
          </div>
          <Link
            href="/revision"
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#526B55] hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Open Revision Queue</span>
          </Link>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Topic Progress */}
        <section className="space-y-3 lg:col-span-2">
          <h2 className="text-lg font-semibold text-[#292D29]">Active Topic Progress</h2>
          <div className="divide-y divide-[#E4E1D9] rounded-lg border border-[#E4E1D9] bg-white">
            {activeTopics.map((topic) => {
              const stats = calculateTopicProgress(
                topic.id,
                snapshot.topicPatterns,
                snapshot.assignments,
                snapshot.questions,
                snapshot.progressByQuestionId
              );
              return (
                <Link
                  key={topic.id}
                  href={`/topics/${topic.slug}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#F6F5F0]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-[#292D29]">{topic.name}</div>
                    <div className="text-xs text-[#777B73]">
                      {stats.solved} solved · {stats.attempted} attempted · {stats.total} distinct
                    </div>
                  </div>
                  <div className="w-36 shrink-0">
                    <ProgressBar percent={stats.completionPercent} label={`${stats.completionPercent}%`} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Weak Patterns from Recognition Practice */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[#292D29]">Weak Patterns (Recognition)</h2>
          <div className="rounded-lg border border-[#E4E1D9] bg-white p-5">
            {recognitionStats.weakPatterns.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#777B73]">
                No pattern recognition mistakes recorded yet. Practice in{" "}
                <Link href="/pattern-recognition" className="text-[#526B55] underline">
                  Pattern Recognition Mode
                </Link>{" "}
                to surface blind spots.
              </p>
            ) : (
              <ul className="space-y-3">
                {recognitionStats.weakPatterns.map((wp) => (
                  <li
                    key={wp.topicPatternId}
                    className="flex items-start justify-between gap-2 border-b border-[#E4E1D9] pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <div className="text-sm font-medium text-[#292D29]">{wp.patternName}</div>
                      <div className="text-xs text-[#777B73]">{wp.topicName}</div>
                    </div>
                    <span className="rounded bg-[#F7ECEA] px-2 py-0.5 font-mono text-xs text-[#8D3F36]">
                      {wp.mistakes} miss{wp.mistakes > 1 ? "es" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
