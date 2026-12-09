"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type { Difficulty, Platform, SubmissionFormat, VerificationStatus } from "@/domain/types";

export function AddQuestionModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { snapshot, addQuestion } = useDsa();

  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<Platform>("leetcode");
  const [platformProblemId, setPlatformProblemId] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [codeforcesRating, setCodeforcesRating] = useState("1400");
  const [primaryTopicPatternId, setPrimaryTopicPatternId] = useState(
    snapshot.topicPatterns[0]?.id ?? ""
  );
  const [secondaryIds, setSecondaryIds] = useState<string[]>([]);
  const [learningObjective, setLearningObjective] = useState("");
  const [submissionFormat, setSubmissionFormat] = useState<SubmissionFormat>("function_based");
  const [companyName, setCompanyName] = useState("");
  const [evidenceSourceUrl, setEvidenceSourceUrl] = useState("");
  const [verificationStatus, setVerificationStatus] =
    useState<VerificationStatus>("community_reported");
  const [isCustom, setIsCustom] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!primaryTopicPatternId && snapshot.topicPatterns.length > 0) {
      setPrimaryTopicPatternId(snapshot.topicPatterns[0].id);
    }
  }, [primaryTopicPatternId, snapshot.topicPatterns]);

  if (!open) return null;

  const tpLabel = (tpId: string) => {
    const tp = snapshot.topicPatterns.find((item) => item.id === tpId);
    if (!tp) return tpId;
    const topic = snapshot.topics.find((t) => t.id === tp.topicId);
    const pattern = snapshot.patterns.find((p) => p.id === tp.patternId);
    return `${topic?.name ?? ""} → ${pattern?.name ?? ""}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = addQuestion({
      title,
      platform,
      platformProblemId,
      canonicalUrl,
      difficulty,
      codeforcesRating: platform === "codeforces" ? Number(codeforcesRating) || null : null,
      primaryTopicPatternId,
      secondaryTopicPatternIds: secondaryIds,
      learningObjective,
      submissionFormat: platform === "codeforces" ? "full_program_io" : submissionFormat,
      companyAttribution: companyName.trim()
        ? {
          companyName,
          evidenceSourceUrl: evidenceSourceUrl || canonicalUrl,
          evidenceType: "Owner-curated reference",
          verificationStatus,
        }
        : null,
      isCustom,
    });

    if (result.error) {
      setError(result.error);
      return;
    }

    setTitle("");
    setPlatformProblemId("");
    setCanonicalUrl("");
    setLearningObjective("");
    setCompanyName("");
    setEvidenceSourceUrl("");
    setSecondaryIds([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add Question"
      onClick={onClose}
    >
      <div
        className="animate-editorial-in max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-[16px] border border-[var(--border)] bg-[var(--surface-elevated)] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-lift)] sm:rounded-[12px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
          <h2 className="text-xl text-[var(--text)]">Add Question</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          <div className="mb-4 rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-3 py-2 text-xs text-[var(--status-revision-fg)]">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text)]">
              Question Title
            </label>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Subarray Sum Equals K"
              className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">Platform</label>
              <select
                value={platform}
                onChange={(e) => {
                  const next = e.target.value as Platform;
                  setPlatform(next);
                  if (next === "codeforces") setSubmissionFormat("full_program_io");
                  else setSubmissionFormat("function_based");
                }}
                className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              >
                <option value="leetcode">LeetCode</option>
                <option value="codeforces">Codeforces</option>
                <option value="geeksforgeeks">GeeksforGeeks</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Platform Problem ID
              </label>
              <input
                required
                type="text"
                value={platformProblemId}
                onChange={(e) => setPlatformProblemId(e.target.value)}
                placeholder={
                  platform === "leetcode"
                    ? "e.g., 560"
                    : platform === "geeksforgeeks"
                      ? "e.g., kadanes-algorithm-1587115620"
                      : "e.g., 1920C"
                }
                className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text)]">
              Canonical Problem URL
            </label>
            <input
              required
              type="url"
              value={canonicalUrl}
              onChange={(e) => setCanonicalUrl(e.target.value)}
              placeholder={
                platform === "geeksforgeeks"
                  ? "https://www.geeksforgeeks.org/problems/..."
                  : platform === "codeforces"
                    ? "https://codeforces.com/problemset/problem/..."
                    : "https://leetcode.com/problems/..."
              }
              className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              >
                {platform === "codeforces" || platform === "geeksforgeeks" ? (
                  <option value="beginner">Beginner</option>
                ) : null}
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            {platform === "codeforces" ? (
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                  Codeforces Rating
                </label>
                <input
                  type="number"
                  min={800}
                  max={3500}
                  step={100}
                  value={codeforcesRating}
                  onChange={(e) => setCodeforcesRating(e.target.value)}
                  className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                  Submission Format
                </label>
                <select
                  value={submissionFormat}
                  onChange={(e) => setSubmissionFormat(e.target.value as SubmissionFormat)}
                  className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
                >
                  <option value="function_based">Function-based</option>
                  <option value="full_program_io">Full-program I/O</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text)]">
              Primary Topic &amp; Pattern
            </label>
            <select
              value={primaryTopicPatternId}
              onChange={(e) => setPrimaryTopicPatternId(e.target.value)}
              className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
            >
              {snapshot.topicPatterns.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tpLabel(tp.id)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text)]">
              Secondary Pattern Tags (optional)
            </label>
            <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] p-2">
              {snapshot.topicPatterns
                .filter((tp) => tp.id !== primaryTopicPatternId)
                .map((tp) => {
                  const checked = secondaryIds.includes(tp.id);
                  return (
                    <label
                      key={tp.id}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-xs ${checked
                        ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "bg-[var(--surface)] text-[var(--text)]"
                        }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) setSecondaryIds((prev) => [...prev, tp.id]);
                          else setSecondaryIds((prev) => prev.filter((id) => id !== tp.id));
                        }}
                        className="sr-only"
                      />
                      <span>{tpLabel(tp.id)}</span>
                    </label>
                  );
                })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text)]">
              Original Learning Objective
            </label>
            <textarea
              rows={2}
              value={learningObjective}
              onChange={(e) => setLearningObjective(e.target.value)}
              placeholder="One-sentence summary of what pattern or edge case this teaches..."
              className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Company Tag (optional)
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Google"
                className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Attribution Status
              </label>
              <select
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              >
                <option value="verified">Verified by reliable source</option>
                <option value="community_reported">Community reported</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>
          </div>

          {companyName.trim() ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Evidence Source URL
              </label>
              <input
                type="url"
                value={evidenceSourceUrl}
                onChange={(e) => setEvidenceSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              />
            </div>
          ) : null}

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={isCustom}
              onChange={(e) => setIsCustom(e.target.checked)}
            />
            <span>Mark as personal custom practice question (removable)</span>
          </label>

          <div className="flex justify-end gap-2.5 border-t border-[var(--border)] pt-4">
            <button type="button" onClick={onClose} className="btn-3d btn-3d-secondary px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="btn-3d btn-3d-primary px-4 py-2 text-sm">
              Save Question
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
