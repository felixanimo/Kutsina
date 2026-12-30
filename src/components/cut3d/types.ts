export type Produce3DKind = 'tomato' | 'onion' | 'carrot' | 'daikon';

export type CameraPreset = 'hero' | 'top' | 'side';

export type GripType = 'bridge' | 'claw' | 'anchor' | 'park';

export interface StageSpec {
  index: number;
  label: string;
  cue: string;
  safetyNote: string;
  grip: GripType;
  durationMs: number;
}

export interface Produce3DSpec {
  kind: Produce3DKind;
  title: string;
  badge: string;
  accentHex: string;
  targetMm: string;
  knifeLabel: string;
  knifeStyle: 'serrated' | 'chef' | 'nakiri';
  stages: StageSpec[];
  mapGuideStep: (step: number, totalSteps: number) => number;
}

export interface ProduceCut3DProps {
  kind: Produce3DKind;
  /** Either native 0..5 stage index (when directStage=true) or GuidedCut step index */
  step: number;
  /** Total steps in parent GuidedCut; when omitted or 6, step is treated as native 0..5 stage */
  totalSteps?: number;
  spread?: number;
  speed?: 'normal' | 'slow';
  leftHanded?: boolean;
  animNonce?: number;
  showZones?: boolean;
  /** Show interactive 6-stage step bar below canvas (default true on Home, optional in GuidedCut) */
  showStageBar?: boolean;
  onStageChange?: (stage: number) => void;
  onCanvasClick?: () => void;
}

function linearStage(step: number, totalSteps: number): number {
  if (totalSteps <= 1) return 0;
  if (totalSteps === 6) return Math.max(0, Math.min(5, step));
  return Math.round((Math.max(0, Math.min(totalSteps - 1, step)) / (totalSteps - 1)) * 5);
}

export const PRODUCE_3D_SPECS: Record<Produce3DKind, Produce3DSpec> = {
  tomato: {
    kind: 'tomato',
    title: 'Plum Tomato Wedges',
    badge: 'Tomato Wedges',
    accentHex: '#cf2f1f',
    targetMm: '14–16 mm',
    knifeLabel: 'Serrated Utility',
    knifeStyle: 'serrated',
    mapGuideStep: linearStage,
    stages: [
      {
        index: 0,
        label: 'Core stem',
        cue: 'Tip-notch the green calyx straight to scraps.',
        safetyNote: 'Never slice horizontally across a slippery round top.',
        grip: 'anchor',
        durationMs: 2100,
      },
      {
        index: 1,
        label: 'Halve center',
        cue: 'Bridge grip over shoulders; draw blade pole-to-pole.',
        safetyNote: 'Fingers arch on either side so blade clears both hands.',
        grip: 'bridge',
        durationMs: 2200,
      },
      {
        index: 2,
        label: 'Flat side down',
        cue: 'Lay both halves flat cut-face down on maple.',
        safetyNote: 'Eliminates rolling before making angled wedge cuts.',
        grip: 'anchor',
        durationMs: 1850,
      },
      {
        index: 3,
        label: 'Wedge right half',
        cue: 'Claw holds dome; two distinct radial draw-cuts.',
        safetyNote: 'Lift and reset blade fully between stroke 1 and stroke 2.',
        grip: 'claw',
        durationMs: 2700,
      },
      {
        index: 4,
        label: 'Wedge left half',
        cue: 'Anchor shifts left; two more sequential radial cuts.',
        safetyNote: 'Keep knuckles forward of fingertips on every pass.',
        grip: 'claw',
        durationMs: 2700,
      },
      {
        index: 5,
        label: 'Sort & park safe',
        cue: 'Arrange 6 wedges flat; park blade flat, edge away.',
        safetyNote: 'Spine toward you, sharp edge facing outer board border.',
        grip: 'park',
        durationMs: 2100,
      },
    ],
  },
  onion: {
    kind: 'onion',
    title: 'Red Onion Root-Intact',
    badge: 'Red Onion',
    accentHex: '#8d2b57',
    targetMm: '22–26 mm',
    knifeLabel: '8" Chef’s',
    knifeStyle: 'chef',
    mapGuideStep: linearStage,
    stages: [
      {
        index: 0,
        label: 'Trim tip only',
        cue: 'Remove dry top tip; leave fibrous root plate intact.',
        safetyNote: 'The root locks concentric rings together while cutting.',
        grip: 'anchor',
        durationMs: 2050,
      },
      {
        index: 1,
        label: 'Halve through root',
        cue: 'Bridge grip steady; split straight through center root.',
        safetyNote: 'Stand on the trimmed flat tip so the bulb cannot wobble.',
        grip: 'bridge',
        durationMs: 2250,
      },
      {
        index: 2,
        label: 'Flat down & peel',
        cue: 'Turn halves flat cut-face down; peel outer tunic away.',
        safetyNote: 'Papery skin goes straight to scraps to clear slip hazards.',
        grip: 'anchor',
        durationMs: 2050,
      },
      {
        index: 3,
        label: 'Wedge right half',
        cue: 'Claw guards root edge; two inward radial draw-cuts.',
        safetyNote: 'Angle blade slightly inward toward the core axis.',
        grip: 'claw',
        durationMs: 2700,
      },
      {
        index: 4,
        label: 'Wedge left half',
        cue: 'Anchor left half; two clean radial cuts through root.',
        safetyNote: 'Slow controlled push avoids tearing violet cell walls.',
        grip: 'claw',
        durationMs: 2700,
      },
      {
        index: 5,
        label: 'Fan & park safe',
        cue: 'Fan 6 intact wedges flat; park blade flat, edge away.',
        safetyNote: 'Never wipe blade with bare fingers — step back first.',
        grip: 'park',
        durationMs: 2100,
      },
    ],
  },
  carrot: {
    kind: 'carrot',
    title: 'Carrot 45° Oblique Bias',
    badge: 'Carrot Bias',
    accentHex: '#df6b1d',
    targetMm: '18–22 mm',
    knifeLabel: '8" Chef’s',
    knifeStyle: 'chef',
    mapGuideStep: linearStage,
    stages: [
      {
        index: 0,
        label: 'Trim both ends',
        cue: 'Square woody crown and narrow tip straight to scraps.',
        safetyNote: 'Gives predictable contact before shaping bevels.',
        grip: 'claw',
        durationMs: 2000,
      },
      {
        index: 1,
        label: 'Shave flat base',
        cue: 'Take one thin plank off side; roll carrot flat onto it.',
        safetyNote: 'Critical safety step: prevents cylindrical rolling slips.',
        grip: 'anchor',
        durationMs: 2250,
      },
      {
        index: 2,
        label: 'First 2 bias cuts',
        cue: 'Hold claw behind ridge; make two 45° draw-slices.',
        safetyNote: 'Keep blade flat resting slightly against middle knuckle.',
        grip: 'claw',
        durationMs: 2600,
      },
      {
        index: 3,
        label: 'Roll & next 2 cuts',
        cue: 'Turn baton a quarter; execute two fresh 45° strokes.',
        safetyNote: 'Oblique rolling equalizes thick-base and thin-tip mass.',
        grip: 'claw',
        durationMs: 2650,
      },
      {
        index: 4,
        label: 'Final 2 cuts',
        cue: 'Complete final two controlled oblique slices calmly.',
        safetyNote: 'Watch final small piece — pinch rear edge, tuck thumb.',
        grip: 'claw',
        durationMs: 2550,
      },
      {
        index: 5,
        label: 'Shingle & park safe',
        cue: 'Lay 6 even chunks bevel-up; park blade flat, edge away.',
        safetyNote: 'Flat shave plank rests in scraps, away from ready zone.',
        grip: 'park',
        durationMs: 2100,
      },
    ],
  },
  daikon: {
    kind: 'daikon',
    title: 'Daikon Half-Moons',
    badge: 'Daikon',
    accentHex: '#6c9160',
    targetMm: '8–10 mm',
    knifeLabel: 'Nakiri',
    knifeStyle: 'nakiri',
    mapGuideStep: linearStage,
    stages: [
      {
        index: 0,
        label: 'Trim crown & tail',
        cue: 'Square green-tinged crown and bottom into scraps.',
        safetyNote: 'Trim before splitting so the baton sits squarely.',
        grip: 'claw',
        durationMs: 1950,
      },
      {
        index: 1,
        label: 'Halve crosswise',
        cue: 'Shorten tall radish into two manageable batons first.',
        safetyNote: 'Shorter pieces give full visual control over the tip.',
        grip: 'bridge',
        durationMs: 2100,
      },
      {
        index: 2,
        label: 'Split & lay flat',
        cue: 'Bridge grip splits lengthwise; turn both halves flat down.',
        safetyNote: 'Flat-face-down eliminates rolling on wet ivory skin.',
        grip: 'bridge',
        durationMs: 2250,
      },
      {
        index: 3,
        label: 'Slice right half',
        cue: 'Claw walks back in 3 rhythmic downward push-cuts.',
        safetyNote: 'Flat Nakiri belly kisses the board cleanly each pass.',
        grip: 'claw',
        durationMs: 2700,
      },
      {
        index: 4,
        label: 'Slice left half',
        cue: 'Shift anchor left; 3 more even half-moon push-cuts.',
        safetyNote: 'Uniform thickness ensures even simmering without mush.',
        grip: 'claw',
        durationMs: 2700,
      },
      {
        index: 5,
        label: 'Shingle & park safe',
        cue: 'Arrange 6 half-moons neatly; park blade flat, edge away.',
        safetyNote: 'Rest blade clear of ready zone before reaching away.',
        grip: 'park',
        durationMs: 2100,
      },
    ],
  },
};

export const GRIP_META: Record<GripType, { label: string; color: string }> = {
  bridge: { label: 'Bridge Grip', color: '#f4d38c' },
  claw: { label: 'Claw Anchor', color: '#7dd3a2' },
  anchor: { label: 'Flat & Steady', color: '#f5b77b' },
  park: { label: 'Blade Parked Safe', color: '#e5e0d8' },
};

export const SHAPE_TO_3D_KIND: Partial<Record<string, Produce3DKind>> = {
  tomato: 'tomato',
  onion: 'onion',
  carrot: 'carrot',
  daikon: 'daikon',
};
