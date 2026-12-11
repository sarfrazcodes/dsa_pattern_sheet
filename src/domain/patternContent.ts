export interface PatternVariation {
  id: string;
  name: string;
  whenToUse: string;
  invariant: string;
  timeComplexity: string;
  spaceComplexity: string;
  cppTemplate: string;
  diagramNote: string;
}

export interface DryRunStep {
  step: number;
  state: string;
  decision: string;
}

export interface WorkedDryRun {
  title: string;
  input: string;
  steps: DryRunStep[];
  output: string;
}

export interface WhenNotToUseItem {
  condition: string;
  alternativeName: string;
  alternativeHref: string;
  reason: string;
}

export interface CommonMistakeDetail {
  title: string;
  explanation: string;
  wrongCpp?: string;
  fixedCpp?: string;
}

export interface EdgeCaseItem {
  label: string;
  handling: string;
}

export interface PatternContent {
  slug: string;
  title: string;
  oneSentenceDefinition: string;
  reachForItClues: [string, string, string];
  keywords: string[];
  intuitionParagraphs: string[];
  everydayAnalogy: string;
  variations: PatternVariation[];
  dryRuns: WorkedDryRun[];
  whenNotToUse: WhenNotToUseItem[];
  commonMistakes: CommonMistakeDetail[];
  complexityCheatSheet: Array<{
    variant: string;
    time: string;
    space: string;
    note: string;
  }>;
  edgeCases: EdgeCaseItem[];
  nextInPath?: {
    label: string;
    href: string;
  };
  isComplete: boolean;
}
