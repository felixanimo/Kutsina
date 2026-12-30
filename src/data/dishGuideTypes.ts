export interface FlavorMeter {
  label: string;
  level: 1 | 2 | 3 | 4 | 5;
  note: string;
}

export interface StovetopStep {
  title: string;
  instruction: string;
  timerLabel?: string;
  timerSeconds?: number;
  cue: string;
}

export interface DishGuide {
  hook: string;
  storyHeadline: string;
  storyBody: string;
  flavors: FlavorMeter[];
  ahaTitle: string;
  commonMistake: string;
  chefFix: string;
  scrapTip: string;
  saveDinnerTip: string;
  weeknightSwap: string;
  stovetopSteps: StovetopStep[];
}
