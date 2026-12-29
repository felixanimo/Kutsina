export type CuisineId =
  | 'filipino'
  | 'japanese'
  | 'french'
  | 'mexican'
  | 'thai'
  | 'italian'
  | 'chinese';

export type ProduceCategory = 'vegetables' | 'fruits' | 'aromatics' | 'herbs';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Precision';

export type PrepStage = 'aromatics' | 'hearty' | 'delicate';

export type AppMode = 'home' | 'cook' | 'ingredient' | 'library' | 'prep';

export type LearnerMode = 'home' | 'student' | 'comfort';

export interface KitchenTimer {
  id: string;
  label: string;
  dishId?: string;
  dishName?: string;
  totalSeconds: number;
  remainingSeconds: number;
  running: boolean;
  done: boolean;
}

export type CutPatternKey =
  | 'julienne'
  | 'brunoise'
  | 'rangiri'
  | 'bias'
  | 'pole-to-pole'
  | 'chiffonade'
  | 'sengiri'
  | 'cheek-cube'
  | 'mince-crush'
  | 'paysanne-rounds'
  | 'wedges'
  | 'cross-section-sando'
  | 'dice-concasse'
  | 'papaya-shred'
  | 'hangetsu'
  | 'ichogiri'
  | 'tanzaku'
  | 'pai-smash'
  | 'supreme'
  | 'lozenge'
  | 'hasselback'
  | 'pont-neuf'
  | 'katsuramuki'
  | 'tourne';

export type IngredientShapeKey =
  | 'onion'
  | 'carrot'
  | 'daikon'
  | 'tomato'
  | 'garlic'
  | 'long-bean'
  | 'cabbage'
  | 'potato'
  | 'strawberry'
  | 'mango'
  | 'zucchini'
  | 'jalapeno'
  | 'cilantro'
  | 'shallot'
  | 'chive'
  | 'papaya'
  | 'celery'
  | 'basil'
  | 'scallion'
  | 'lemon'
  | 'eggplant'
  | 'bell-pepper'
  | 'avocado'
  | 'kiwi'
  | 'cucumber'
  | 'orange'
  | 'ginger';

export interface CutStep {
  label: string;
  instruction: string;
  clawCue: string;
}

export interface CuisineMeta {
  id: CuisineId;
  name: string;
  knifePhilosophy: string;
  signatureBlade: string;
}

export interface DishIngredient {
  id: string;
  produceId: string;
  name: string;
  quantityNote: string;
  stage: PrepStage;
  cutId: string;
  cutLabel: string;
  patternKey: CutPatternKey;
  shapeKey: IngredientShapeKey;
  targetMm: string;
  bladeAngleDeg: number;
  knife: string;
  motion: string;
  whyThisCut: string;
  avoidMistake: string;
  chefCue: string;
  steps: [CutStep, CutStep, CutStep, CutStep];
}

export interface Dish {
  id: string;
  name: string;
  localSubtitle: string;
  cuisine: CuisineId;
  heatMethod: string;
  textureGoal: string;
  recommendedKnives: string[];
  difficulty: Difficulty;
  prepMinutes: number;
  summary: string;
  ingredients: DishIngredient[];
}

export interface ProduceComparison {
  cuisine: CuisineId;
  dishId: string;
  dishName: string;
  ingredientId: string;
  cutLabel: string;
  patternKey: CutPatternKey;
  targetMm: string;
  bladeAngleDeg: number;
  reason: string;
}

export interface ProduceProfile {
  id: string;
  name: string;
  category: ProduceCategory;
  shapeKey: IngredientShapeKey;
  anatomyNote: string;
  grainTip: string;
  comparisons: ProduceComparison[];
}

export interface KnifeCut {
  id: string;
  name: string;
  localTerm?: string;
  difficulty: Difficulty;
  category: ProduceCategory | 'all-purpose';
  patternKey: CutPatternKey;
  demoShapeKey: IngredientShapeKey;
  demoIngredientName: string;
  targetMm: string;
  scaleMmNumeric: number;
  bladeAngleDeg: number;
  recommendedKnife: string;
  motion: string;
  gripCue: string;
  bestFor: string;
  whyItMatters: string;
  commonMistake: string;
  proFix: string;
  steps: [CutStep, CutStep, CutStep, CutStep];
}

export interface QuizOption {
  id: string;
  label: string;
  sublabel: string;
  patternKey: CutPatternKey;
}

export interface QuizQuestion {
  id: string;
  cuisine: CuisineId;
  dishContext: string;
  prompt: string;
  shapeKey: IngredientShapeKey;
  options: [QuizOption, QuizOption, QuizOption];
  correctId: string;
  explanation: string;
  takeaway: string;
  relatedCutId: string;
}
