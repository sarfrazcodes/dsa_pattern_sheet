"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type {
  CurationTargets,
  ExternalPlatformProfile,
  NewQuestionInput,
  ProgressStatus,
  RecognitionAttempt,
} from "@/domain/types";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import {
  createInitialSeedSnapshot,
  LocalDemoRepository,
} from "@/lib/repositories/localDemoRepository";
import {
  type DemoImportCandidate,
  prepareDemoImportCandidates,
  SupabaseRepository,
} from "@/lib/repositories/supabaseRepository";
import type { DsaRepository, DsaSnapshot } from "@/lib/repositories/types";
import { ImportDemoProgressModal } from "@/components/auth/ImportDemoProgressModal";

interface DsaContextValue {
  snapshot: DsaSnapshot;
  isHydrated: boolean;
  storageMode: "local_demo" | "supabase_cloud";
  syncError: string | null;
  updateQuestionProgress: (
    questionId: string,
    patch: {
      status?: ProgressStatus;
      personalNotes?: string;
      mistakes?: string;
      revisionDueAt?: string | null;
      incrementAttempt?: boolean;
    }
  ) => void;
  addQuestion: (input: NewQuestionInput) => { error?: string };
  deleteQuestion: (questionId: string) => void;
  recordRecognitionAttempt: (params: {
    questionId: string;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
  }) => RecognitionAttempt;
  saveExternalProfile: (profile: ExternalPlatformProfile) => void;
  updateCurationTargets: (targets: CurationTargets) => void;
  resetDemoState: () => void;
}

const DsaContext = createContext<DsaContextValue | null>(null);

const IMPORT_DISMISSED_KEY = "dsa_nexus_demo_import_dismissed_v1";

export function DsaProvider({ children }: { children: React.ReactNode }) {
  const { isConfigured, user, profile } = useAuth();

  const [repo, setRepo] = useState<DsaRepository | null>(null);
  const [snapshot, setSnapshot] = useState<DsaSnapshot>(() => createInitialSeedSnapshot());
  const [isHydrated, setIsHydrated] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [importCandidates, setImportCandidates] = useState<DemoImportCandidate[]>([]);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const storageMode: "local_demo" | "supabase_cloud" =
    isConfigured && user ? "supabase_cloud" : "local_demo";

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    if (isConfigured && supabase) {
      const cloudRepo = new SupabaseRepository({
        supabase,
        userId: user?.id ?? null,
        isAdmin: profile?.role === "admin",
        onAsyncError: (msg) => setSyncError(msg),
      });

      cloudRepo.hydrate().then((hydratedSnapshot) => {
        if (!active) return;
        setRepo(cloudRepo);
        setSnapshot(hydratedSnapshot);
        setIsHydrated(true);

        // Check for unimported local demo progress when signed in
        if (user && typeof window !== "undefined") {
          const alreadyDismissed = window.localStorage.getItem(IMPORT_DISMISSED_KEY) === user.id;
          if (!alreadyDismissed) {
            const localDemo = new LocalDemoRepository({ persistToStorage: true }).getSnapshot();
            const candidates = prepareDemoImportCandidates({
              demoSnapshot: localDemo,
              cloudQuestions: hydratedSnapshot.questions,
              existingCloudProgress: hydratedSnapshot.progressByQuestionId,
            });
            if (candidates.length > 0) {
              setImportCandidates(candidates);
              setImportModalOpen(true);
            }
          }
        }
      });

      return () => {
        active = false;
      };
    }

    // Fallback: LocalDemoRepository when Supabase is not configured
    const demoRepo = new LocalDemoRepository({ persistToStorage: true });
    setRepo(demoRepo);
    setSnapshot(demoRepo.getSnapshot());
    setIsHydrated(true);

    return () => {
      active = false;
    };
  }, [isConfigured, user, profile?.role]);

  const value = useMemo<DsaContextValue>(
    () => ({
      snapshot,
      isHydrated,
      storageMode,
      syncError,
      updateQuestionProgress: (questionId, patch) => {
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.updateQuestionProgress(questionId, patch));
      },
      addQuestion: (input) => {
        if (!repo) return { error: "Repository not ready yet." };
        setSyncError(null);
        const result = repo.addQuestion(input);
        setSnapshot(result.snapshot);
        return { error: result.error };
      },
      deleteQuestion: (questionId) => {
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.deleteQuestion(questionId));
      },
      recordRecognitionAttempt: (params) => {
        if (!repo) {
          throw new Error("Repository not ready yet.");
        }
        setSyncError(null);
        const result = repo.recordRecognitionAttempt(params);
        setSnapshot(result.snapshot);
        return result.attempt;
      },
      saveExternalProfile: (extProfile) => {
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.saveExternalProfile(extProfile));
      },
      updateCurationTargets: (targets) => {
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.updateCurationTargets(targets));
      },
      resetDemoState: () => {
        if (!repo) return;
        setSnapshot(repo.resetDemoState());
      },
    }),
    [repo, snapshot, isHydrated, storageMode, syncError]
  );

  return (
    <DsaContext.Provider value={value}>
      {children}
      <ImportDemoProgressModal
        open={importModalOpen}
        candidates={importCandidates}
        onConfirm={async () => {
          if (repo instanceof SupabaseRepository) {
            const updated = await repo.importDemoCandidates(importCandidates);
            setSnapshot(updated);
          }
          if (user && typeof window !== "undefined") {
            window.localStorage.setItem(IMPORT_DISMISSED_KEY, user.id);
          }
          setImportModalOpen(false);
        }}
        onDismiss={() => {
          if (user && typeof window !== "undefined") {
            window.localStorage.setItem(IMPORT_DISMISSED_KEY, user.id);
          }
          setImportModalOpen(false);
        }}
      />
    </DsaContext.Provider>
  );
}

export function useDsa(): DsaContextValue {
  const ctx = useContext(DsaContext);
  if (!ctx) {
    throw new Error("useDsa must be used inside DsaProvider");
  }
  return ctx;
}
