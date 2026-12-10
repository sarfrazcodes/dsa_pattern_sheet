import type {
  Company,
  CurationTargets,
  ExternalPlatformProfile,
  NewQuestionInput,
  Pattern,
  PatternRecognitionQuestion,
  ProgressStatus,
  Question,
  QuestionPatternAssignment,
  RecognitionAttempt,
  RecognitionSessionState,
  Topic,
  TopicPattern,
  UserPatternMastery,
  UserQuestionProgress,
  UserRecognitionProgress,
} from "@/domain/types";

export interface DsaSnapshot {
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  questions: Question[];
  assignments: QuestionPatternAssignment[];
  companies?: Company[];
  patternRecognitionQuestions: PatternRecognitionQuestion[];
  progressByQuestionId: Record<string, UserQuestionProgress>;
  patternMasteryByTopicPatternId: Record<string, UserPatternMastery>;
  recognitionAttempts: RecognitionAttempt[];
  recognitionProgressByChallengeId?: Record<string, UserRecognitionProgress>;
  recognitionSessionsByScope?: Record<string, RecognitionSessionState>;
  externalProfiles: ExternalPlatformProfile[];
  curationTargets: CurationTargets;
}

export interface DsaRepository {
  getSnapshot(): DsaSnapshot;
  updateQuestionProgress(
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
  ): DsaSnapshot;
  addQuestion(input: NewQuestionInput): { snapshot: DsaSnapshot; error?: string };
  deleteQuestion(questionId: string): DsaSnapshot;
  recordRecognitionAttempt(params: {
    questionId: string;
    challengeId?: string | null;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride?: boolean;
    sessionId?: string | null;
    clientRequestId?: string | null;
  }): { snapshot: DsaSnapshot; attempt: RecognitionAttempt };
  recordRecognitionAttemptAsync?(params: {
    questionId: string;
    challengeId?: string | null;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
    isCorrectOverride?: boolean;
    sessionId?: string | null;
    clientRequestId?: string | null;
  }): Promise<{ snapshot: DsaSnapshot; attempt: RecognitionAttempt; ok: boolean; error?: string }>;
  toggleRecognitionSolved?(
    challengeId: string,
    isSolved: boolean
  ): Promise<{ snapshot: DsaSnapshot; ok: boolean; error?: string }>;
  saveRecognitionSession?(
    session: Omit<RecognitionSessionState, "userId" | "updatedAt">
  ): Promise<{ snapshot: DsaSnapshot; ok: boolean; error?: string }>;
  saveExternalProfile(profile: ExternalPlatformProfile): DsaSnapshot;
  updateCurationTargets(targets: CurationTargets): DsaSnapshot;
  confirmPatternMastery(topicPatternId: string): DsaSnapshot;
  revokePatternMastery(topicPatternId: string): DsaSnapshot;
  resetDemoState(): DsaSnapshot;
}
