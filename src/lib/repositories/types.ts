import type {
  CurationTargets,
  ExternalPlatformProfile,
  NewQuestionInput,
  Pattern,
  ProgressStatus,
  Question,
  QuestionPatternAssignment,
  RecognitionAttempt,
  Topic,
  TopicPattern,
  UserQuestionProgress,
} from "@/domain/types";

export interface DsaSnapshot {
  topics: Topic[];
  patterns: Pattern[];
  topicPatterns: TopicPattern[];
  questions: Question[];
  assignments: QuestionPatternAssignment[];
  progressByQuestionId: Record<string, UserQuestionProgress>;
  recognitionAttempts: RecognitionAttempt[];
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
      revisionDueAt?: string | null;
      incrementAttempt?: boolean;
    }
  ): DsaSnapshot;
  addQuestion(input: NewQuestionInput): { snapshot: DsaSnapshot; error?: string };
  deleteQuestion(questionId: string): DsaSnapshot;
  recordRecognitionAttempt(params: {
    questionId: string;
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
  }): { snapshot: DsaSnapshot; attempt: RecognitionAttempt };
  saveExternalProfile(profile: ExternalPlatformProfile): DsaSnapshot;
  updateCurationTargets(targets: CurationTargets): DsaSnapshot;
  resetDemoState(): DsaSnapshot;
}
