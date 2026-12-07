"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  CurationTargets,
  DataLoadState,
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
  loadState: DataLoadState;
  loadError: string | null;
  isRefreshing: boolean;
  retryLoad: () => void;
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
  confirmPatternMastery: (topicPatternId: string) => void;
  revokePatternMastery: (topicPatternId: string) => void;
  resetDemoState: () => void;
}

const DsaContext = createContext<DsaContextValue | null>(null);

const IMPORT_DISMISSED_KEY = "dsa_nexus_demo_import_dismissed_v1";

export function DsaProvider({ children }: { children: React.ReactNode }) {
  const { isConfigured, user, profile } = useAuth();

  const [repo, setRepo] = useState<DsaRepository | null>(null);
  const [snapshot, setSnapshot] = useState<DsaSnapshot>(() => createInitialSeedSnapshot());
  const [isHydrated, setIsHydrated] = useState(false);
  const [loadState, setLoadState] = useState<DataLoadState>(() =>
    isConfigured ? "loading" : "success"
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [importCandidates, setImportCandidates] = useState<DemoImportCandidate[]>([]);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedOnceRef = useRef(false);

  const retryLoad = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const storageMode: "local_demo" | "supabase_cloud" =
    isConfigured && user ? "supabase_cloud" : "local_demo";

  useEffect(() => {
    let active = true;
    const currentRequestId = ++requestIdRef.current;
    const supabase = createClient();

    if (isConfigured && supabase) {
      setLoadError(null);
      if (hasLoadedOnceRef.current) {
        setIsRefreshing(true);
      } else {
        setLoadState("loading");
      }

      const cloudRepo = new SupabaseRepository({
        supabase,
        userId: user?.id ?? null,
        isAdmin: profile?.role === "admin",
        onAsyncError: (msg) => setSyncError(msg),
      });

      cloudRepo
        .hydrate()
        .then((hydratedSnapshot) => {
          if (!active || currentRequestId !== requestIdRef.current) return;
          hasLoadedOnceRef.current = true;
          setRepo(cloudRepo);
          setSnapshot(hydratedSnapshot);
          setIsHydrated(true);
          setIsRefreshing(false);
          setLoadError(null);
          setLoadState(
            hydratedSnapshot.topics.length === 0 && hydratedSnapshot.questions.length === 0
              ? "empty"
              : "success"
          );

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
        })
        .catch((err: unknown) => {
          if (!active || currentRequestId !== requestIdRef.current) return;
          const message =
            err instanceof Error ? err.message : "Failed to load curriculum data from Supabase.";
          setIsRefreshing(false);
          setLoadError(message);
          setSyncError(message);
          setLoadState("error");
        });

      return () => {
        active = false;
      };
    }

    // Fallback: LocalDemoRepository when Supabase is not configured
    const demoRepo = new LocalDemoRepository({ persistToStorage: true });
    const demoSnapshot = demoRepo.getSnapshot();
    hasLoadedOnceRef.current = true;
    setRepo(demoRepo);
    setSnapshot(demoSnapshot);
    setIsHydrated(true);
    setIsRefreshing(false);
    setLoadError(null);
    setLoadState(
      demoSnapshot.topics.length === 0 && demoSnapshot.questions.length === 0 ? "empty" : "success"
    );

    return () => {
      active = false;
    };
  }, [isConfigured, user, profile?.role, reloadNonce]);

  const value = useMemo<DsaContextValue>(
    () => ({
      snapshot,
      isHydrated,
      loadState,
      loadError,
      isRefreshing,
      retryLoad,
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
      confirmPatternMastery: (topicPatternId) => {
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.confirmPatternMastery(topicPatternId));
      },
      revokePatternMastery: (topicPatternId) => {
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.revokePatternMastery(topicPatternId));
      },
      resetDemoState: () => {
        if (!repo) return;
        setSnapshot(repo.resetDemoState());
      },
    }),
    [repo, snapshot, isHydrated, loadState, loadError, isRefreshing, retryLoad, storageMode, syncError]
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
