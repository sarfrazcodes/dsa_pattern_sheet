"use client";

import React, { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { useDsa } from "@/context/DsaContext";

export default function SettingsPage() {
  const { snapshot, updateCurationTargets, resetDemoState } = useDsa();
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
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <header className="border-b border-[#DEDCD4] pb-5">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#54718B]">
          Configuration
        </p>
        <h1 className="mt-1 text-3xl font-semibold text-[#141B27]">Settings</h1>
        <p className="mt-1 text-sm text-[#5E6875]">
          Configure pattern curation targets and manage Milestone 1.5 local demo data.
        </p>
      </header>

      {savedNotice ? (
        <div className="rounded-[6px] border border-[#C8D4C4] bg-[#EEF2EC] px-4 py-2.5 text-sm text-[#3B5238]">
          {savedNotice}
        </div>
      ) : null}

      <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
        <h2 className="text-lg font-semibold text-[#141B27]">Question Curation Targets</h2>
        <p className="mt-1 text-xs text-[#5E6875]">
          Recommended defaults: 12 LeetCode (range 10–15) and 7 Codeforces (range 5–10) per
          Topic-Pattern.
        </p>

        <form onSubmit={handleSaveTargets} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#141B27]">
              LeetCode Target per Pattern
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={lcTarget}
              onChange={(e) => setLcTarget(Number(e.target.value))}
              className="w-full rounded-[5px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#141B27]">
              Codeforces Target per Pattern
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={cfTarget}
              onChange={(e) => setCfTarget(Number(e.target.value))}
              className="w-full rounded-[5px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#141B27] px-4 py-2 text-xs font-medium text-[#F2EFE7] hover:bg-[#222D3B]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Curation Targets</span>
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-[8px] border border-[#DEDCD4] bg-white p-6">
        <h2 className="text-lg font-semibold text-[#141B27]">Local Demo State</h2>
        <p className="mt-1 text-xs leading-relaxed text-[#5E6875]">
          Authentication, Supabase PostgreSQL persistence, and Row Level Security are scheduled for
          Milestone 2. Currently your changes are stored locally in browser{" "}
          <code>localStorage</code>.
        </p>
        <button
          type="button"
          onClick={() => {
            resetDemoState();
            setSavedNotice("Demo state reset to initial curated seed data.");
          }}
          className="mt-4 inline-flex items-center gap-1.5 rounded-[6px] border border-[#DFBDB8] bg-[#F6E9E7] px-4 py-2 text-xs font-medium text-[#873A32] hover:bg-[#eedbd8]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Local Demo Data</span>
        </button>
      </section>
    </div>
  );
}
