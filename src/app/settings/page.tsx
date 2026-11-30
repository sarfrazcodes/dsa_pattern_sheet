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
    <div className="space-y-8 pb-12">
      <header className="border-b border-[#E3E1D8] pb-6">
        <p className="font-mono text-xs text-[#456454]">Configuration</p>
        <h1 className="mt-1 text-4xl text-[#202922]">Settings</h1>
        <p className="mt-1.5 text-base text-[#68716A]">
          Configure pattern curation targets and manage local demo data.
        </p>
      </header>

      {savedNotice ? (
        <div className="rounded-[8px] border border-[#C7D3C4] bg-[#EDF1EC] px-4 py-2.5 text-sm text-[#263F34]">
          {savedNotice}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-6">
          <h2 className="text-xl text-[#202922]">Question Curation Targets</h2>
          <p className="mt-1 text-sm text-[#68716A]">
            Recommended defaults: 12 LeetCode (range 10–15) and 7 Codeforces (range 5–10) per
            Topic-Pattern.
          </p>

          <form onSubmit={handleSaveTargets} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#202922]">
                LeetCode Target per Pattern
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={lcTarget}
                onChange={(e) => setLcTarget(Number(e.target.value))}
                className="w-full rounded-[6px] border border-[#E3E1D8] bg-[#F4F3EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#202922]">
                Codeforces Target per Pattern
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={cfTarget}
                onChange={(e) => setCfTarget(Number(e.target.value))}
                className="w-full rounded-[6px] border border-[#E3E1D8] bg-[#F4F3EE] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#263F34] px-4 py-2 text-xs font-medium text-[#F4F3EE] hover:bg-[#456454]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Curation Targets</span>
            </button>
          </form>
        </section>

        <section className="rounded-[10px] border border-[#E3E1D8] bg-white p-6">
          <h2 className="text-xl text-[#202922]">Local Demo State</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#68716A]">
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
            className="mt-5 inline-flex items-center gap-1.5 rounded-[8px] border border-[#DFBDB9] bg-[#F6E8E6] px-4 py-2 text-xs font-medium text-[#843730] hover:bg-[#eedbd8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Local Demo Data</span>
          </button>
        </section>
      </div>
    </div>
  );
}
