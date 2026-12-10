export type TopicCategory = "data_structure" | "algorithm";

export type Platform = "leetcode" | "codeforces" | "codechef" | "geeksforgeeks";

export type Difficulty = "beginner" | "easy" | "medium" | "hard";

export type SubmissionFormat = "function_based" | "full_program_io";

export type ProgressStatus = "not_started" | "attempted" | "solved" | "needs_revision";

export type VerificationStatus = "verified" | "community_reported" | "unverified";

export type MasteryConfirmationStatus = "pending" | "confirmed";

export interface UserPatternMastery {
  topicPatternId: string;
  confirmationStatus: MasteryConfirmationStatus;
  masteredAt: string | null;
  updatedAt: string;
}

export type DataLoadState = "idle" | "loading" | "success" | "empty" | "error";

export interface CurriculumGroup {
  id: string;
  slug: string;
  name: string;
  description: string;
  displayOrder: number;
  isCoreTopic: boolean;
  primaryTopicSlug: string | null;
  topicSlugs: string[];
}

export interface Topic {
  id: string;
  slug: string;
  name: string;
  category: TopicCategory;
  summary: string;
  displayOrder: number;
}

export interface Pattern {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
}

export interface TopicPattern {
  id: string;
  topicId: string;
  patternId: string;
  slug: string;
  introduction: string;
  detailedExplanation: string;
  howItWorks: string;
  whenToUse: string;
  recognitionClues: string[];
  problemKeywords: string[];
  visualDryRun: string;
  stepByStepAlgorithm: string[];
  cppTemplate: string;
  timeComplexity: string;
  spaceComplexity: string;
  commonMistakes: string[];
  relatedPatternIds: string[];
  targetLeetcodeCount: number;
  targetCodeforcesCount: number;
  displayOrder: number;
}

export type RelatedRelationshipType =
  | "exact_equivalent"
  | "similar_concept"
  | "related_variation";

export interface Company {
  id: string;
  slug: string;
  name: string;
  aliases?: string[];
}

export interface QuestionCompany {
  companyId: string;
  companyName: string;
  evidenceSourceUrl: string;
  evidenceType: string;
  verificationStatus: VerificationStatus;
  sourcePlatform?: string;
  dateChecked: string;
}

export interface RelatedQuestionLink {
  relatedQuestionId: string;
  title: string;
  platform: Platform;
  platformProblemId: string;
  canonicalUrl: string;
  difficulty: Difficulty;
  relationshipType: RelatedRelationshipType;
  notes: string;
}

export interface QuestionPatternAssignment {
  questionId: string;
  topicPatternId: string;
  isPrimary: boolean;
  progressionOrder: number;
}

export interface Question {
  id: string;
  questionNumber?: number;
  title: string;
  platform: Platform;
  platformProblemId: string;
  canonicalUrl: string;
  difficulty: Difficulty;
  codeforcesRating?: number | null;
  learningObjective: string;
  estimatedMinutes?: number | null;
  submissionFormat: SubmissionFormat;
  tags?: string[];
  isPremium?: boolean;
  verificationStatus?: VerificationStatus;
  companies: QuestionCompany[];
  relatedQuestions?: RelatedQuestionLink[];
  isPublished: boolean;
  isCustom?: boolean;
}

export interface UserQuestionProgress {
  userId: string;
  questionId: string;
  status: ProgressStatus;
  attempts: number;
  personalNotes: string;
  mistakes: string;
  personalApproach?: string;
  personalSolution?: string;
  solutionLanguage?: string;
  keyTakeaways?: string;
  solvedAt?: string | null;
  revisionDueAt?: string | null;
  updatedAt: string;
}

export interface RecognitionAttempt {
  id: string;
  userId: string;
  questionId: string;
  challengeId?: string | null;
  expectedTopicPatternId: string;
  guessedTopicId: string;
  guessedPatternId: string;
  isCorrect: boolean;
  attemptNumber?: number;
  sessionId?: string | null;
  clientRequestId?: string | null;
  attemptedAt: string;
}

export type RecognitionStatusFilter =
  | "all"
  | "unattempted"
  | "attempted"
  | "correct"
  | "incorrect"
  | "solved";

export interface UserRecognitionProgress {
  userId: string;
  challengeId: string;
  questionId?: string | null;
  topicId: string;
  topicPatternId: string;
  attemptCount: number;
  correctCount: number;
  latestGuessedPatternId?: string | null;
  latestIsCorrect: boolean | null;
  lastAttemptedAt?: string | null;
  isSolved: boolean;
  solvedAt?: string | null;
  updatedAt: string;
}

export interface RecognitionSessionState {
  id: string;
  userId: string;
  scopeKey: string;
  selectedTopicSlug: string;
  selectedPatternId: string;
  statusFilter: RecognitionStatusFilter;
  difficultyFilter: "all" | "easy" | "medium" | "hard";
  shuffleMode: boolean;
  shuffleSeed: number;
  includeAttempted: boolean;
  questionSequence: string[];
  currentChallengeId: string | null;
  currentPosition: number;
  isCompleted: boolean;
  updatedAt: string;
}

export interface ExternalPlatformProfile {
  platform: Platform;
  handle: string;
  profileUrl: string;
  isVerified: boolean;
  lastSyncedAt?: string | null;
  lastSyncMessage?: string | null;
}

export interface CurationTargets {
  leetcodePerPattern: number;
  codeforcesPerPattern: number;
}

export interface ProgressStats {
  total: number;
  solved: number;
  attempted: number;
  needsRevision: number;
  notStarted: number;
  completionPercent: number;
}

export interface RecognitionStats {
  totalAttempts: number;
  correctAttempts: number;
  accuracyPercent: number;
  uniqueAttempted?: number;
  solvedCount?: number;
  latestCorrectCount?: number;
  latestIncorrectCount?: number;
  weakPatterns: Array<{
    topicPatternId: string;
    patternName: string;
    topicName: string;
    attempts: number;
    mistakes: number;
  }>;
}

export interface NewQuestionInput {
  title: string;
  platform: Platform;
  platformProblemId: string;
  canonicalUrl: string;
  difficulty: Difficulty;
  codeforcesRating?: number | null;
  primaryTopicPatternId: string;
  secondaryTopicPatternIds: string[];
  learningObjective: string;
  estimatedMinutes?: number | null;
  submissionFormat: SubmissionFormat;
  companyAttribution?: {
    companyName: string;
    evidenceSourceUrl: string;
    evidenceType: string;
    verificationStatus: VerificationStatus;
  } | null;
  isCustom?: boolean;
}

export interface PatternRecognitionOption {
  patternId: string;
  patternSlug: string;
  patternName: string;
}

export interface PatternRecognitionQuestion {
  id: string;
  topicId: string;
  topicSlug: string;
  topicName: string;
  topicPatternId: string;
  topicPatternSlug: string;
  correctPatternId: string;
  correctPatternName: string;
  questionId?: string | null;
  title: string;
  platform: Platform;
  canonicalUrl: string;
  difficulty: "easy" | "medium" | "hard";
  codeforcesRating?: number | null;
  promptScenario: string;
  keySignals: string[];
  options: PatternRecognitionOption[];
  completeApproach: string;
  whyCorrect?: string | null;
  distractorNotes?: Record<string, string>;
  relatedConcepts?: string[];
  questionStyle?: string | null;
  timeComplexity: string;
  spaceComplexity: string;
  commonTrap: string;
  displayOrder: number;
}
