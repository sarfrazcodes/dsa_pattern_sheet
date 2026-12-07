"use client";

import React, { useState } from "react";
import { Cloud, HardDrive, RotateCcw, Save } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { useAuth } from "@/context/AuthContext";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";

export default function SettingsPage() {
  const { snapshot, storageMode, updateCurationTargets, resetDemoState } = useDsa();
  const { user, profile } = useAuth();
  const [lcTarget, setLcTarget] = useState(snapshot.curationTargets.leetcodePerPattern);
  const [cfTarget, setCfTarget] = useState(snapshot.curationTargets.codeforcesPerPattern);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurationTargets({
      leetcodePerPattern: lcTarget,
      codeforcesPerPattern: cfTarget,
    });
    setSavedNotice("Curation targets updated.");
  };

  return (
    <div className="space-y-8 pb-12">
      <header className="border-b border-[var(--border)] pb-6">
        <p className="font-mono text-xs text-[var(--accent)]">Configuration</p>
        <h1 className="mt-1 text-4xl text-[var(--text)]">Settings</h1>
        <p className="mt-1.5 text-base text-[var(--text-secondary)]">
          Configure appearance, pattern curation targets, and account storage preferences.
        </p>
      </header>

      {savedNotice ? (
        <div className="rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-4 py-2.5 text-sm text-[var(--status-solved-fg)]">
          {savedNotice}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="surface-panel rounded-[10px] p-6">
          <h2 className="text-xl text-[var(--text)]">Appearance &amp; Theme</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Choose Light, Dark, or follow your operating system preference. Saved locally and
            compatible with future user profile sync.
          </p>
          <div className="mt-4">
            <ThemeSwitcher />
          </div>
        </section>

        <section className="surface-panel rounded-[10px] p-6">
          {storageMode === "supabase_cloud" ? (
            <>
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent)]">
                <Cloud className="h-3.5 w-3.5" />
                <span>Supabase PostgreSQL · RLS Enabled</span>
              </div>
              <h2 className="mt-1 text-xl text-[var(--text)]">Cloud Sync Active</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                Signed in as{" "}
                <strong className="text-[var(--text)]">
                  {profile?.displayName ?? user?.email ?? "Authenticated User"}
                </strong>
                . Your question progress, pattern recognition attempts, pattern mastery, and
                curation targets are persisted in Supabase PostgreSQL with Row Level Security.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-3 py-1.5 text-xs font-medium text-[var(--status-solved-fg)]">
                <span className="h-2 w-2 rounded-full bg-current" />
                <span>All changes sync automatically to your account</span>
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-secondary)]">
                <HardDrive className="h-3.5 w-3.5" />
                <span>Browser Storage</span>
              </div>
              <h2 className="mt-1 text-xl text-[var(--text)]">Local Demo Mode</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                You are currently browsing in Local Demo Mode. Your changes are stored locally in
                browser <code>localStorage</code>. Sign in to sync progress to Supabase PostgreSQL
                across devices.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetDemoState();
                  setSavedNotice("Demo state reset to initial curated seed data.");
                }}
                className="btn-3d mt-5 border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-4 py-2 text-xs text-[var(--status-revision-fg)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Local Demo Data</span>
              </button>
            </>
          )}
        </section>

        <section className="surface-panel rounded-[10px] p-6 md:col-span-2">
          <h2 className="text-xl text-[var(--text)]">Question Curation Targets</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Recommended defaults: 12 LeetCode (range 10–15) and 7 Codeforces (range 5–10) per
            Topic-Pattern.
          </p>

          <form onSubmit={handleSaveTargets} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                LeetCode Target per Pattern
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={lcTarget}
                onChange={(e) => setLcTarget(Number(e.target.value))}
                className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Codeforces Target per Pattern
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={cfTarget}
                onChange={(e) => setCfTarget(Number(e.target.value))}
                className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="btn-3d btn-3d-primary px-4 py-2 text-xs">
                <Save className="h-3.5 w-3.5" />
                <span>Save Curation Targets</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
