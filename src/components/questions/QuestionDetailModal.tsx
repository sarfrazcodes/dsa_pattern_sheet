"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRightLeft,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  Lock,
  RotateCcw,
  Save,
  ShieldCheck,
  X,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type { ProgressStatus, Question, RelatedRelationshipType } from "@/domain/types";
import { DifficultyBadge, PlatformBadge, StatusSelect } from "@/components/ui/Badges";
import { CompanyLogo } from "@/components/ui/CompanyLogo";

interface QuestionDetailModalProps {
  question: Question | null;
  patternLabels: Array<{ id: string; isPrimary: boolean; label: string }>;
  onClose: () => void;
}

function getRelationBadge(type: RelatedRelationshipType): { label: string; className: string } {
  switch (type) {
    case "exact_equivalent":
      return {
        label: "Exact Equivalent",
        className:
          "border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]",
      };
    case "similar_concept":
      return {
        label: "Similar Concept",
        className: "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]",
      };
    case "related_variation":
      return {
        label: "Related Variation",
        className:
          "border-[var(--status-attempted-border)] bg-[var(--status-attempted-bg)] text-[var(--status-attempted-fg)]",
      };
  }
}

export function formatExternalId(question: {
  platform: Question["platform"];
  platformProblemId: string;
}): string {
  if (question.platform === "leetcode") return `LC #${question.platformProblemId}`;
  if (question.platform === "codeforces") return `CF ${question.platformProblemId}`;
  if (question.platform === "geeksforgeeks") return `GFG · ${question.platformProblemId}`;
  return question.platformProblemId;
}

export function QuestionDetailModal({
  question,
  patternLabels,
  onClose,
}: QuestionDetailModalProps) {
  const { snapshot, isGuest, openAuthPrompt, updateQuestionProgress } = useDsa();
  const prog = question ? snapshot.progressByQuestionId[question.id] : undefined;
  const status: ProgressStatus = isGuest ? "not_started" : prog?.status ?? "not_started";

  const [notes, setNotes] = useState(prog?.personalNotes ?? "");
  const [mistakes, setMistakes] = useState(prog?.mistakes ?? "");
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setNotes(prog?.personalNotes ?? "");
    setMistakes(prog?.mistakes ?? "");
    setSavedFlag(false);
  }, [question?.id, prog?.personalNotes, prog?.mistakes]);

  useEffect(() => {
    if (!question) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [question, onClose]);

  if (!question || typeof document === "undefined") return null;

  const related = question.relatedQuestions ?? [];
  const gfgAlternatives = related.filter((r) => r.platform === "geeksforgeeks");

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-detail-title"
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-t-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 pb-[calc(env(safe-area-inset-bottom)+18px)] shadow-2xl sm:rounded-[14px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3.5">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {question.questionNumber ? (
                <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent)]">
                  GrabDSA #{question.questionNumber}
                </span>
              ) : null}
              <PlatformBadge platform={question.platform} />
              <span
                title={question.platformProblemId}
                className="max-w-[200px] truncate rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                {formatExternalId(question)}
              </span>
              <DifficultyBadge
                difficulty={question.difficulty}
                codeforcesRating={question.codeforcesRating}
              />
              {question.isPremium ? (
                <span className="inline-flex items-center gap-1 rounded border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-revision-fg)]">
                  <Lock className="h-3 w-3" />
                  <span>LC Premium</span>
                </span>
              ) : null}
            </div>
            <h2
              id="question-detail-title"
              className="text-lg font-semibold leading-snug text-[var(--text)] sm:text-xl"
            >
              {question.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close problem details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {/* Core Summary & Link */}
          <div className="space-y-3">
            {question.learningObjective ? (
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {question.learningObjective}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-1.5">
              {patternLabels.map((p) => (
                <span
                  key={p.id}
                  className={`rounded-[5px] px-2 py-0.5 text-xs ${
                    p.isPrimary
                      ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                      : "bg-[var(--surface-2)] text-[var(--text-secondary)]"
                  }`}
                >
                  {p.label}
                </span>
              ))}
              {(question.tags ?? []).slice(0, 6).map((tg) => (
                <span
                  key={tg}
                  className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                >
                  {tg}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={question.canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d btn-3d-primary inline-flex min-h-[40px] items-center gap-2 px-4 py-2 text-xs font-semibold"
              >
                <span>Open on Platform</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              {question.isPremium && gfgAlternatives.length > 0 ? (
                <a
                  href={gfgAlternatives[0].canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--status-solved-fg)] hover:opacity-90"
                >
                  <span>Open Free GFG Alternative</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          </div>

          {/* Related Problems & Cross-Platform Alternatives */}
          <section className="space-y-2.5 border-t border-[var(--border)] pt-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text)]">
              <ArrowRightLeft className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Related Questions & Cross-Platform Alternatives ({related.length})</span>
            </h3>

            {related.length === 0 ? (
              <p className="rounded-[8px] border border-dashed border-[var(--border)] p-3 text-xs text-[var(--text-secondary)]">
                No direct cross-platform equivalent has been verified and linked for this problem yet.
              </p>
            ) : (
              <div className="space-y-2">
                {related.map((rel) => {
                  const badge = getRelationBadge(rel.relationshipType);
                  return (
                    <div
                      key={rel.relatedQuestionId}
                      className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/60 p-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                            <PlatformBadge platform={rel.platform} />
                            <DifficultyBadge difficulty={rel.difficulty} />
                          </div>
                          <a
                            href={rel.canonicalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                          >
                            <span className="break-words">{rel.title}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                          </a>
                          {rel.notes ? (
                            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                              {rel.notes}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Verified Company Associations & Evidence */}
          <section className="space-y-2.5 border-t border-[var(--border)] pt-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text)]">
              <Building2 className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Company Associations & Verification ({question.companies.length})</span>
            </h3>

            {question.companies.length === 0 ? (
              <p className="rounded-[8px] border border-dashed border-[var(--border)] p-3 text-xs text-[var(--text-secondary)]">
                No verified or community-backed company associations recorded for this question yet. GrabDSA never assigns unverified company tags.
              </p>
            ) : (
              <div className="space-y-2">
                {question.companies.map((c) => {
                  const isVerified = c.verificationStatus === "verified";
                  return (
                    <div
                      key={c.companyId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <CompanyLogo name={c.companyName} size="xs" />
                          <span className="font-semibold text-[var(--text)]">{c.companyName}</span>
                          <span
                            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                              isVerified
                                ? "bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                                : "bg-[var(--status-attempted-bg)] text-[var(--status-attempted-fg)]"
                            }`}
                          >
                            {isVerified ? (
                              <ShieldCheck className="h-3 w-3" />
                            ) : (
                              <Info className="h-3 w-3" />
                            )}
                            <span>
                              {isVerified ? "Verified" : "Community Reported"}
                            </span>
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {c.evidenceType} · Checked {c.dateChecked}
                        </div>
                      </div>
                      {c.evidenceSourceUrl ? (
                        <a
                          href={c.evidenceSourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Evidence</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          {/* Personal Progress, Actions & Notes */}
          <section className="space-y-3 border-t border-[var(--border)] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text)]">
                <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Personal Progress &amp; Notes</span>
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusSelect
                  value={status}
                  ariaLabel={`Status for ${question.title}`}
                  locked={isGuest}
                  onLockedClick={() => openAuthPrompt("update problem progress")}
                  onChange={(next) =>
                    updateQuestionProgress(question.id, {
                      status: next,
                      incrementAttempt: next === "attempted" || next === "solved",
                    })
                  }
                />
                {status !== "attempted" ? (
                  <button
                    type="button"
                    onClick={() =>
                      isGuest
                        ? openAuthPrompt("mark problem attempted")
                        : updateQuestionProgress(question.id, {
                            status: "attempted",
                            incrementAttempt: true,
                          })
                    }
                    className="min-h-[30px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    Mark Attempted
                  </button>
                ) : null}
                {status !== "solved" ? (
                  <button
                    type="button"
                    onClick={() =>
                      isGuest
                        ? openAuthPrompt("mark problem solved")
                        : updateQuestionProgress(question.id, {
                            status: "solved",
                            incrementAttempt: true,
                          })
                    }
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-[6px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-2.5 py-1 text-xs font-medium text-[var(--status-solved-fg)] hover:opacity-90"
                  >
                    <Check className="h-3 w-3" />
                    <span>Mark Solved</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() =>
                    isGuest
                      ? openAuthPrompt("add problem to revision queue")
                      : updateQuestionProgress(question.id, {
                          status: status === "needs_revision" ? "attempted" : "needs_revision",
                        })
                  }
                  className={`inline-flex min-h-[30px] items-center gap-1 rounded-[6px] border px-2.5 py-1 text-xs font-medium ${
                    status === "needs_revision"
                      ? "border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]"
                      : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{status === "needs_revision" ? "In Revision" : "Add to Revision"}</span>
                </button>
              </div>
            </div>

            {isGuest ? (
              <p className="rounded-[8px] border border-dashed border-[var(--border)] p-3 text-xs text-[var(--text-secondary)]">
                Sign in to save personal notes, mistake logs, and completion status for this question.
              </p>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">Personal Notes</span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        setSavedFlag(false);
                      }}
                      placeholder="Key idea, time/space note..."
                      className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">Mistake Log</span>
                    <textarea
                      rows={3}
                      value={mistakes}
                      onChange={(e) => {
                        setMistakes(e.target.value);
                        setSavedFlag(false);
                      }}
                      placeholder="Edge cases or traps..."
                      className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-2 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--accent)]">
                    {savedFlag ? "Saved" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      updateQuestionProgress(question.id, {
                        personalNotes: notes,
                        mistakes,
                      });
                      setSavedFlag(true);
                    }}
                    className="btn-3d btn-3d-primary px-3.5 py-1.5 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Notes</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
