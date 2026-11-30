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
    <div className="space-y-8 pb-12">
      <header className="border-b border-[#E3E1D8] pb-6">
        <p className="font-mono text-xs text-[#456454]">Platform Adapters</p>
        <h1 className="mt-1 text-4xl text-[#202922]">Connected Accounts</h1>
        <p className="mt-1.5 max-w-2xl text-base text-[#68716A]">
          Link your Codeforces handle and public LeetCode username. DSA Nexus never asks for
          passwords, session cookies, or CSRF tokens.
        </p>
      </header>

      {message ? (
        <div className="flex items-center gap-2 rounded-[8px] border border-[#C7D3C4] bg-[#EDF1EC] px-4 py-3 text-sm text-[#263F34]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-[8px] border border-[#DFBDB9] bg-[#F6E8E6] px-4 py-3 text-sm text-[#843730]">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl text-[#202922]">Codeforces</h2>
            <span className="rounded bg-[#EDF1EC] px-2.5 py-0.5 font-mono text-xs text-[#263F34]">
              Official API (M4)
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#68716A]">
            {PLATFORM_ADAPTERS.codeforces.authPolicyNote}
          </p>

          <form onSubmit={handleSaveCodeforces} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#202922]">
                Codeforces Handle
              </label>
              <input
                type="text"
                value={cfHandle}
                onChange={(e) => setCfHandle(e.target.value)}
                placeholder="e.g., tourist"
                className="w-full rounded-[6px] border border-[#E3E1D8] bg-[#F4F3EE] px-3 py-2 text-sm focus:border-[#456454] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#263F34] px-4 py-2 text-xs font-medium text-[#F4F3EE] hover:bg-[#456454]"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Save Codeforces Handle</span>
            </button>
          </form>

          {existingCf ? (
            <div className="mt-4 border-t border-[#E3E1D8] pt-3 text-xs text-[#68716A]">
              <a
                href={existingCf.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#263F34] hover:underline"
              >
                <span>{existingCf.profileUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1">{existingCf.lastSyncMessage}</p>
            </div>
          ) : null}
        </section>

        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl text-[#202922]">LeetCode</h2>
            <span className="rounded bg-[#F4F3EE] px-2.5 py-0.5 font-mono text-xs text-[#68716A]">
              Manual Tracking
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#68716A]">
            {PLATFORM_ADAPTERS.leetcode.authPolicyNote}
          </p>

          <form onSubmit={handleSaveLeetCode} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#202922]">
                Public LeetCode Username
              </label>
              <input
                type="text"
                value={lcHandle}
                onChange={(e) => setLcHandle(e.target.value)}
                placeholder="e.g., your-username"
                className="w-full rounded-[6px] border border-[#E3E1D8] bg-[#F4F3EE] px-3 py-2 text-sm focus:border-[#456454] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E3E1D8] bg-[#F4F3EE] px-4 py-2 text-xs font-medium text-[#202922] hover:bg-[#EAE8E0]"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Save Public Profile Link</span>
            </button>
          </form>

          {existingLc ? (
            <div className="mt-4 border-t border-[#E3E1D8] pt-3 text-xs text-[#68716A]">
              <a
                href={existingLc.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#263F34] hover:underline"
              >
                <span>{existingLc.profileUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1">{existingLc.lastSyncMessage}</p>
            </div>
          ) : null}
        </section>
      </div>

      <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-5 text-sm text-[#68716A]">
        <div className="flex items-center gap-2 font-medium text-[#202922]">
          <Info className="h-4 w-4 text-[#456454]" />
          <span>Future Platforms (CodeChef &amp; GeeksforGeeks)</span>
        </div>
        <p className="mt-1 text-xs">
          Both platforms are accommodated in the PostgreSQL schema and provider adapter interface,
          and remain disabled until a later release.
        </p>
      </section>
    </div>
  );
}
