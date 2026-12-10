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
  Topic,
  TopicPattern,
  UserPatternMastery,
  UserQuestionProgress,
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
    expectedTopicPatternId: string;
    guessedTopicId: string;
    guessedPatternId: string;
  }): { snapshot: DsaSnapshot; attempt: RecognitionAttempt };
  saveExternalProfile(profile: ExternalPlatformProfile): DsaSnapshot;
  updateCurationTargets(targets: CurationTargets): DsaSnapshot;
  confirmPatternMastery(topicPatternId: string): DsaSnapshot;
  revokePatternMastery(topicPatternId: string): DsaSnapshot;
  resetDemoState(): DsaSnapshot;
}
