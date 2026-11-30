"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type {
  CurationTargets,
  ExternalPlatformProfile,
  NewQuestionInput,
  ProgressStatus,
  RecognitionAttempt,
} from "@/domain/types";
import {
  createInitialSeedSnapshot,
  LocalDemoRepository,
} from "@/lib/repositories/localDemoRepository";
import type { DsaSnapshot } from "@/lib/repositories/types";

interface DsaContextValue {
  snapshot: DsaSnapshot;
  isHydrated: boolean;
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

export function DsaProvider({ children }: { children: React.ReactNode }) {
  const [repo, setRepo] = useState<LocalDemoRepository | null>(null);
  const [snapshot, setSnapshot] = useState<DsaSnapshot>(() => createInitialSeedSnapshot());
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const instance = new LocalDemoRepository({ persistToStorage: true });
    setRepo(instance);
    setSnapshot(instance.getSnapshot());
    setIsHydrated(true);
  }, []);

  const value = useMemo<DsaContextValue>(
    () => ({
      snapshot,
      isHydrated,
      updateQuestionProgress: (questionId, patch) => {
        if (!repo) return;
        setSnapshot(repo.updateQuestionProgress(questionId, patch));
      },
      addQuestion: (input) => {
        if (!repo) return { error: "Repository not ready yet." };
        const result = repo.addQuestion(input);
        setSnapshot(result.snapshot);
        return { error: result.error };
      },
      deleteQuestion: (questionId) => {
        if (!repo) return;
        setSnapshot(repo.deleteQuestion(questionId));
      },
      recordRecognitionAttempt: (params) => {
        if (!repo) {
          throw new Error("Repository not ready yet.");
        }
        const result = repo.recordRecognitionAttempt(params);
        setSnapshot(result.snapshot);
        return result.attempt;
      },
      saveExternalProfile: (profile) => {
        if (!repo) return;
        setSnapshot(repo.saveExternalProfile(profile));
      },
      updateCurationTargets: (targets) => {
        if (!repo) return;
        setSnapshot(repo.updateCurationTargets(targets));
      },
      resetDemoState: () => {
        if (!repo) return;
        setSnapshot(repo.resetDemoState());
      },
    }),
    [repo, snapshot, isHydrated]
  );

  return <DsaContext.Provider value={value}>{children}</DsaContext.Provider>;
}

export function useDsa(): DsaContextValue {
  const ctx = useContext(DsaContext);
  if (!ctx) {
    throw new Error("useDsa must be used inside DsaProvider");
  }
  return ctx;
}
