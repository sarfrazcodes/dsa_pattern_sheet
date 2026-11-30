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
      <header className="border-b border-[#DEDCD4] pb-5">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#54718B]">
          Platform Adapters
        </p>
        <h1 className="mt-1 text-3xl font-semibold text-[#141B27]">Connected Accounts</h1>
        <p className="mt-1 text-sm text-[#5E6875]">
          Link your Codeforces handle and public LeetCode username. DSA Nexus never asks for
          passwords, session cookies, or CSRF tokens.
        </p>
      </header>

      {message ? (
        <div className="flex items-center gap-2 rounded-[6px] border border-[#C8D4C4] bg-[#EEF2EC] px-4 py-3 text-sm text-[#3B5238]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-[6px] border border-[#DFBDB8] bg-[#F6E9E7] px-4 py-3 text-sm text-[#873A32]">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#141B27]">Codeforces</h2>
            <span className="rounded bg-[#EEF2EC] px-2 py-0.5 font-mono text-[10px] uppercase text-[#3B5238]">
              Official API (M4)
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#5E6875]">
            {PLATFORM_ADAPTERS.codeforces.authPolicyNote}
          </p>

          <form onSubmit={handleSaveCodeforces} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#141B27]">
                Codeforces Handle
              </label>
              <input
                type="text"
                value={cfHandle}
                onChange={(e) => setCfHandle(e.target.value)}
                placeholder="e.g., tourist"
                className="w-full rounded-[5px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-2 text-sm focus:border-[#54718B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#141B27] px-4 py-2 text-xs font-medium text-[#F2EFE7] hover:bg-[#222D3B]"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Save Codeforces Handle</span>
            </button>
          </form>

          {existingCf ? (
            <div className="mt-4 border-t border-[#DEDCD4] pt-3 text-xs text-[#5E6875]">
              <a
                href={existingCf.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#54718B] hover:underline"
              >
                <span>{existingCf.profileUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1">{existingCf.lastSyncMessage}</p>
            </div>
          ) : null}
        </section>

        <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#141B27]">LeetCode</h2>
            <span className="rounded bg-[#F2EFE7] px-2 py-0.5 font-mono text-[10px] uppercase text-[#5E6875]">
              Manual Tracking
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#5E6875]">
            {PLATFORM_ADAPTERS.leetcode.authPolicyNote}
          </p>

          <form onSubmit={handleSaveLeetCode} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#141B27]">
                Public LeetCode Username
              </label>
              <input
                type="text"
                value={lcHandle}
                onChange={(e) => setLcHandle(e.target.value)}
                placeholder="e.g., your-username"
                className="w-full rounded-[5px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-2 text-sm focus:border-[#54718B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] px-4 py-2 text-xs font-medium text-[#141B27] hover:bg-[#E9E5DB]"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Save Public Profile Link</span>
            </button>
          </form>

          {existingLc ? (
            <div className="mt-4 border-t border-[#DEDCD4] pt-3 text-xs text-[#5E6875]">
              <a
                href={existingLc.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#54718B] hover:underline"
              >
                <span>{existingLc.profileUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1">{existingLc.lastSyncMessage}</p>
            </div>
          ) : null}
        </section>
      </div>

      <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-4 text-xs text-[#5E6875]">
        <div className="flex items-center gap-2 font-medium text-[#141B27]">
          <Info className="h-4 w-4 text-[#54718B]" />
          <span>Future Platforms (CodeChef &amp; GeeksforGeeks)</span>
        </div>
        <p className="mt-1">
          Both platforms are accommodated in the PostgreSQL schema and provider adapter interface,
          and remain disabled until a later release.
        </p>
      </section>
    </div>
  );
}
