"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Info, Link2 } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { PLATFORM_ADAPTERS } from "@/lib/integrations/types";
import { SettingsNav } from "@/components/settings/SettingsNav";

function CodeforcesLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect x="2.5" y="9" width="4.5" height="11" rx="1.2" fill="#F4C430" />
      <rect x="9.75" y="4" width="4.5" height="16" rx="1.2" fill="#1F8ACB" />
      <rect x="17" y="11" width="4.5" height="9" rx="1.2" fill="#D32F2F" />
    </svg>
  );
}

function LeetCodeLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <path
        d="M14.7 4.2L6.8 12.1a3.2 3.2 0 0 0 0 4.5l2.6 2.6a3.2 3.2 0 0 0 4.5 0l3.2-3.2"
        stroke="#FFA116"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.2 14.3h7.3"
        stroke="#B3B3B3"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M9.6 9.3l4.6-4.6"
        stroke="#1F2937"
        className="dark:stroke-[#E5E7EB]"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IntegrationsManager() {
  const { snapshot, storageMode, isGuest, openAuthPrompt, syncError, saveExternalProfile } =
    useDsa();

  const existingCf = snapshot.externalProfiles.find((p) => p.platform === "codeforces");
  const existingLc = snapshot.externalProfiles.find((p) => p.platform === "leetcode");

  const [cfHandle, setCfHandle] = useState(existingCf?.handle ?? "");
  const [lcHandle, setLcHandle] = useState(existingLc?.handle ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existingCf?.handle !== undefined) setCfHandle(existingCf.handle);
  }, [existingCf?.handle]);

  useEffect(() => {
    if (existingLc?.handle !== undefined) setLcHandle(existingLc.handle);
  }, [existingLc?.handle]);

  const handleSaveCodeforces = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGuest) {
      openAuthPrompt("save your Codeforces profile link");
      return;
    }
    setMessage(null);
    setError(null);
    const adapter = PLATFORM_ADAPTERS.codeforces;
    if (!adapter.validateHandleFormat(cfHandle)) {
      setError("Codeforces handle must be 3–24 characters (letters, digits, _, ., -).");
      return;
    }
    const cloudSaved = storageMode === "supabase_cloud";
    saveExternalProfile({
      platform: "codeforces",
      handle: cfHandle.trim(),
      profileUrl: adapter.buildProfileUrl(cfHandle),
      isVerified: false,
      lastSyncedAt: null,
      lastSyncMessage: cloudSaved
        ? "Profile link saved to your GrabDSA account. Manual problem status tracking is active."
        : "Profile link saved in browser demo storage.",
    });
    setMessage(
      cloudSaved
        ? "Codeforces handle saved to your account."
        : "Codeforces handle saved in local browser storage."
    );
  };

  const handleSaveLeetCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGuest) {
      openAuthPrompt("save your LeetCode profile link");
      return;
    }
    setMessage(null);
    setError(null);
    const adapter = PLATFORM_ADAPTERS.leetcode;
    if (!adapter.validateHandleFormat(lcHandle)) {
      setError("LeetCode username must be 2–30 characters (letters, digits, _, -).");
      return;
    }
    const cloudSaved = storageMode === "supabase_cloud";
    saveExternalProfile({
      platform: "leetcode",
      handle: lcHandle.trim(),
      profileUrl: adapter.buildProfileUrl(lcHandle),
      isVerified: false,
      lastSyncedAt: null,
      lastSyncMessage: cloudSaved
        ? "Public profile linked to your GrabDSA account. Manual completion tracking is active."
        : "Public profile saved in browser demo storage.",
    });
    setMessage(
      cloudSaved
        ? "LeetCode public username saved to your account."
        : "LeetCode public username saved in local browser storage."
    );
  };

  return (
    <div className="space-y-5 pb-12 sm:space-y-8">
      <header className="border-b border-[var(--border)] pb-4 sm:pb-6">
        <p className="font-mono text-xs text-[var(--accent)]">Settings · Platform Adapters</p>
        <h1 className="mt-1 text-2xl text-[var(--text)] sm:text-4xl">
          Coding Platform Integrations
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)] sm:mt-1.5 sm:text-base">
          Connect your public coding profiles to bring supported platform information into your
          GrabDSA learning experience.
        </p>
        <p className="mt-2 max-w-2xl text-xs text-[var(--text-secondary)]">
          GrabDSA never asks for passwords, session cookies, or CSRF tokens.
        </p>
      </header>

      <SettingsNav />

      {message ? (
        <div className="flex items-center gap-2 rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-4 py-3 text-sm text-[var(--status-solved-fg)]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : null}

      {syncError ? (
        <div className="rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-4 py-3 text-sm text-[var(--status-revision-fg)]">
          Database error: {syncError}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-4 py-3 text-sm text-[var(--status-revision-fg)]">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
        <section className="surface-panel rounded-[10px] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CodeforcesLogo className="h-5 w-5 shrink-0" />
              <h2 className="text-lg text-[var(--text)] sm:text-xl">Codeforces</h2>
            </div>
            <span className="rounded bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs text-[var(--accent)]">
              Official API (M4)
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            {PLATFORM_ADAPTERS.codeforces.authPolicyNote}
          </p>

          <form onSubmit={handleSaveCodeforces} className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="codeforces-handle-input"
                className="mb-1 block text-xs font-medium text-[var(--text)]"
              >
                Codeforces Handle
              </label>
              <input
                id="codeforces-handle-input"
                type="text"
                value={cfHandle}
                onChange={(e) => setCfHandle(e.target.value)}
                placeholder="e.g., tourist"
                className="min-h-[44px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none sm:min-h-0"
              />
            </div>
            <button
              type="submit"
              className="btn-3d btn-3d-primary min-h-[44px] w-full justify-center px-4 py-2 text-xs sm:min-h-0 sm:w-auto"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Save Codeforces Handle</span>
            </button>
          </form>

          {existingCf ? (
            <div className="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-secondary)]">
              <a
                href={existingCf.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
              >
                <span>{existingCf.profileUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1">{existingCf.lastSyncMessage}</p>
            </div>
          ) : null}
        </section>

        <section className="surface-panel rounded-[10px] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <LeetCodeLogo className="h-5 w-5 shrink-0" />
              <h2 className="text-lg text-[var(--text)] sm:text-xl">LeetCode</h2>
            </div>
            <span className="rounded bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
              Manual Tracking
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            {PLATFORM_ADAPTERS.leetcode.authPolicyNote}
          </p>

          <form onSubmit={handleSaveLeetCode} className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="leetcode-handle-input"
                className="mb-1 block text-xs font-medium text-[var(--text)]"
              >
                Public LeetCode Username
              </label>
              <input
                id="leetcode-handle-input"
                type="text"
                value={lcHandle}
                onChange={(e) => setLcHandle(e.target.value)}
                placeholder="e.g., your-username"
                className="min-h-[44px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none sm:min-h-0"
              />
            </div>
            <button
              type="submit"
              className="btn-3d btn-3d-secondary min-h-[44px] w-full justify-center px-4 py-2 text-xs sm:min-h-0 sm:w-auto"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Save Public Profile Link</span>
            </button>
          </form>

          {existingLc ? (
            <div className="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-secondary)]">
              <a
                href={existingLc.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
              >
                <span>{existingLc.profileUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1">{existingLc.lastSyncMessage}</p>
            </div>
          ) : null}
        </section>
      </div>

      <section className="surface-panel rounded-[10px] p-5 text-sm text-[var(--text-secondary)]">
        <div className="flex items-center gap-2 font-medium text-[var(--text)]">
          <Info className="h-4 w-4 text-[var(--accent)]" />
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
