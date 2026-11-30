"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, FileText, Trash2 } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type { Difficulty, Platform, ProgressStatus, Question } from "@/domain/types";
import { DifficultyBadge, PlatformBadge, StatusSelect } from "@/components/ui/Badges";

interface QuestionTableProps {
  questions: Question[];
  showFilters?: boolean;
  allowDeleteCustomOnly?: boolean;
  emptyMessage?: string;
}

export function QuestionTable({
  questions,
  showFilters = true,
  allowDeleteCustomOnly = true,
  emptyMessage = "No questions match the current filters.",
}: QuestionTableProps) {
  const { snapshot, updateQuestionProgress, deleteQuestion } = useDsa();

  const [platformFilter, setPlatformFilter] = useState<"all" | Platform>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | Difficulty>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ProgressStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (platformFilter !== "all" && q.platform !== platformFilter) return false;
      if (difficultyFilter !== "all" && q.difficulty !== difficultyFilter) return false;
      const status = snapshot.progressByQuestionId[q.id]?.status ?? "not_started";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (
        qLower &&
        !q.title.toLowerCase().includes(qLower) &&
        !q.platformProblemId.toLowerCase().includes(qLower)
      ) {
        return false;
      }
      return true;
    });
  }, [questions, platformFilter, difficultyFilter, statusFilter, searchQuery, snapshot.progressByQuestionId]);

  const getPatternLabels = (questionId: string) => {
    const assigns = snapshot.assignments.filter((a) => a.questionId === questionId);
    return assigns.map((a) => {
      const tp = snapshot.topicPatterns.find((item) => item.id === a.topicPatternId);
      const topic = tp ? snapshot.topics.find((t) => t.id === tp.topicId) : undefined;
      const pattern = tp ? snapshot.patterns.find((p) => p.id === tp.patternId) : undefined;
      return {
        id: a.topicPatternId,
        isPrimary: a.isPrimary,
        label: topic && pattern ? `${topic.name} · ${pattern.name}` : "Unassigned",
      };
    });
  };

  return (
    <div className="space-y-4">
      {showFilters ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E4E1D9] bg-white p-3">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search title or problem ID..."
            className="min-w-[200px] flex-1 rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-1.5 text-sm text-[#292D29] placeholder-[#777B73] focus:border-[#526B55] focus:outline-none"
          />
          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as "all" | Platform)}
            className="rounded border border-[#E4E1D9] bg-[#F6F5F0] px-2.5 py-1.5 text-xs font-medium text-[#292D29]"
          >
            <option value="all">All Platforms</option>
            <option value="leetcode">LeetCode</option>
            <option value="codeforces">Codeforces</option>
          </select>
          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as "all" | Difficulty)}
            className="rounded border border-[#E4E1D9] bg-[#F6F5F0] px-2.5 py-1.5 text-xs font-medium text-[#292D29]"
          >
            <option value="all">All Difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select
            aria-label="Filter by completion status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | ProgressStatus)}
            className="rounded border border-[#E4E1D9] bg-[#F6F5F0] px-2.5 py-1.5 text-xs font-medium text-[#292D29]"
          >
            <option value="all">All Statuses</option>
            <option value="not_started">Not Started</option>
            <option value="attempted">Attempted</option>
            <option value="solved">Solved</option>
            <option value="needs_revision">Needs Revision</option>
          </select>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#E4E1D9] bg-white p-8 text-center text-sm text-[#777B73]">
          {emptyMessage}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E4E1D9] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E1D9] bg-[#F6F5F0] text-xs font-medium uppercase tracking-wider text-[#777B73]">
                  <th className="px-4 py-3">Problem</th>
                  <th className="px-4 py-3">Platform</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Patterns</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E1D9]">
                {filtered.map((q) => {
                  const prog = snapshot.progressByQuestionId[q.id];
                  const status: ProgressStatus = prog?.status ?? "not_started";
                  const isExpanded = expandedId === q.id;
                  const patternLabels = getPatternLabels(q.id);

                  return (
                    <React.Fragment key={q.id}>
                      <tr className="transition-colors hover:bg-[#F6F5F0]/60">
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-start gap-2">
                            <div>
                              <a
                                href={q.canonicalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-medium text-[#292D29] hover:text-[#526B55] hover:underline"
                              >
                                <span className="font-mono text-xs text-[#777B73]">
                                  #{q.platformProblemId}
                                </span>
                                <span>{q.title}</span>
                                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#777B73]" />
                              </a>
                              <p className="mt-1 max-w-md text-xs leading-relaxed text-[#777B73]">
                                {q.learningObjective}
                              </p>
                              {q.companies.length > 0 ? (
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  {q.companies.map((c) => (
                                    <span
                                      key={c.companyId}
                                      title={`${c.verificationStatus} (${c.evidenceType})`}
                                      className="rounded bg-[#EFECE4] px-1.5 py-0.5 text-[11px] text-[#292D29]"
                                    >
                                      {c.companyName}
                                      {c.verificationStatus === "verified" ? " ✓" : ""}
                                    </span>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <PlatformBadge platform={q.platform} />
                          <div className="mt-1 text-[11px] text-[#777B73]">
                            {q.submissionFormat === "function_based" ? "Function" : "Full I/O"}
                          </div>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <DifficultyBadge
                            difficulty={q.difficulty}
                            codeforcesRating={q.codeforcesRating}
                          />
                          {q.estimatedMinutes ? (
                            <div className="mt-1 text-[11px] text-[#777B73]">
                              ~{q.estimatedMinutes} min
                            </div>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <div className="flex flex-wrap gap-1">
                            {patternLabels.map((p) => (
                              <span
                                key={p.id}
                                className={`rounded px-2 py-0.5 text-[11px] ${
                                  p.isPrimary
                                    ? "bg-[#EEF3EE] font-medium text-[#3F5742]"
                                    : "bg-[#F6F5F0] text-[#777B73]"
                                }`}
                              >
                                {p.label}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <StatusSelect
                            value={status}
                            ariaLabel={`Status for ${q.title}`}
                            onChange={(next) =>
                              updateQuestionProgress(q.id, {
                                status: next,
                                incrementAttempt: next === "attempted" || next === "solved",
                              })
                            }
                          />
                        </td>
                        <td className="px-4 py-3 text-right align-top">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : q.id)}
                            className="inline-flex items-center gap-1 rounded border border-[#E4E1D9] bg-[#F6F5F0] px-2.5 py-1 text-xs font-medium text-[#292D29] hover:bg-[#EFECE4]"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>{prog?.personalNotes || prog?.mistakes ? "Edit" : "Add"}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                          </button>
                        </td>
                      </tr>

                      {isExpanded ? (
                        <tr className="bg-[#F6F5F0]/50">
                          <td colSpan={6} className="px-4 py-4">
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <label className="mb-1 block text-xs font-medium text-[#292D29]">
                                  Personal Notes
                                </label>
                                <textarea
                                  rows={3}
                                  value={prog?.personalNotes ?? ""}
                                  onChange={(e) =>
                                    updateQuestionProgress(q.id, { personalNotes: e.target.value })
                                  }
                                  placeholder="Key invariant, edge cases, or complexity takeaway..."
                                  className="w-full rounded border border-[#E4E1D9] bg-white p-2 text-xs text-[#292D29] focus:border-[#526B55] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium text-[#292D29]">
                                  Mistake Log
                                </label>
                                <textarea
                                  rows={3}
                                  value={prog?.mistakes ?? ""}
                                  onChange={(e) =>
                                    updateQuestionProgress(q.id, { mistakes: e.target.value })
                                  }
                                  placeholder="What caused WA/TLE on earlier attempts?"
                                  className="w-full rounded border border-[#E4E1D9] bg-white p-2 text-xs text-[#292D29] focus:border-[#526B55] focus:outline-none"
                                />
                              </div>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E1D9] pt-3 text-xs text-[#777B73]">
                              <div className="flex flex-wrap items-center gap-4">
                                <span>
                                  Attempts:{" "}
                                  <strong className="font-mono text-[#292D29]">
                                    {prog?.attempts ?? 0}
                                  </strong>
                                </span>
                                {prog?.solvedAt ? (
                                  <span>
                                    Solved: {new Date(prog.solvedAt).toLocaleDateString()}
                                  </span>
                                ) : null}
                                <label className="inline-flex items-center gap-2">
                                  <span>Revision date:</span>
                                  <input
                                    type="date"
                                    value={prog?.revisionDueAt ?? ""}
                                    onChange={(e) =>
                                      updateQuestionProgress(q.id, {
                                        revisionDueAt: e.target.value || null,
                                      })
                                    }
                                    className="rounded border border-[#E4E1D9] bg-white px-2 py-0.5 text-xs text-[#292D29]"
                                  />
                                </label>
                              </div>
                              {(!allowDeleteCustomOnly || q.isCustom) && (
                                <button
                                  type="button"
                                  onClick={() => deleteQuestion(q.id)}
                                  className="inline-flex items-center gap-1 rounded border border-[#E5CBC6] bg-[#F7ECEA] px-2.5 py-1 text-xs font-medium text-[#8D3F36] hover:bg-[#efd9d5]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Remove Question</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
