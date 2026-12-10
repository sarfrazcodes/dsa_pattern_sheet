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
  RecognitionSessionState,
} from "@/domain/types";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import {
  createInitialSeedSnapshot,
  LocalDemoRepository,
} from "@/lib/repositories/localDemoRepository";
import { SupabaseRepository } from "@/lib/repositories/supabaseRepository";
import type { DsaRepository, DsaSnapshot } from "@/lib/repositories/types";
import { SignInRequiredModal } from "@/components/auth/SignInRequiredModal";

interface DsaContextValue {
  snapshot: DsaSnapshot;
  isHydrated: boolean;
  loadState: DataLoadState;
  loadError: string | null;
  isRefreshing: boolean;
  retryLoad: () => void;
  storageMode: "local_demo" | "supabase_cloud";
  isGuest: boolean;
  openAuthPrompt: (actionLabel?: string) => void;
  syncError: string | null;
  syncStatus: "idle" | "saving" | "saved" | "error";
  lastSavedAt: string | null;
  clearSyncError: () => void;
  updateQuestionProgress: (
    questionId: string,
    patch: {
      status?: ProgressStatus;
      personalNotes?: string;
      mistakes?: string;
      personalApproach?: string;
      personalSolution?: string;
      solutionLanguage?: string;
      keyTakeaways?: string;
      revisionDueAt?: string | null;
      incrementAttempt?: boolean;
    }
  ) => void;
  addQuestion: (input: NewQuestionInput) => { error?: string };
  deleteQuestion: (questionId: string) => void;
  recordRecognitionAttempt: (params: {
    questionId: string;
    challengeId?: string | null;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride?: boolean;
    sessionId?: string | null;
    clientRequestId?: string | null;
  }) => RecognitionAttempt | null;
  recordRecognitionAttemptAsync: (params: {
    questionId: string;
    challengeId?: string | null;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride?: boolean;
    sessionId?: string | null;
    clientRequestId?: string | null;
  }) => Promise<{ ok: boolean; attempt?: RecognitionAttempt; error?: string }>;
  toggleRecognitionSolved: (
    challengeId: string,
    isSolved: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  saveRecognitionSession: (
    session: Omit<RecognitionSessionState, "userId" | "updatedAt">
  ) => Promise<{ ok: boolean; error?: string }>;
  saveExternalProfile: (profile: ExternalPlatformProfile) => void;
  updateCurationTargets: (targets: CurationTargets) => void;
  confirmPatternMastery: (topicPatternId: string) => void;
  revokePatternMastery: (topicPatternId: string) => void;
  resetDemoState: () => void;
}

const DsaContext = createContext<DsaContextValue | null>(null);

export function DsaProvider({ children }: { children: React.ReactNode }) {
  const { isConfigured, user, profile } = useAuth();

  const [repo, setRepo] = useState<DsaRepository | null>(null);
  const [snapshot, setSnapshot] = useState<DsaSnapshot>(() => {
    const seed = createInitialSeedSnapshot();
    return isConfigured
      ? {
          ...seed,
          progressByQuestionId: {},
          recognitionAttempts: [],
          recognitionProgressByChallengeId: {},
          recognitionSessionsByScope: {},
        }
      : seed;
  });
  const [isHydrated, setIsHydrated] = useState(false);
  const [loadState, setLoadState] = useState<DataLoadState>(() =>
    isConfigured ? "loading" : "success"
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const clearSyncError = useCallback(() => {
    setSyncError(null);
    setSyncStatus((prev) => (prev === "error" ? "idle" : prev));
  }, []);
  const [authPrompt, setAuthPrompt] = useState<{ open: boolean; actionLabel: string }>({
    open: false,
    actionLabel: "save your progress",
  });
  const requestIdRef = useRef(0);
  const hasLoadedOnceRef = useRef(false);

  const retryLoad = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const isGuest = isConfigured && !user;
  const storageMode: "local_demo" | "supabase_cloud" =
    isConfigured && user ? "supabase_cloud" : "local_demo";

  const openAuthPrompt = useCallback((actionLabel = "save your progress") => {
    setAuthPrompt({ open: true, actionLabel });
  }, []);

  const closeAuthPrompt = useCallback(() => {
    setAuthPrompt((prev) => ({ ...prev, open: false }));
  }, []);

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
        onAsyncError: (msg) => {
          setSyncError(msg);
          setSyncStatus("error");
        },
        onSyncStart: () => {
          setSyncError(null);
          setSyncStatus("saving");
        },
        onSyncSuccess: () => {
          setSyncError(null);
          setSyncStatus("saved");
          setLastSavedAt(new Date().toISOString());
        },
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
      isGuest,
      openAuthPrompt,
      syncError,
      syncStatus,
      lastSavedAt,
      clearSyncError,
      updateQuestionProgress: (questionId, patch) => {
        if (isGuest) {
          openAuthPrompt("mark problems as solved or save notes");
          return;
        }
        if (!repo) return;
        setSyncError(null);
        if (storageMode === "local_demo") {
          setSyncStatus("saved");
          setLastSavedAt(new Date().toISOString());
        }
        setSnapshot(repo.updateQuestionProgress(questionId, patch));
      },
      addQuestion: (input) => {
        if (isGuest) {
          openAuthPrompt("add custom questions");
          return { error: "Sign in required to add custom questions." };
        }
        if (!repo) return { error: "Repository not ready yet." };
        setSyncError(null);
        const result = repo.addQuestion(input);
        setSnapshot(result.snapshot);
        return { error: result.error };
      },
      deleteQuestion: (questionId) => {
        if (isGuest) {
          openAuthPrompt("delete questions");
          return;
        }
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.deleteQuestion(questionId));
      },
      recordRecognitionAttempt: (params) => {
        if (isGuest) {
          openAuthPrompt("record pattern recognition attempts");
          return null;
        }
        if (!repo) {
          throw new Error("Repository not ready yet.");
        }
        setSyncError(null);
        const result = repo.recordRecognitionAttempt(params);
        setSnapshot(result.snapshot);
        return result.attempt;
      },
      recordRecognitionAttemptAsync: async (params) => {
        if (isGuest) {
          openAuthPrompt("record pattern recognition attempts");
          return { ok: false, error: "Sign in required to save attempts." };
        }
        if (!repo) {
          return { ok: false, error: "Workspace is still loading. Please retry." };
        }
        setSyncError(null);
        setSyncStatus("saving");
        if (repo.recordRecognitionAttemptAsync) {
          const result = await repo.recordRecognitionAttemptAsync(params);
          setSnapshot(result.snapshot);
          if (result.ok) {
            setSyncStatus("saved");
            setLastSavedAt(new Date().toISOString());
          } else {
            setSyncStatus("error");
          }
          return { ok: result.ok, attempt: result.attempt, error: result.error };
        }
        const syncRes = repo.recordRecognitionAttempt(params);
        setSnapshot(syncRes.snapshot);
        setSyncStatus("saved");
        setLastSavedAt(new Date().toISOString());
        return { ok: true, attempt: syncRes.attempt };
      },
      toggleRecognitionSolved: async (challengeId, isSolved) => {
        if (isGuest) {
          openAuthPrompt("mark recognition questions solved");
          return { ok: false, error: "Sign in required." };
        }
        if (!repo || !repo.toggleRecognitionSolved) {
          return { ok: false, error: "Repository not ready yet." };
        }
        setSyncError(null);
        const result = await repo.toggleRecognitionSolved(challengeId, isSolved);
        setSnapshot(result.snapshot);
        return { ok: result.ok, error: result.error };
      },
      saveRecognitionSession: async (session) => {
        if (isGuest || !repo || !repo.saveRecognitionSession) {
          return { ok: false };
        }
        const result = await repo.saveRecognitionSession(session);
        setSnapshot(result.snapshot);
        return { ok: result.ok, error: result.error };
      },
      saveExternalProfile: (extProfile) => {
        if (isGuest) {
          openAuthPrompt("connect external coding profiles");
          return;
        }
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.saveExternalProfile(extProfile));
      },
      updateCurationTargets: (targets) => {
        if (isGuest) {
          openAuthPrompt("update curation targets");
          return;
        }
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.updateCurationTargets(targets));
      },
      confirmPatternMastery: (topicPatternId) => {
        if (isGuest) {
          openAuthPrompt("confirm pattern mastery");
          return;
        }
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.confirmPatternMastery(topicPatternId));
      },
      revokePatternMastery: (topicPatternId) => {
        if (isGuest) {
          openAuthPrompt("update pattern mastery");
          return;
        }
        if (!repo) return;
        setSyncError(null);
        setSnapshot(repo.revokePatternMastery(topicPatternId));
      },
      resetDemoState: () => {
        if (isGuest) {
          openAuthPrompt("manage workspace data");
          return;
        }
        if (!repo) return;
        setSnapshot(repo.resetDemoState());
      },
    }),
    [
      repo,
      snapshot,
      isHydrated,
      loadState,
      loadError,
      isRefreshing,
      retryLoad,
      storageMode,
      isGuest,
      openAuthPrompt,
      syncError,
      syncStatus,
      lastSavedAt,
      clearSyncError,
    ]
  );

  return (
    <DsaContext.Provider value={value}>
      {children}
      <SignInRequiredModal
        open={authPrompt.open}
        actionLabel={authPrompt.actionLabel}
        onClose={closeAuthPrompt}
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
