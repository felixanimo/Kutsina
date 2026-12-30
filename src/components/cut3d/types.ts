export type Produce3DKind = 'tomato' | 'onion' | 'carrot' | 'daikon' | 'potato' | 'cucumber';
export type CameraPreset = 'hero' | 'top' | 'side';
export type GripType = 'setup' | 'anchor' | 'bridge' | 'claw' | 'scrape' | 'organize' | 'park';

export interface StageSpec {
  index: number;
  shortLabel: string;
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
  juiceHex: string;
  targetMm: string;
  knifeLabel: string;
  knifeStyle: 'serrated' | 'chef' | 'nakiri';
  stages: StageSpec[];
  mapGuideStep: (step: number, totalSteps: number) => number;
}

export interface ProduceCut3DProps {
  kind: Produce3DKind;
  step: number;
  totalSteps?: number;
  spread?: number;
  speed?: 'normal' | 'slow';
  leftHanded?: boolean;
  animNonce?: number;
  showZones?: boolean;
  showStageBar?: boolean;
  onStageChange?: (stage: number) => void;
  onCanvasClick?: () => void;
}

export const TOTAL_STAGES = 8;

function linearStage(step: number, totalSteps: number): number {
  if (totalSteps <= 1) return 0;
  if (totalSteps === TOTAL_STAGES) return Math.max(0, Math.min(TOTAL_STAGES - 1, step));
  return Math.round((Math.max(0, Math.min(totalSteps - 1, step)) / (totalSteps - 1)) * (TOTAL_STAGES - 1));
}

export const PRODUCE_3D_SPECS: Record<Produce3DKind, Produce3DSpec> = {
  tomato: {
    kind: 'tomato',
    title: 'Plum Tomato Wedges',
    badge: 'Tomato Wedges',
    accentHex: '#cf2f1f',
    juiceHex: '#d64532',
    targetMm: '14–16 mm',
    knifeLabel: 'Serrated Utility',
    knifeStyle: 'serrated',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Damp towel under board, empty ceramic bowl & hotel pan ready, blade on rest.', safetyNote: 'Confirm board cannot slide before picking up your blade.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Core', label: 'Core stem', cue: 'Tip-notch the leafy calyx cleanly over the rim into the Scrap Bowl.', safetyNote: 'Never slice horizontally across a wet round top.', grip: 'anchor', durationMs: 2300 },
      { index: 2, shortLabel: 'Halve', label: 'Halve & lay flat', cue: 'Bridge grip halves pole-to-pole; place both halves flat cut-face down.', safetyNote: 'Flat face down stops rolling before angled wedge cuts.', grip: 'bridge', durationMs: 2850 },
      { index: 3, shortLabel: 'Cut R', label: 'Wedge right half', cue: 'Claw anchor holds dome; two deliberate serrated draw-strokes.', safetyNote: 'Lift blade clear and reset between stroke 1 and stroke 2.', grip: 'claw', durationMs: 2900 },
      { index: 4, shortLabel: 'Cut L', label: 'Wedge left half', cue: 'Shift anchor left; two matching radial draw-cuts finish 6 wedges.', safetyNote: 'Keep knuckles ahead of fingertips throughout both passes.', grip: 'claw', durationMs: 2900 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Rest blade edge-away first; bench scraper corrals all 6 wedges cleanly.', safetyNote: 'Never drag a sharp edge sideways across end-grain maple.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Lift over pan flange into 2 fanned rows, seeded faces gleaming upward.', safetyNote: 'Open spacing lets you verify even wedge mass at a glance.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Maple wiped dry, calyx bowled, wedges plated, blade safe on rest.', safetyNote: 'Clean station ready for the next ingredient.', grip: 'park', durationMs: 1900 },
    ],
  },
  onion: {
    kind: 'onion',
    title: 'Red Onion Root-Intact',
    badge: 'Red Onion',
    accentHex: '#8d2b57',
    juiceHex: '#b86c92',
    targetMm: '22–26 mm',
    knifeLabel: '8" Chef’s Gyuto',
    knifeStyle: 'chef',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Anchor board on damp linen, clear bowl & steel tray, Gyuto parked.', safetyNote: 'Papery skins make boards slick — keep the bowl within reach.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Trim', label: 'Trim tip only', cue: 'Slice dry stem tip into Scrap Bowl; keep fibrous root plate intact.', safetyNote: 'Intact root fibers lock concentric rings together while cutting.', grip: 'anchor', durationMs: 2300 },
      { index: 2, shortLabel: 'Peel', label: 'Halve & peel', cue: 'Bridge grip splits through root; lay flat & arc outer tunic to bowl.', safetyNote: 'Resting flat-cut-face down gives rock-solid blade control.', grip: 'bridge', durationMs: 2900 },
      { index: 3, shortLabel: 'Cut R', label: 'Wedge right half', cue: 'Claw guards root base; two inward push-rock cuts toward center.', safetyNote: 'Stop cleanly at the root plate so petals stay bound.', grip: 'claw', durationMs: 2900 },
      { index: 4, shortLabel: 'Cut L', label: 'Wedge left half', cue: 'Anchor left half; two crisp radial strokes finish 6 intact wedges.', safetyNote: 'Smooth push-cut minimizes sulfur mist and crushed edges.', grip: 'claw', durationMs: 2900 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park Gyuto on walnut rest; bench scraper sweeps 6 wedges together.', safetyNote: 'Use the scraper edge — save your knife edge for produce.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Arc over flange lip into 2 crisp violet-ringed rows.', safetyNote: 'Check that every wedge carries a sliver of root plate.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Board spotless, peel bowled, onion wedges staged, Gyuto safe.', safetyNote: 'Wipe moisture off steel before placing on the rest.', grip: 'park', durationMs: 1900 },
    ],
  },
  carrot: {
    kind: 'carrot',
    title: 'Carrot 45° Oblique Bias',
    badge: 'Carrot Bias',
    accentHex: '#df6b1d',
    juiceHex: '#e68f45',
    targetMm: '18–22 mm',
    knifeLabel: '8" Chef’s Gyuto',
    knifeStyle: 'chef',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Non-slip board, Scrap Bowl left, hotel pan right, Gyuto resting.', safetyNote: 'Cylindrical roots roll easily — prepare to shave a flat base first.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Trim', label: 'Trim both ends', cue: 'Two clean vertical chops send woody crown & thin tip into Scrap Bowl.', safetyNote: 'Clear hard ends off the maple before shaping bevels.', grip: 'claw', durationMs: 2350 },
      { index: 2, shortLabel: 'Flat', label: 'Shave flat base', cue: 'Shave one thin curved strip into bowl; seat carrot flat onto board.', safetyNote: 'Essential anti-roll step prevents lateral knife slips.', grip: 'anchor', durationMs: 2750 },
      { index: 3, shortLabel: 'Bias 1', label: 'First 3 bias cuts', cue: 'Claw rides top ridge; three deliberate 45° push-rock strokes.', safetyNote: 'Rest blade flat lightly against middle knuckle guide.', grip: 'claw', durationMs: 3000 },
      { index: 4, shortLabel: 'Bias 2', label: 'Final 2 bias cuts', cue: 'Maintain 45° rhythm to finish 6 matched oblique chunks calmly.', safetyNote: 'Slow down on the final piece — tuck thumb completely behind.', grip: 'claw', durationMs: 2900 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park Gyuto safely; bench scraper gathers all 6 oblique chunks.', safetyNote: 'Keep hands clear while sweeping chunks toward tray edge.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Lift over pan rim into 2 neat rows, golden xylem cores visible.', safetyNote: 'Even chunk mass cooks uniformly in stews and braises.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Board clean, shave strip bowled, carrot staged, blade edge away.', safetyNote: 'Station reset for aromatics or simmering.', grip: 'park', durationMs: 1900 },
    ],
  },
  daikon: {
    kind: 'daikon',
    title: 'Daikon Half-Moons',
    badge: 'Daikon',
    accentHex: '#6c9160',
    juiceHex: '#c6d6be',
    targetMm: '8–10 mm',
    knifeLabel: 'Tsuchime Nakiri',
    knifeStyle: 'nakiri',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Butcher block anchored on linen, Scrap Bowl & Prep Tray ready.', safetyNote: 'Tall crisp radishes need elbow clearance before splitting.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Trim', label: 'Trim crown & tail', cue: 'Two crisp Nakiri chops send green crown & root tail into Scrap Bowl.', safetyNote: 'Square both ends first for stable lengthwise balance.', grip: 'claw', durationMs: 2350 },
      { index: 2, shortLabel: 'Split', label: 'Halve & lay flat', cue: 'Halve crosswise, split lengthwise, set halves flat cut-face down.', safetyNote: 'Wet ivory skin slides unless cut face rests flat on maple.', grip: 'bridge', durationMs: 2950 },
      { index: 3, shortLabel: 'Cut R', label: 'Slice right baton', cue: 'Claw walks backward through 2 silent forward-down Nakiri push-cuts.', safetyNote: 'Flat Nakiri belly kisses maple cleanly without rocking.', grip: 'claw', durationMs: 2800 },
      { index: 4, shortLabel: 'Cut L', label: 'Slice left baton', cue: 'Shift anchor left; 2 matching internal cuts finish 6 half-moons.', safetyNote: 'Uniform 8–10 mm slabs turn tender without collapsing in broth.', grip: 'claw', durationMs: 2800 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park Nakiri on walnut rest; bench scraper scoops 6 half-moons.', safetyNote: 'Reserve halves stay neatly parked along the back rail.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Transfer over flange into 2 crisp ivory rows, rind arcs upward.', safetyNote: 'Inspect translucent cross-sections for even thickness.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Active board clear, scraps bowled, tray plated, Nakiri safe.', safetyNote: 'Wipe high-carbon blade dry immediately after use.', grip: 'park', durationMs: 1900 },
    ],
  },
  potato: {
    kind: 'potato',
    title: 'Yukon Potato Wedges',
    badge: 'Potato Wedges',
    accentHex: '#b98b34',
    juiceHex: '#dfd3b4',
    targetMm: '26–30 mm',
    knifeLabel: '8" Chef’s Gyuto',
    knifeStyle: 'chef',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Damp towel anchors butcher block; bowl, steel tray & Gyuto set.', safetyNote: 'Starchy potatoes turn slippery — keep the board dry and clear.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Trim', label: 'Trim eye & blemish', cue: 'Nick off stem eye & thin stabilizing sliver into the Scrap Bowl.', safetyNote: 'Removing eyes first keeps all final wedges ready for the pot.', grip: 'anchor', durationMs: 2300 },
      { index: 2, shortLabel: 'Halve', label: 'Halve & lay flat', cue: 'Bridge grip splits tuber cleanly; lay both halves flat-side down.', safetyNote: 'Never wedge a rolling potato — always cut from a flat face.', grip: 'bridge', durationMs: 2850 },
      { index: 3, shortLabel: 'Cut R', label: 'Wedge right half', cue: 'Claw steadies golden dome; two deliberate push-rock cuts.', safetyNote: 'Apply even downward pressure through dense starch.', grip: 'claw', durationMs: 2900 },
      { index: 4, shortLabel: 'Cut L', label: 'Wedge left half', cue: 'Anchor left half; two matching cuts yield 6 uniform wedges.', safetyNote: 'Consistent chunk size ensures creamy centers without mush.', grip: 'claw', durationMs: 2900 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Rest Gyuto safely; bench scraper corrals all 6 starchy wedges.', safetyNote: 'Scoop cleanly with the scraper to keep your edge keen.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Lift over pan rim into 2 crisp golden rows ready for braise or roast.', safetyNote: 'Even staging prevents overcrowding and uneven browning.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Board wiped free of starch, tray organized, Gyuto flat edge-away.', safetyNote: 'Rinse starch off blade promptly after parking.', grip: 'park', durationMs: 1900 },
    ],
  },
  cucumber: {
    kind: 'cucumber',
    title: 'Cucumber Crisp Half-Moons',
    badge: 'Cucumber',
    accentHex: '#3c7a3b',
    juiceHex: '#8bc483',
    targetMm: '8–10 mm',
    knifeLabel: 'Tsuchime Nakiri',
    knifeStyle: 'nakiri',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Clean end-grain block, Scrap Bowl left, Prep Tray right, Nakiri set.', safetyNote: 'Waxy cucumber skin glides fast — verify towel grip first.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Trim', label: 'Trim bitter ends', cue: 'Two crisp Nakiri chops send stem & blossom ends into Scrap Bowl.', safetyNote: 'Trimming both ends removes bitter cucurbitacin tips.', grip: 'claw', durationMs: 2350 },
      { index: 2, shortLabel: 'Split', label: 'Halve & lay flat', cue: 'Halve crosswise, split lengthwise, turn fluted halves flat-side down.', safetyNote: 'Flat seed-face down stops ribbed skin from rolling sideways.', grip: 'bridge', durationMs: 2950 },
      { index: 3, shortLabel: 'Cut R', label: 'Slice right baton', cue: 'Claw guides 2 clean vertical-forward Nakiri push-cuts.', safetyNote: 'Let the hammered tsuchime dimples release wet slices cleanly.', grip: 'claw', durationMs: 2800 },
      { index: 4, shortLabel: 'Cut L', label: 'Slice left baton', cue: 'Shift anchor left; 2 rhythmic push-cuts finish 6 crisp half-moons.', safetyNote: 'Steady pace keeps radial seed pockets intact without bruising.', grip: 'claw', durationMs: 2800 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park Nakiri on walnut rest; bench scraper lifts 6 crisp slices.', safetyNote: 'Reserve halves rest cleanly along the back rail.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Transfer over flange into 2 jade-rimmed rows, radial seeds upward.', safetyNote: 'Drained spacing keeps salad cuts crisp and snappy.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Board wiped dry, ends bowled, tray plated, blade edge away.', safetyNote: 'Station spotless and ready for dressing or herbs.', grip: 'park', durationMs: 1900 },
    ],
  },
};

export const GRIP_META: Record<GripType, { label: string; color: string }> = {
  setup: { label: 'Station Ready', color: '#e5e0d8' },
  bridge: { label: 'Bridge Grip', color: '#f4d38c' },
  claw: { label: 'Claw Anchor', color: '#7dd3a2' },
  anchor: { label: 'Flat & Steady', color: '#f5b77b' },
  scrape: { label: 'Bench Scraper', color: '#9ed2f6' },
  organize: { label: 'Prep Tray', color: '#86e3b0' },
  park: { label: 'Blade Parked Safe', color: '#e5e0d8' },
};

export const SHAPE_TO_3D_KIND: Partial<Record<string, Produce3DKind>> = {
  tomato: 'tomato',
  onion: 'onion',
  carrot: 'carrot',
  daikon: 'daikon',
  potato: 'potato',
  cucumber: 'cucumber',
};
