"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  FileText,
  Layers,
  Loader2,
  Pencil,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type { ProgressStatus } from "@/domain/types";
import {
  getRelatedRecognitionMistakes,
  type SolvedQuestionItem,
} from "@/domain/solvedLibrary";
import { DifficultyBadge, PlatformBadge } from "@/components/ui/Badges";

interface SolvedQuestionDetailPanelProps {
  item: SolvedQuestionItem;
  onBack: () => void;
  backLabel?: string;
}

const LANGUAGE_OPTIONS = [
  { value: "cpp", label: "C++17" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "typescript", label: "TypeScript / JS" },
  { value: "other", label: "Pseudocode / Other" },
];

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function SolvedQuestionDetailPanel({
  item,
  onBack,
  backLabel = "Back to solved questions",
}: SolvedQuestionDetailPanelProps) {
  const {
    snapshot,
    updateQuestionProgress,
    syncStatus,
    syncError,
    lastSavedAt,
    storageMode,
    clearSyncError,
  } = useDsa();

  const { question, progress, topicNames, topicPatternIds, companies } = item;

  const [isEditing, setIsEditing] = useState(false);
  const [notesDraft, setNotesDraft] = useState(progress.personalNotes);
  const [mistakesDraft, setMistakesDraft] = useState(progress.mistakes);
  const [takeawaysDraft, setTakeawaysDraft] = useState(progress.keyTakeaways ?? "");
  const [approachDraft, setApproachDraft] = useState(progress.personalApproach ?? "");
  const [solutionDraft, setSolutionDraft] = useState(progress.personalSolution ?? "");
  const [langDraft, setLangDraft] = useState(progress.solutionLanguage ?? "cpp");
  const [revisionDateDraft, setRevisionDateDraft] = useState(progress.revisionDueAt ?? "");
  const [saveRequested, setSaveRequested] = useState(false);

  // Sync draft state when navigating to a different question
  useEffect(() => {
    setNotesDraft(progress.personalNotes);
    setMistakesDraft(progress.mistakes);
    setTakeawaysDraft(progress.keyTakeaways ?? "");
    setApproachDraft(progress.personalApproach ?? "");
    setSolutionDraft(progress.personalSolution ?? "");
    setLangDraft(progress.solutionLanguage ?? "cpp");
    setRevisionDateDraft(progress.revisionDueAt ?? "");
    setIsEditing(false);
    setSaveRequested(false);
  }, [question.id, progress.personalNotes, progress.mistakes, progress.keyTakeaways, progress.personalApproach, progress.personalSolution, progress.solutionLanguage, progress.revisionDueAt]);

  const isDirty =
    notesDraft !== progress.personalNotes ||
    mistakesDraft !== progress.mistakes ||
    takeawaysDraft !== (progress.keyTakeaways ?? "") ||
    approachDraft !== (progress.personalApproach ?? "") ||
    solutionDraft !== (progress.personalSolution ?? "") ||
    langDraft !== (progress.solutionLanguage ?? "cpp") ||
    revisionDateDraft !== (progress.revisionDueAt ?? "");

  const tpById = new Map(snapshot.topicPatterns.map((tp) => [tp.id, tp]));
  const patternById = new Map(snapshot.patterns.map((p) => [p.id, p]));
  const topicById = new Map(snapshot.topics.map((t) => [t.id, t]));

  const associatedPatternLinks = topicPatternIds
    .map((tpId) => {
      const tp = tpById.get(tpId);
      const pat = tp ? patternById.get(tp.patternId) : undefined;
      const top = tp ? topicById.get(tp.topicId) : undefined;
      return tp && pat
        ? {
            tpId,
            patternName: pat.name,
            patternSlug: pat.slug,
            topicName: top?.name ?? "",
            topicSlug: top?.slug ?? "",
          }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const recognitionMistakes = getRelatedRecognitionMistakes(
    item,
    snapshot.recognitionAttempts,
    snapshot
  );

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    clearSyncError();
    setSaveRequested(true);
    updateQuestionProgress(question.id, {
      personalNotes: notesDraft,
      mistakes: mistakesDraft,
      keyTakeaways: takeawaysDraft,
      personalApproach: approachDraft,
      personalSolution: solutionDraft,
      solutionLanguage: langDraft,
      revisionDueAt: revisionDateDraft.trim() ? revisionDateDraft.trim() : null,
    });
  };

  useEffect(() => {
    if (saveRequested && syncStatus === "saved") {
      setIsEditing(false);
    }
  }, [saveRequested, syncStatus]);

  const handleToggleRevision = () => {
    clearSyncError();
    setSaveRequested(true);
    if (progress.revisionDueAt) {
      setRevisionDateDraft("");
      updateQuestionProgress(question.id, { revisionDueAt: null });
    } else {
      const nextDate = getTomorrowIsoDate();
      setRevisionDateDraft(nextDate);
      updateQuestionProgress(question.id, { revisionDueAt: nextDate });
    }
  };

  const handleStatusChange = (status: ProgressStatus) => {
    clearSyncError();
    setSaveRequested(true);
    updateQuestionProgress(question.id, { status });
  };

  const solvedDateLabel = progress.solvedAt
    ? new Date(progress.solvedAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : new Date(progress.updatedAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {saveRequested && syncStatus === "saving" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs text-[var(--text-secondary)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Saving to database...</span>
            </span>
          ) : saveRequested && syncStatus === "error" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-2.5 py-1 text-xs text-[var(--status-revision-fg)]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Save failed: {syncError ?? "Please retry."}</span>
            </span>
          ) : saveRequested && syncStatus === "saved" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-2.5 py-1 text-xs text-[var(--status-solved-fg)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {storageMode === "supabase_cloud" ? "Confirmed saved in Supabase" : "Saved locally"}
                {lastSavedAt ? ` · ${new Date(lastSavedAt).toLocaleTimeString()}` : ""}
              </span>
            </span>
          ) : null}
        </div>
      </div>

      {/* SECTION A: Problem Information */}
      <section className="surface-panel rounded-[12px] p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {typeof question.questionNumber === "number" ? (
                <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--text)]">
                  GrabDSA #{question.questionNumber}
                </span>
              ) : null}
              <PlatformBadge platform={question.platform} />
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                #{question.platformProblemId}
              </span>
              <DifficultyBadge difficulty={question.difficulty} codeforcesRating={question.codeforcesRating} />
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--status-solved-fg)]">
                <BookmarkCheck className="h-3 w-3" />
                Solved · {solvedDateLabel}
              </span>
              {progress.revisionDueAt ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--status-revision-fg)]">
                  <CalendarClock className="h-3 w-3" />
                  Revision: {progress.revisionDueAt}
                </span>
              ) : null}
            </div>

            <h2 className="font-serif text-xl leading-snug text-[var(--text)] sm:text-2xl">
              {question.title}
            </h2>

            {question.learningObjective ? (
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {question.learningObjective}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {topicNames.map((tName) => (
                <span
                  key={tName}
                  className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] font-medium text-[var(--text)]"
                >
                  {tName}
                </span>
              ))}
              {associatedPatternLinks.map((lnk) => (
                <Link
                  key={lnk.tpId}
                  href={`/patterns/${lnk.topicSlug}/${lnk.patternSlug}`}
                  className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)] hover:underline"
                >
                  {lnk.patternName}
                </Link>
              ))}
            </div>

            {companies.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Companies:
                </span>
                {companies.map((c) => (
                  <span
                    key={c.companyId}
                    title={`Evidence: ${c.evidenceType ?? c.verificationStatus}`}
                    className="rounded-[4px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                  >
                    {c.companyName}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-col sm:items-end">
            <a
              href={question.canonicalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-3d btn-3d-primary inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <span>Open on Platform</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleRevision}
                className="btn-3d btn-3d-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {progress.revisionDueAt ? "Remove from Revision" : "Mark for Revision"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditing((prev) => !prev)}
                className="btn-3d btn-3d-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                {isEditing ? (
                  <>
                    <X className="h-3.5 w-3.5" />
                    <span>Cancel Edit</span>
                  </>
                ) : (
                  <>
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Notes &amp; Solution</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION E: Inline Personal Notes & Solution Editor */}
      {isEditing ? (
        <form
          onSubmit={handleSaveAll}
          className="surface-panel space-y-4 rounded-[12px] border-[var(--accent)]/40 p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div>
              <h3 className="text-base font-semibold text-[var(--text)]">
                Edit Personal Notes &amp; Solution
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Stored privately in your account under Supabase RLS. Confirmation appears after database write succeeds.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-[var(--text-secondary)]">
                Status:
                <select
                  value={progress.status}
                  onChange={(e) => handleStatusChange(e.target.value as ProgressStatus)}
                  className="ml-1.5 rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-xs text-[var(--text)]"
                >
                  <option value="solved">Solved</option>
                  <option value="needs_revision">Needs Revision</option>
                  <option value="attempted">Attempted</option>
                </select>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text)]">
                Key Observations &amp; Personal Notes
              </label>
              <textarea
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Write key observations, invariant intuition, or edge-case reminders..."
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text)]">
                Mistakes &amp; Edge Cases Encountered
              </label>
              <textarea
                rows={4}
                value={mistakesDraft}
                onChange={(e) => setMistakesDraft(e.target.value)}
                placeholder="Log off-by-one bugs, overflow traps, wrong greedy assumptions..."
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text)]">
                My Written Approach / Pseudocode
              </label>
              <textarea
                rows={4}
                value={approachDraft}
                onChange={(e) => setApproachDraft(e.target.value)}
                placeholder="Summarize the step-by-step algorithm or pseudocode in your own words..."
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text)]">
                Complexity &amp; Key Takeaways
              </label>
              <textarea
                rows={4}
                value={takeawaysDraft}
                onChange={(e) => setTakeawaysDraft(e.target.value)}
                placeholder="Time/space complexity, alternative approach notes, follow-up twists..."
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)]"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[var(--text)]">
                My Code Solution
              </label>
              <select
                value={langDraft}
                onChange={(e) => setLangDraft(e.target.value)}
                aria-label="Solution programming language"
                className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs text-[var(--text)]"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={8}
              value={solutionDraft}
              onChange={(e) => setSolutionDraft(e.target.value)}
              placeholder="Paste or write your clean C++ / Python / Java solution here..."
              className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 font-mono text-xs leading-relaxed text-[var(--text)] placeholder:text-[var(--text-secondary)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>Scheduled Revision Date:</span>
              <input
                type="date"
                value={revisionDateDraft}
                onChange={(e) => setRevisionDateDraft(e.target.value)}
                className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-xs text-[var(--text)]"
              />
              {revisionDateDraft ? (
                <button
                  type="button"
                  onClick={() => setRevisionDateDraft("")}
                  className="text-[11px] text-[var(--accent-secondary)] hover:underline"
                >
                  Clear
                </button>
              ) : null}
            </label>

            <button
              type="submit"
              disabled={syncStatus === "saving" || !isDirty}
              className="btn-3d btn-3d-primary inline-flex min-h-[42px] items-center gap-1.5 px-5 py-2 text-xs disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{syncStatus === "saving" ? "Saving..." : "Save to My Library"}</span>
            </button>
          </div>
        </form>
      ) : null}

      {/* SECTION B & C: Read View for My Notes + My Solution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="surface-panel rounded-[12px] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <FileText className="h-4 w-4 text-[var(--accent)]" />
              <span>My Notes &amp; Mistakes</span>
            </div>
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                {item.hasNotes ? "Edit" : "+ Add Notes"}
              </button>
            ) : null}
          </div>

          {!item.hasNotes ? (
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              No personal notes recorded yet for this problem. Click{" "}
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="font-medium text-[var(--accent)] underline"
              >
                Add Notes
              </button>{" "}
              to record observations, edge cases, or mistakes.
            </p>
          ) : (
            <div className="mt-3 space-y-3 text-sm">
              {progress.personalNotes?.trim() ? (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Observations &amp; Intuition
                  </div>
                  <div className="mt-1 whitespace-pre-wrap rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs leading-relaxed text-[var(--text)]">
                    {progress.personalNotes}
                  </div>
                </div>
              ) : null}

              {progress.mistakes?.trim() ? (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                    Mistakes &amp; Pitfalls
                  </div>
                  <div className="mt-1 whitespace-pre-wrap rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] p-3 text-xs leading-relaxed text-[var(--text)]">
                    {progress.mistakes}
                  </div>
                </div>
              ) : null}

              {progress.keyTakeaways?.trim() ? (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Complexity &amp; Key Takeaways
                  </div>
                  <div className="mt-1 whitespace-pre-wrap rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs leading-relaxed text-[var(--text)]">
                    {progress.keyTakeaways}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>

        <section className="surface-panel rounded-[12px] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <Code2 className="h-4 w-4 text-[var(--accent)]" />
              <span>My Solution &amp; Written Approach</span>
            </div>
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                {item.hasSolutionContent ? "Edit" : "+ Add Solution"}
              </button>
            ) : null}
          </div>

          {!item.hasSolutionContent ? (
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              No personal written explanation or saved code recorded yet. Save your own approach
              or C++/Python/Java implementation to review later.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {progress.personalApproach?.trim() ? (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Written Explanation / Pseudocode
                  </div>
                  <div className="mt-1 whitespace-pre-wrap rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs leading-relaxed text-[var(--text)]">
                    {progress.personalApproach}
                  </div>
                </div>
              ) : null}

              {progress.personalSolution?.trim() ? (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Saved Code
                    </span>
                    <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                      {LANGUAGE_OPTIONS.find((l) => l.value === (progress.solutionLanguage ?? "cpp"))
                        ?.label ?? progress.solutionLanguage}
                    </span>
                  </div>
                  <pre className="mt-1 max-w-full overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 font-mono text-xs leading-relaxed text-[var(--text)]">
                    <code>{progress.personalSolution}</code>
                  </pre>
                </div>
              ) : null}
            </div>
          )}
        </section>
      </div>

      {/* SECTION D: Related Learning & Revision Integration */}
      <section className="surface-panel rounded-[12px] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <Layers className="h-4 w-4 text-[var(--accent)]" />
            <span>Related Learning &amp; Revision Context</span>
          </div>
          <Link
            href="/revision"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Open Revision Queue</span>
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[var(--text)]">
              Topic &amp; Pattern Connections
            </div>
            <div className="flex flex-wrap gap-2">
              {associatedPatternLinks.map((lnk) => (
                <div
                  key={lnk.tpId}
                  className="flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs"
                >
                  <Link
                    href={`/topics/${lnk.topicSlug}`}
                    className="text-[var(--text-secondary)] hover:underline"
                  >
                    {lnk.topicName}
                  </Link>
                  <span className="text-[var(--text-secondary)]">→</span>
                  <Link
                    href={`/patterns/${lnk.topicSlug}/${lnk.patternSlug}`}
                    className="font-medium text-[var(--accent)] hover:underline"
                  >
                    {lnk.patternName}
                  </Link>
                </div>
              ))}
            </div>

            {question.relatedQuestions && question.relatedQuestions.length > 0 ? (
              <div className="pt-2">
                <div className="text-xs font-semibold text-[var(--text)]">
                  Related Problems &amp; Alternatives
                </div>
                <ul className="mt-1.5 space-y-1.5">
                  {question.relatedQuestions.map((rel) => (
                    <li
                      key={`${rel.relatedQuestionId}-${rel.relationshipType}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <a
                          href={rel.canonicalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                        >
                          {rel.title}
                        </a>
                        <div className="text-[11px] capitalize text-[var(--text-secondary)]">
                          {rel.platform} · {rel.relationshipType.replace(/_/g, " ")}
                        </div>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
              <Compass className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
              <span>Related Pattern-Recognition Mistakes</span>
            </div>
            {recognitionMistakes.length === 0 ? (
              <p className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs text-[var(--text-secondary)]">
                No pattern-recognition misidentifications logged on this problem&apos;s patterns.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {recognitionMistakes.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-3 py-2 text-xs"
                  >
                    <div className="font-medium text-[var(--text)]">
                      Guessed {m.guessedPatternName} instead of {m.expectedPatternName}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      {new Date(m.attemptedAt).toLocaleDateString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs">
              <div className="flex items-center gap-1.5 font-medium text-[var(--text)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Revision Schedule Status</span>
              </div>
              <p className="mt-1 text-[var(--text-secondary)]">
                {progress.revisionDueAt
                  ? `Scheduled for review on ${progress.revisionDueAt}. Appears alongside your solved problems in the Revision Queue.`
                  : "Not currently queued for scheduled revision. Use 'Mark for Revision' above to add a spaced-review date."}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
