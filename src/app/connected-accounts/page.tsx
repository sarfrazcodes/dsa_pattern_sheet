"use client";

import React, { useState } from "react";
import { CheckCircle2, ExternalLink, Info, Link2 } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { PLATFORM_ADAPTERS } from "@/lib/integrations/types";

export default function ConnectedAccountsPage() {
  const { snapshot, saveExternalProfile } = useDsa();

  const existingCf = snapshot.externalProfiles.find((p) => p.platform === "codeforces");
  const existingLc = snapshot.externalProfiles.find((p) => p.platform === "leetcode");

  const [cfHandle, setCfHandle] = useState(existingCf?.handle ?? "");
  const [lcHandle, setLcHandle] = useState(existingLc?.handle ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSaveCodeforces = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const adapter = PLATFORM_ADAPTERS.codeforces;
    if (!adapter.validateHandleFormat(cfHandle)) {
      setError("Codeforces handle must be 3–24 characters (letters, digits, _, ., -).");
      return;
    }
    saveExternalProfile({
      platform: "codeforces",
      handle: cfHandle.trim(),
      profileUrl: adapter.buildProfileUrl(cfHandle),
      isVerified: false,
      lastSyncedAt: null,
      lastSyncMessage:
        "Handle saved locally. Official Codeforces API sync (user.info & user.status) connects in Milestone 4.",
    });
    setMessage("Codeforces handle saved locally. Automatic API sync will be enabled in Milestone 4.");
  };

  const handleSaveLeetCode = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const adapter = PLATFORM_ADAPTERS.leetcode;
    if (!adapter.validateHandleFormat(lcHandle)) {
      setError("LeetCode username must be 2–30 characters (letters, digits, _, -).");
      return;
    }
    saveExternalProfile({
      platform: "leetcode",
      handle: lcHandle.trim(),
      profileUrl: adapter.buildProfileUrl(lcHandle),
      isVerified: false,
      lastSyncedAt: null,
      lastSyncMessage: "Public profile linked. Manual completion tracking is active.",
    });
    setMessage("LeetCode public username saved locally.");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <header className="border-b border-[#E4E1D9] pb-5">
        <h1 className="text-3xl font-semibold text-[#292D29]">Connected Accounts</h1>
        <p className="mt-1 text-sm text-[#777B73]">
          Link your Codeforces handle and public LeetCode username. DSA Nexus never asks for
          passwords, session cookies, or CSRF tokens.
        </p>
      </header>

      {message ? (
        <div className="flex items-center gap-2 rounded-md border border-[#D5E0D6] bg-[#EEF3EE] px-4 py-3 text-sm text-[#3F5742]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-md border border-[#E5CBC6] bg-[#F7ECEA] px-4 py-3 text-sm text-[#8D3F36]">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Codeforces */}
        <section className="rounded-lg border border-[#E4E1D9] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#292D29]">Codeforces</h2>
            <span className="rounded bg-[#EEF3EE] px-2 py-0.5 text-[11px] font-medium text-[#3F5742]">
              Official API (Milestone 4)
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#777B73]">
            {PLATFORM_ADAPTERS.codeforces.authPolicyNote}
          </p>

          <form onSubmit={handleSaveCodeforces} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292D29]">
                Codeforces Handle
              </label>
              <input
                type="text"
                value={cfHandle}
                onChange={(e) => setCfHandle(e.target.value)}
                placeholder="e.g., tourist"
                className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm focus:border-[#526B55] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#526B55] px-4 py-2 text-xs font-medium text-white hover:bg-[#435946]"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Save Codeforces Handle</span>
            </button>
          </form>

          {existingCf ? (
            <div className="mt-4 border-t border-[#E4E1D9] pt-3 text-xs text-[#777B73]">
              <a
                href={existingCf.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#526B55] hover:underline"
              >
                <span>{existingCf.profileUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1">{existingCf.lastSyncMessage}</p>
            </div>
          ) : null}
        </section>

        {/* LeetCode */}
        <section className="rounded-lg border border-[#E4E1D9] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#292D29]">LeetCode</h2>
            <span className="rounded bg-[#EFECE4] px-2 py-0.5 text-[11px] font-medium text-[#292D29]">
              Manual Tracking
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#777B73]">
            {PLATFORM_ADAPTERS.leetcode.authPolicyNote}
          </p>

          <form onSubmit={handleSaveLeetCode} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292D29]">
                Public LeetCode Username
              </label>
              <input
                type="text"
                value={lcHandle}
                onChange={(e) => setLcHandle(e.target.value)}
                placeholder="e.g., your-username"
                className="w-full rounded border border-[#E4E1D9] bg-[#F6F5F0] px-3 py-2 text-sm focus:border-[#526B55] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E1D9] bg-[#F6F5F0] px-4 py-2 text-xs font-medium text-[#292D29] hover:bg-[#EFECE4]"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Save Public Profile Link</span>
            </button>
          </form>

          {existingLc ? (
            <div className="mt-4 border-t border-[#E4E1D9] pt-3 text-xs text-[#777B73]">
              <a
                href={existingLc.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#526B55] hover:underline"
              >
                <span>{existingLc.profileUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1">{existingLc.lastSyncMessage}</p>
            </div>
          ) : null}
        </section>
      </div>

      {/* Reserved Future Platforms */}
      <section className="rounded-lg border border-[#E4E1D9] bg-[#F6F5F0] p-4 text-xs text-[#777B73]">
        <div className="flex items-center gap-2 font-medium text-[#292D29]">
          <Info className="h-4 w-4 text-[#526B55]" />
          <span>Future Platforms (CodeChef & GeeksforGeeks)</span>
        </div>
        <p className="mt-1">
          Both platforms are accommodated in the PostgreSQL schema and provider adapter interface,
          and remain disabled until a later release.
        </p>
      </section>
    </div>
  );
}
