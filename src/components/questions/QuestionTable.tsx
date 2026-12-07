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
  const { snapshot, isGuest, openAuthPrompt, updateQuestionProgress, deleteQuestion } = useDsa();

  const [platformFilter, setPlatformFilter] = useState<"all" | Platform>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | Difficulty>("all");
  const [patternFilter, setPatternFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ProgressStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (platformFilter !== "all" && q.platform !== platformFilter) return false;
      if (difficultyFilter !== "all" && q.difficulty !== difficultyFilter) return false;
      if (patternFilter !== "all") {
        const assigns = snapshot.assignments.filter((a) => a.questionId === q.id);
        const hasPattern = assigns.some((a) => {
          const tp = snapshot.topicPatterns.find((item) => item.id === a.topicPatternId);
          return tp?.patternId === patternFilter;
        });
        if (!hasPattern) return false;
      }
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
  }, [
    questions,
    platformFilter,
    difficultyFilter,
    patternFilter,
    statusFilter,
    searchQuery,
    snapshot.progressByQuestionId,
    snapshot.assignments,
    snapshot.topicPatterns,
  ]);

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
        <div className="surface-panel grid grid-cols-1 gap-2.5 rounded-[10px] p-3.5 sm:flex sm:flex-wrap sm:items-center">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search title or problem ID..."
            className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none sm:min-w-[200px] sm:flex-1"
          />
          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as "all" | Platform)}
            className="w-full max-w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] sm:w-auto"
          >
            <option value="all">All Platforms</option>
            <option value="leetcode">LeetCode</option>
            <option value="codeforces">Codeforces</option>
          </select>
          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as "all" | Difficulty)}
            className="w-full max-w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] sm:w-auto"
          >
            <option value="all">All Difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select
            aria-label="Filter by pattern"
            value={patternFilter}
            onChange={(e) => setPatternFilter(e.target.value)}
            className="w-full max-w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] sm:w-auto"
          >
            <option value="all">All Patterns</option>
            {snapshot.patterns.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by completion status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | ProgressStatus)}
            className="w-full max-w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] sm:w-auto"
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
        <div className="surface-panel rounded-[10px] border-dashed p-8 text-center text-sm text-[var(--text-secondary)]">
          {emptyMessage}
        </div>
      ) : (
        <>
          {/* Mobile Adapted View */}
          <div className="space-y-3 md:hidden">
            {filtered.map((q) => {
              const prog = snapshot.progressByQuestionId[q.id];
              const status: ProgressStatus = prog?.status ?? "not_started";
              const patternLabels = getPatternLabels(q.id);
              const isExpanded = expandedId === q.id;
              return (
                <div key={q.id} className="surface-panel rounded-[8px] p-4">
                  <a
                    href={q.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--text)] hover:text-[var(--accent)]"
                  >
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      #{q.platformProblemId}
                    </span>
                    <span>{q.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                  </a>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{q.learningObjective}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <PlatformBadge platform={q.platform} />
                    <DifficultyBadge difficulty={q.difficulty} codeforcesRating={q.codeforcesRating} />
                    {patternLabels.map((p) => (
                      <span
                        key={p.id}
                        className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text)]"
                      >
                        {p.label}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                    <StatusSelect
                      value={status}
                      ariaLabel={`Status for ${q.title}`}
                      locked={isGuest}
                      onLockedClick={() => openAuthPrompt("mark problems as solved")}
                      onChange={(next) =>
                        updateQuestionProgress(q.id, {
                          status: next,
                          incrementAttempt: next === "attempted" || next === "solved",
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        isGuest
                          ? openAuthPrompt("save personal notes and mistake logs")
                          : setExpandedId(isExpanded ? null : q.id)
                      }
                      className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Notes</span>
                    </button>
                  </div>
                  {isExpanded ? (
                    <div className="mt-3 space-y-3 border-t border-[var(--border)] pt-3">
                      <textarea
                        rows={2}
                        value={prog?.personalNotes ?? ""}
                        onChange={(e) =>
                          updateQuestionProgress(q.id, { personalNotes: e.target.value })
                        }
                        placeholder="Personal notes..."
                        className="w-full rounded border border-[var(--border)] bg-[var(--surface-2)] p-2 text-xs text-[var(--text)]"
                      />
                      <textarea
                        rows={2}
                        value={prog?.mistakes ?? ""}
                        onChange={(e) =>
                          updateQuestionProgress(q.id, { mistakes: e.target.value })
                        }
                        placeholder="Mistake log..."
                        className="w-full rounded border border-[var(--border)] bg-[var(--surface-2)] p-2 text-xs text-[var(--text)]"
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Desktop High-Scan Table */}
          <div className="surface-panel hidden overflow-hidden rounded-[10px] md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-secondary)]">
                    <th className="px-4 py-3">Problem</th>
                    <th className="px-4 py-3">Platform</th>
                    <th className="px-4 py-3">Difficulty</th>
                    <th className="px-4 py-3">Pattern</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filtered.map((q) => {
                    const prog = snapshot.progressByQuestionId[q.id];
                    const status: ProgressStatus = prog?.status ?? "not_started";
                    const isExpanded = expandedId === q.id;
                    const patternLabels = getPatternLabels(q.id);

                    return (
                      <React.Fragment key={q.id}>
                        <tr className="transition-colors hover:bg-[var(--surface-2)]/50">
                          <td className="px-4 py-3.5 align-top">
                            <a
                              href={q.canonicalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-medium text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                            >
                              <span className="font-mono text-xs text-[var(--text-secondary)]">
                                #{q.platformProblemId}
                              </span>
                              <span>{q.title}</span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                            </a>
                            <p className="mt-1 max-w-lg text-xs leading-relaxed text-[var(--text-secondary)]">
                              {q.learningObjective}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <PlatformBadge platform={q.platform} />
                            <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                              {q.submissionFormat === "function_based" ? "Function" : "Full I/O"}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <DifficultyBadge
                              difficulty={q.difficulty}
                              codeforcesRating={q.codeforcesRating}
                            />
                            {q.estimatedMinutes ? (
                              <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                                ~{q.estimatedMinutes}m
                              </div>
                            ) : null}
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <div className="flex flex-wrap gap-1">
                              {patternLabels.map((p) => (
                                <span
                                  key={p.id}
                                  className={`rounded-[4px] px-2 py-0.5 text-[11px] ${p.isPrimary
                                    ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                                    : "bg-[var(--surface-2)] text-[var(--text-secondary)]"
                                    }`}
                                >
                                  {p.label}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <StatusSelect
                              value={status}
                              ariaLabel={`Status for ${q.title}`}
                              locked={isGuest}
                              onLockedClick={() => openAuthPrompt("mark problems as solved")}
                              onChange={(next) =>
                                updateQuestionProgress(q.id, {
                                  status: next,
                                  incrementAttempt: next === "attempted" || next === "solved",
                                })
                              }
                            />
                          </td>
                          <td className="px-4 py-3.5 text-right align-top">
                            <button
                              type="button"
                              onClick={() =>
                                isGuest
                                  ? openAuthPrompt("save personal notes and mistake logs")
                                  : setExpandedId(isExpanded ? null : q.id)
                              }
                              className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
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
                          <tr className="bg-[var(--surface-2)]/40">
                            <td colSpan={6} className="px-4 py-4">
                              <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                  <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                                    Personal Notes
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={prog?.personalNotes ?? ""}
                                    onChange={(e) =>
                                      updateQuestionProgress(q.id, { personalNotes: e.target.value })
                                    }
                                    placeholder="Key invariant, edge cases, or complexity takeaway..."
                                    className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                                    Mistake Log
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={prog?.mistakes ?? ""}
                                    onChange={(e) =>
                                      updateQuestionProgress(q.id, { mistakes: e.target.value })
                                    }
                                    placeholder="What caused WA/TLE on earlier attempts?"
                                    className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                                  />
                                </div>
                              </div>
                              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-secondary)]">
                                <div className="flex flex-wrap items-center gap-4">
                                  <span>
                                    Attempts:{" "}
                                    <strong className="font-mono text-[var(--text)]">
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
                                      className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--text)]"
                                    />
                                  </label>
                                </div>
                                {(!allowDeleteCustomOnly || q.isCustom) && (
                                  <button
                                    type="button"
                                    onClick={() => deleteQuestion(q.id)}
                                    className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-2.5 py-1 text-xs font-medium text-[var(--status-revision-fg)]"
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
        </>
      )}
    </div>
  );
}
