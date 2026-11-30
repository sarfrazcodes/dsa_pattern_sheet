"use client";

import React, { useState } from "react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#292D29]/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#E4E1D9] bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between border-b border-[#E4E1D9] pb-3">
          <h2 className="text-lg font-semibold text-[#292D29]">Add Question</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded p-1 text-[#777B73] hover:bg-[#EFECE4] hover:text-[#292D29]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          <div className="mb-4 rounded border border-[#E5CBC6] bg-[#F7ECEA] px-3 py-2 text-xs text-[#8D3F36]">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#292D29]">Question Title</label>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Subarray Sum Equals K"
              className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm focus:border-[#526B55] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292D29]">Platform</label>
              <select
                value={platform}
                onChange={(e) => {
                  const next = e.target.value as Platform;
                  setPlatform(next);
                  if (next === "codeforces") setSubmissionFormat("full_program_io");
                  else setSubmissionFormat("function_based");
                }}
                className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
              >
                <option value="leetcode">LeetCode</option>
                <option value="codeforces">Codeforces</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292D29]">
                Platform Problem ID
              </label>
              <input
                required
                type="text"
                value={platformProblemId}
                onChange={(e) => setPlatformProblemId(e.target.value)}
                placeholder={platform === "leetcode" ? "e.g., 560" : "e.g., 1920C"}
                className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#292D29]">
              Canonical Problem URL
            </label>
            <input
              required
              type="url"
              value={canonicalUrl}
              onChange={(e) => setCanonicalUrl(e.target.value)}
              placeholder="https://leetcode.com/problems/..."
              className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292D29]">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
              >
                {platform === "codeforces" ? <option value="beginner">Beginner</option> : null}
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            {platform === "codeforces" ? (
              <div>
                <label className="mb-1 block text-xs font-medium text-[#292D29]">
                  Codeforces Rating
                </label>
                <input
                  type="number"
                  min={800}
                  max={3500}
                  step={100}
                  value={codeforcesRating}
                  onChange={(e) => setCodeforcesRating(e.target.value)}
                  className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-medium text-[#292D29]">
                  Submission Format
                </label>
                <select
                  value={submissionFormat}
                  onChange={(e) => setSubmissionFormat(e.target.value as SubmissionFormat)}
                  className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
                >
                  <option value="function_based">Function-based</option>
                  <option value="full_program_io">Full-program I/O</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#292D29]">
              Primary Topic & Pattern
            </label>
            <select
              value={primaryTopicPatternId}
              onChange={(e) => setPrimaryTopicPatternId(e.target.value)}
              className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
            >
              {snapshot.topicPatterns.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tpLabel(tp.id)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#292D29]">
              Secondary Pattern Tags (optional — will not inflate topic totals)
            </label>
            <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto rounded border border-[#E4E1D9] bg-[#F6F5F0] p-2">
              {snapshot.topicPatterns
                .filter((tp) => tp.id !== primaryTopicPatternId)
                .map((tp) => {
                  const checked = secondaryIds.includes(tp.id);
                  return (
                    <label
                      key={tp.id}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-xs ${
                        checked ? "bg-[#526B55] text-white" : "bg-white text-[#292D29]"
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
            <label className="mb-1 block text-xs font-medium text-[#292D29]">
              Original Learning Objective
            </label>
            <textarea
              rows={2}
              value={learningObjective}
              onChange={(e) => setLearningObjective(e.target.value)}
              placeholder="One-sentence summary of what pattern or edge case this teaches..."
              className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292D29]">
                Company Tag (optional)
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Google"
                className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292D29]">
                Attribution Status
              </label>
              <select
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
              >
                <option value="verified">Verified by reliable source</option>
                <option value="community_reported">Community reported</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>
          </div>

          {companyName.trim() ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292D29]">
                Evidence Source URL
              </label>
              <input
                type="url"
                value={evidenceSourceUrl}
                onChange={(e) => setEvidenceSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm"
              />
            </div>
          ) : null}

          <label className="flex items-center gap-2 text-xs text-[#777B73]">
            <input
              type="checkbox"
              checked={isCustom}
              onChange={(e) => setIsCustom(e.target.checked)}
            />
            <span>Mark as personal custom practice question (removable)</span>
          </label>

          <div className="flex justify-end gap-2 border-t border-[#E4E1D9] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-[#E4E1D9] bg-white px-4 py-2 text-sm font-medium text-[#292D29] hover:bg-[#EFECE4]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-[#526B55] px-4 py-2 text-sm font-medium text-white hover:bg-[#435946]"
            >
              Save Question
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
