export type Produce3DKind =
  | 'tomato'
  | 'onion'
  | 'carrot'
  | 'daikon'
  | 'potato'
  | 'cucumber'
  | 'mango'
  | 'bell-pepper'
  | 'orange'
  | 'lemon'
  | 'zucchini'
  | 'eggplant';

export type Cut3DMode =
  | 'wedges'
  | 'pole-to-pole'
  | 'rangiri'
  | 'hangetsu'
  | 'bias-halfmoon'
  | 'rounds'
  | 'plank-stick'
  | 'dice-grid'
  | 'cheek-cube'
  | 'hasselback'
  | 'pai-smash';

export type ProduceVariety = 'default' | 'yellow' | 'white';
export type KnifeStyle3D = 'serrated' | 'chef' | 'nakiri' | 'cleaver' | 'paring';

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
  knifeStyle: KnifeStyle3D;
  stages: StageSpec[];
  mapGuideStep: (step: number, totalSteps: number) => number;
}

export interface ProduceCut3DProps {
  kind: Produce3DKind;
  cutMode?: Cut3DMode;
  variety?: ProduceVariety;
  knifeStyleOverride?: KnifeStyle3D;
  badgeOverride?: string;
  targetMmOverride?: string;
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
  mango: {
    kind: 'mango',
    title: 'Golden Mango Cheek Slices',
    badge: 'Golden Mango',
    accentHex: '#e69b1e',
    juiceHex: '#f6bd42',
    targetMm: '12–15 mm',
    knifeLabel: '8" Chef’s Gyuto',
    knifeStyle: 'chef',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Anchor maple block, bowl & hotel pan clear, Gyuto parked safely.', safetyNote: 'Ripe mango juice turns slick — keep towel dry and handy.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Stem', label: 'Trim stem nub', cue: 'Slice the tiny woody stem flat into the Scrap Bowl so fruit stands steady.', safetyNote: 'Flat stem pole stabilizes smooth tropical skin.', grip: 'anchor', durationMs: 2300 },
      { index: 2, shortLabel: 'Cheeks', label: 'Split off pit', cue: 'Bridge grip guides two clean vertical strokes grazing the flat stone.', safetyNote: 'Let the blade glide around the pit — never force through stone.', grip: 'bridge', durationMs: 2850 },
      { index: 3, shortLabel: 'Cut R', label: 'Slice right cheek', cue: 'Rest cheek flat; two smooth push-cuts yield glossy saffron crescents.', safetyNote: 'Keep knuckles ahead of fingertips on slippery golden flesh.', grip: 'claw', durationMs: 2900 },
      { index: 4, shortLabel: 'Cut L', label: 'Slice left cheek', cue: 'Shift anchor left; two matching cuts complete 6 sunlit mango slices.', safetyNote: 'Gentle draw prevents bruising fragrant fibers.', grip: 'claw', durationMs: 2900 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park Gyuto safely; bench scraper slides under juicy slices cleanly.', safetyNote: 'Lift gently so golden flesh stays un-bruised.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Transfer over flange into 2 glowing saffron rows ready for ceviche.', safetyNote: 'Even staging keeps lime-juice dressing balanced.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Board wiped clean of nectar, tray plated, Gyuto resting safe.', safetyNote: 'Rinse sweet fruit sap off carbon steel promptly.', grip: 'park', durationMs: 1900 },
    ],
  },
  'bell-pepper': {
    kind: 'bell-pepper',
    title: 'Red Bell Pepper Lobes',
    badge: 'Bell Pepper',
    accentHex: '#cf2c20',
    juiceHex: '#e65a4a',
    targetMm: '14–16 mm',
    knifeLabel: '8" Chef’s Gyuto',
    knifeStyle: 'chef',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Dry butcher block, empty Scrap Bowl for stem & pith, hotel pan ready.', safetyNote: 'Glossy waxy pepper skin slips easily — always prep to cut flesh-side up.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Stem', label: 'Pop calyx stem', cue: 'Cut cleanly around the thick green stem into the Scrap Bowl.', safetyNote: 'Removing stem and seed crown first keeps workspace seed-free.', grip: 'anchor', durationMs: 2300 },
      { index: 2, shortLabel: 'Split', label: 'Halve & flatten', cue: 'Bridge grip splits lobes cleanly; lay walls flat skin-side down.', safetyNote: 'Cutting flesh-side up lets steel bite instantly without skating.', grip: 'bridge', durationMs: 2850 },
      { index: 3, shortLabel: 'Cut R', label: 'Slice right lobe', cue: 'Claw holds crisp crimson wall; two clean strokes divide into strips.', safetyNote: 'Steady downward push snaps cleanly through waxy skin.', grip: 'claw', durationMs: 2900 },
      { index: 4, shortLabel: 'Cut L', label: 'Slice left lobe', cue: 'Shift anchor left; two matching cuts yield 6 uniform pepper wedges.', safetyNote: 'Check inner walls and shave off any bitter white pith.', grip: 'claw', durationMs: 2900 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park Gyuto edge-away; bench scraper scoops all 6 glossy segments.', safetyNote: 'Leave loose seeds behind before lifting into the pan.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Arrange over pan rim into 2 crisp ruby rows ready for wok or stew.', safetyNote: 'Uniform wall thickness guarantees even blistered char.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Board seed-free, stem bowled, pepper staged, blade parked safe.', safetyNote: 'Clean station ready for high-heat wok searing.', grip: 'park', durationMs: 1900 },
    ],
  },
  orange: {
    kind: 'orange',
    title: 'Navel Orange Segments',
    badge: 'Navel Orange',
    accentHex: '#e67d18',
    juiceHex: '#f6a038',
    targetMm: '12–15 mm',
    knifeLabel: 'Serrated Utility',
    knifeStyle: 'serrated',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Anchored butcher block, Scrap Bowl ready for zest & pith, pan set.', safetyNote: 'Citrus juice lubricates smooth boards — confirm damp towel grip.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Pole', label: 'Trim top pole', cue: 'Slice off the stem pole into the Scrap Bowl to expose glowing flesh.', safetyNote: 'Flat polar cut stabilizes round citrus immediately.', grip: 'anchor', durationMs: 2300 },
      { index: 2, shortLabel: 'Halve', label: 'Halve & lay flat', cue: 'Bridge grip halves cleanly pole-to-pole; set cut faces flat on maple.', safetyNote: 'Never saw through round citrus while it wobbles.', grip: 'bridge', durationMs: 2850 },
      { index: 3, shortLabel: 'Cut R', label: 'Segment right half', cue: 'Claw anchors peel dome; two clean radial draw-cuts release wedges.', safetyNote: 'Gentle draw prevents squashing delicate juice sacs.', grip: 'claw', durationMs: 2900 },
      { index: 4, shortLabel: 'Cut L', label: 'Segment left half', cue: 'Shift anchor left; two matching cuts yield 6 bright citrus crescents.', safetyNote: 'Follow the natural white membrane seams for clean release.', grip: 'claw', durationMs: 2900 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park utility blade safely; scraper lifts juicy segments cleanly.', safetyNote: 'Keep cut faces upward so sweet juice stays inside sacs.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Transfer over flange into 2 vivid tangerine rows, segments gleaming.', safetyNote: 'Ready for Sicilian salad or tart garnish.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Citrus juice wiped clean, peel bowled, segments staged, blade safe.', safetyNote: 'Wipe acidic juice off steel immediately after parking.', grip: 'park', durationMs: 1900 },
    ],
  },
  lemon: {
    kind: 'lemon',
    title: 'Eureka Lemon Wedges',
    badge: 'Lemon Wedges',
    accentHex: '#d8b41c',
    juiceHex: '#f5df5a',
    targetMm: '14–16 mm',
    knifeLabel: 'Serrated Utility',
    knifeStyle: 'serrated',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Board locked on linen, Scrap Bowl & steel tray staged, blade resting.', safetyNote: 'Trim pointed lemon poles first so wedges squeeze cleanly.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Pole', label: 'Trim stem nipple', cue: 'Nick off the pointed pole into the Scrap Bowl for stable footing.', safetyNote: 'Keep fingers clear of slick citrus oil.', grip: 'anchor', durationMs: 2300 },
      { index: 2, shortLabel: 'Halve', label: 'Halve pole-to-pole', cue: 'Bridge grip bisects cleanly lengthwise; rest halves flat-side down.', safetyNote: 'Pole-to-pole halving aligns segments for effortless squeezing.', grip: 'bridge', durationMs: 2850 },
      { index: 3, shortLabel: 'Cut R', label: 'Wedge right half', cue: 'Claw holds bright zest; two crisp radial draw-cuts divide into thirds.', safetyNote: 'Angle toward center pith so every wedge squeezes wide open.', grip: 'claw', durationMs: 2900 },
      { index: 4, shortLabel: 'Cut L', label: 'Wedge left half', cue: 'Shift anchor left; two matching strokes finish 6 classic bar wedges.', safetyNote: 'Flick away stray center seeds with the knife tip.', grip: 'claw', durationMs: 2900 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park blade edge-away; bench scraper gathers 6 bright yellow wedges.', safetyNote: 'Never sweep acidic juice sideways with a sharp edge.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Transfer over flange into 2 sunlit rows ready for Tonkatsu or Pad Thai.', safetyNote: 'Consistent wedges deliver predictable acidity at the table.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Maple wiped dry, trim bowled, wedges plated, blade safe on rest.', safetyNote: 'Acidic citrus dulls carbon edges if left unwiped.', grip: 'park', durationMs: 1900 },
    ],
  },
  zucchini: {
    kind: 'zucchini',
    title: 'Zucchini Half-Moons',
    badge: 'Zucchini',
    accentHex: '#356b34',
    juiceHex: '#a8cf86',
    targetMm: '8–10 mm',
    knifeLabel: 'Tsuchime Nakiri',
    knifeStyle: 'nakiri',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Maple butcher block anchored, Scrap Bowl left, Prep Tray right.', safetyNote: 'Smooth zucchini rolls easily — split flat before slicing.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Trim', label: 'Trim stem & blossom', cue: 'Two clean Nakiri drops send woody stem & tip into Scrap Bowl.', safetyNote: 'Square both ends first for safe lengthwise balance.', grip: 'claw', durationMs: 2350 },
      { index: 2, shortLabel: 'Split', label: 'Halve & lay flat', cue: 'Halve crosswise, bisect lengthwise, seat creamy cut faces flat down.', safetyNote: 'Flat face down eliminates lateral rolling completely.', grip: 'bridge', durationMs: 2950 },
      { index: 3, shortLabel: 'Cut R', label: 'Slice right baton', cue: 'Claw walks cleanly back through 2 smooth forward Nakiri push-cuts.', safetyNote: 'Even 8–10 mm half-moons sear golden without turning soggy.', grip: 'claw', durationMs: 2800 },
      { index: 4, shortLabel: 'Cut L', label: 'Slice left baton', cue: 'Shift anchor left; 2 matching strokes yield 6 crisp emerald half-moons.', safetyNote: 'Keep knuckles perpendicular to the flat Nakiri wall.', grip: 'claw', durationMs: 2800 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park Nakiri on walnut rest; bench scraper lifts 6 uniform slabs.', safetyNote: 'Reserve halves stay neatly parked along the back rail.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Transfer over flange into 2 crisp ivory-emerald rows.', safetyNote: 'Single-layer spacing prevents steam before sautéing.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Board spotless, stem bowled, zucchini staged, Nakiri safe.', safetyNote: 'Wipe moisture off blade before resting.', grip: 'park', durationMs: 1900 },
    ],
  },
  eggplant: {
    kind: 'eggplant',
    title: 'Japanese Eggplant Half-Moons',
    badge: 'Eggplant',
    accentHex: '#5c2d6e',
    juiceHex: '#b89ec4',
    targetMm: '10–12 mm',
    knifeLabel: 'Tsuchime Nakiri',
    knifeStyle: 'nakiri',
    mapGuideStep: linearStage,
    stages: [
      { index: 0, shortLabel: 'Setup', label: 'Station setup', cue: 'Anchored butcher block, Scrap Bowl left, hotel pan right, Nakiri set.', safetyNote: 'Glossy taut eggplant skin demands a sharp forward push-cut.', grip: 'setup', durationMs: 1850 },
      { index: 1, shortLabel: 'Trim', label: 'Trim purple calyx', cue: 'Two crisp Nakiri cuts send thorny green-purple calyx & tip to bowl.', safetyNote: 'Keep fingers clear of prickly calyx spikes.', grip: 'claw', durationMs: 2350 },
      { index: 2, shortLabel: 'Split', label: 'Halve & lay flat', cue: 'Halve crosswise, split lengthwise, place spongy ivory face flat down.', safetyNote: 'Cutting purple skin from underneath stops blade deflection.', grip: 'bridge', durationMs: 2950 },
      { index: 3, shortLabel: 'Cut R', label: 'Slice right baton', cue: 'Claw guides 2 clean forward-down strokes into 10–12 mm half-moons.', safetyNote: 'Thick slabs hold velvety shape under high-heat roasting or glaze.', grip: 'claw', durationMs: 2800 },
      { index: 4, shortLabel: 'Cut L', label: 'Slice left baton', cue: 'Shift anchor left; 2 matching strokes finish 6 glossy aubergine slabs.', safetyNote: 'Work promptly so pale flesh stays bright before cooking.', grip: 'claw', durationMs: 2800 },
      { index: 5, shortLabel: 'Gather', label: 'Park & gather', cue: 'Park Nakiri safely; bench scraper scoops all 6 velvety half-moons.', safetyNote: 'Reserve halves wait cleanly along the back rail.', grip: 'scrape', durationMs: 2450 },
      { index: 6, shortLabel: 'Tray', label: 'Organize in tray', cue: 'Transfer over flange into 2 royal-violet rows ready for miso glaze.', safetyNote: 'Salt lightly on tray to draw moisture before searing.', grip: 'organize', durationMs: 2700 },
      { index: 7, shortLabel: 'Done', label: 'Finish & reset', cue: 'Board clean, calyx bowled, eggplant staged, blade edge away.', safetyNote: 'Station spotless and ready for the pan.', grip: 'park', durationMs: 1900 },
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
  mango: 'mango',
  'bell-pepper': 'bell-pepper',
  orange: 'orange',
  lemon: 'lemon',
  zucchini: 'zucchini',
  eggplant: 'eggplant',
};

export function defaultCutModeForKind(kind: Produce3DKind): Cut3DMode {
  if (kind === 'carrot') return 'rangiri';
  if (kind === 'daikon' || kind === 'cucumber' || kind === 'zucchini' || kind === 'eggplant') {
    return 'hangetsu';
  }
  return 'wedges';
}

export function getStageSpecsForMode(kind: Produce3DKind, cutMode: Cut3DMode): StageSpec[] {
  const base = PRODUCE_3D_SPECS[kind].stages;
  if (cutMode === 'pole-to-pole') {
    return [
      base[0],
      { ...base[1], shortLabel: 'Trim', label: 'Trim stem & root notch', cue: 'Trim dry stem tip and notch the tough root core into the Scrap Bowl.', safetyNote: 'Notching the root frees thin feather slices so they separate effortlessly.' },
      base[2],
      { ...base[3], shortLabel: 'Slice R', label: 'Émincé right half', cue: 'Claw walks cleanly across right half, slicing 4 crisp pole-to-pole strips.', safetyNote: 'Angle each pass slightly toward center so every feather has equal thickness.' },
      { ...base[4], shortLabel: 'Slice L', label: 'Émincé left half', cue: 'Anchor left half; 3 matching pole-to-pole strokes finish 8 crisp strips.', safetyNote: 'Follow vertical vascular fibers so strips hold texture without turning mushy.' },
      { ...base[5], cue: 'Park knife edge-away; bench scraper gathers all 8 pole-to-pole strips.' },
      { ...base[6], cue: 'Arc ribbons over the hotel pan flange into airy uniform rows.' },
      base[7],
    ];
  }
  if (cutMode === 'bias-halfmoon') {
    return [
      base[0],
      base[1],
      base[2],
      { ...base[3], shortLabel: 'Bias R', label: '45° bias right baton', cue: 'Angle blade 45° obliquely across right half for wide diamond-cut half-moons.', safetyNote: 'A 45° bias maximizes surface area for broth absorption in stews.' },
      { ...base[4], shortLabel: 'Bias L', label: '45° bias left baton', cue: 'Shift claw left; matching 45° diagonal strokes finish 6 oblique half-moons.', safetyNote: 'Keep blade track strictly aligned with the diagonal cut plane.' },
      base[5],
      base[6],
      base[7],
    ];
  }
  if (cutMode === 'rounds') {
    return [
      base[0],
      { ...base[1], shortLabel: 'Trim', label: 'Trim ends clean', cue: 'Square off the stem end into the Scrap Bowl while keeping the body whole.', safetyNote: 'Do NOT split lengthwise — whole rounds stay intact for uniform coins.' },
      { ...base[2], shortLabel: 'Align', label: 'Anchor whole body', cue: 'Seat whole produce steady along the board ruler with a firm claw grip.', safetyNote: 'Curl fingertips tight behind middle knuckles before straight coin drops.' },
      { ...base[3], shortLabel: 'Coins R', label: 'Slice right coins', cue: 'Drop straight 90° cuts from the right end into even circular rounds.', safetyNote: 'Consistent coin thickness guarantees even roasting and plating.' },
      { ...base[4], shortLabel: 'Coins L', label: 'Slice left coins', cue: 'Walk claw steadily left; matching 90° passes finish 6 crisp full rounds.', safetyNote: 'Use a smooth forward push or gentle saw — never crush downward.' },
      { ...base[5], cue: 'Park blade safe; bench scraper gathers all 6 whole rounds cleanly.' },
      { ...base[6], cue: 'Transfer coins over pan flange into 2 shingled mise-en-place rows.' },
      base[7],
    ];
  }
  if (cutMode === 'plank-stick') {
    return [
      base[0],
      { ...base[1], shortLabel: 'Square', label: 'Square off ends', cue: 'Trim rounded ends into the Scrap Bowl to form a flat, stable rectangular block.', safetyNote: 'Squaring the block prevents rolling and ensures identical stick lengths.' },
      { ...base[2], shortLabel: 'Planks', label: 'Slice flat planks', cue: 'Glide blade horizontally into even planks, then stack flat on the maple board.', safetyNote: 'Keep palm flat on top and fingertips lifted clear of the horizontal pass.' },
      { ...base[3], shortLabel: 'Sticks R', label: 'Cut front sticks', cue: 'Drop clean parallel push-cuts lengthwise along the front plank into uniform batons.', safetyNote: 'Guide the blade flat lightly against your curled middle knuckle.' },
      { ...base[4], shortLabel: 'Sticks L', label: 'Cut back sticks', cue: 'Shift claw cleanly to the second plank; matching passes finish 6 crisp sticks.', safetyNote: 'Uniform thickness ensures every baton cooks at the exact same rate.' },
      { ...base[5], cue: 'Park blade edge-away; bench scraper corrals all 6 batons together.' },
      { ...base[6], cue: 'Transfer crisp sticks neatly over the hotel pan flange into 2 tidy rows.' },
      base[7],
    ];
  }
  if (cutMode === 'dice-grid') {
    return [
      base[0],
      { ...base[1], shortLabel: 'Square', label: 'Trim & square block', cue: 'Trim ends into the Scrap Bowl so every face sits dead flat on the maple.', safetyNote: 'Flat contact turns precision brunoise and dice into safe repeatable cuts.' },
      { ...base[2], shortLabel: 'Planks', label: 'Seat even slab', cue: 'Flatten the squared block firmly on the board under your claw anchor.', safetyNote: 'Align the long edge parallel with the board ruler before stripping.' },
      { ...base[3], shortLabel: 'Sticks', label: 'Slice lengthwise sticks', cue: 'Run a clean lengthwise pass to divide the slab into matched square batons.', safetyNote: 'Hold batons bundled tightly together so cross-cuts stay uniform.' },
      { ...base[4], shortLabel: 'Dice', label: '90° cross-dice cubes', cue: 'Walk claw steadily along the bundle; 3 crisp 90° drops yield 8 even cubes.', safetyNote: 'Match cross-cut spacing to stick width for true geometric cubes.' },
      { ...base[5], cue: 'Park knife safe; bench scraper gathers all 8 crisp cubes without bruising.' },
      { ...base[6], cue: 'Arc diced cubes over pan lip into 2 neat culinary mise-en-place columns.' },
      base[7],
    ];
  }
  if (cutMode === 'cheek-cube') {
    return [
      base[0],
      { ...base[1], shortLabel: 'Stem', label: 'Trim stem button', cue: 'Nick the woody stem end cleanly into the Scrap Bowl and stand upright.', safetyNote: 'Dry slick tropical skin with a towel before standing on end.' },
      { ...base[2], shortLabel: 'Bypass', label: 'Slice cheeks off pit', cue: 'Make two vertical cuts just outside the flat central stone; pit goes to bowl.', safetyNote: 'Never force a blade dead-center through a stone-fruit pit.' },
      { ...base[3], shortLabel: 'Cube R', label: 'Grid-score right cheek', cue: 'Rest right cheek skin-down; lengthwise & crosswise passes free 4 golden cubes.', safetyNote: 'Keep fingertip claw behind the blade heel on slick mango flesh.' },
      { ...base[4], shortLabel: 'Cube L', label: 'Grid-score left cheek', cue: 'Anchor left cheek flat; matching grid passes yield 8 even ceviche cubes.', safetyNote: 'Uniform 10 mm cubes cure evenly in citrus juice without turning mushy.' },
      { ...base[5], cue: 'Park blade safe; bench scraper lifts all 8 saffron cubes cleanly.' },
      { ...base[6], cue: 'Transfer golden mango cubes over flange into 2 sunlit hotel-pan rows.' },
      base[7],
    ];
  }
  if (cutMode === 'hasselback') {
    return [
      base[0],
      { ...base[1], shortLabel: 'Guards', label: 'Set chopstick stops', cue: 'Place two wooden chopsticks flush along both sides of the potato as depth guards.', safetyNote: 'Chopsticks physically halt the blade so you never sever the base.' },
      { ...base[2], shortLabel: 'Anchor', label: 'Lock claw & align', cue: 'Anchor the potato snugly between the sticks and line up your first 3 mm slice.', safetyNote: 'Keep fingertips tucked well back from the vertical drop line.' },
      { ...base[3], shortLabel: 'Slit R', label: 'Accordion-slit right', cue: 'Drop 3 straight vertical cuts stopping squarely on the chopsticks; right fins fan.', safetyNote: 'Stop the moment steel kisses wood — leave 6 mm intact underneath.' },
      { ...base[4], shortLabel: 'Slit L', label: 'Accordion-slit left', cue: 'Walk claw left for 2 matching guarded cuts so all 6 fins fan open as one piece.', safetyNote: 'Even fin spacing lets butter and garlic crisp every single leaf.' },
      { ...base[5], shortLabel: 'Check', label: 'Park & inspect fan', cue: 'Park knife edge-away and clear chopsticks; verify every fin stays hinged at base.', safetyNote: 'Never lift by a single fin — support the intact base from underneath.' },
      { ...base[6], shortLabel: 'Tray', label: 'Transfer whole to pan', cue: 'Slide bench scraper under the intact base and lift the fanned potato into the pan.', safetyNote: 'Keeping the fan upright lets herbs nestle into every crisp pocket.' },
      base[7],
    ];
  }
  if (cutMode === 'pai-smash') {
    return [
      base[0],
      { ...base[1], shortLabel: 'Trim', label: 'Trim both ends', cue: 'Two crisp Cai Dao cleaver drops send stem and blossom ends into the Scrap Bowl.', safetyNote: 'Dry slick cucumber skin before laying the broad blade flat.' },
      { ...base[2], shortLabel: 'Smash', label: '0° flat-cleaver smash', cue: 'Lay Cai Dao blade completely flat on top and press firmly to crack open craggy seams.', safetyNote: 'Keep edge angled slightly away from your palm during the flat smash.' },
      { ...base[3], shortLabel: 'Bias R', label: '45° chop right half', cue: 'Angle cleaver 45° obliquely across the cracked right half into jagged bite chunks.', safetyNote: 'Rough fractured edges grip chili oil and garlic vinaigrette far better than smooth cuts.' },
      { ...base[4], shortLabel: 'Bias L', label: '45° chop left half', cue: 'Shift claw left; matching 45° cleaver drops finish 6 smashed Sichuan chunks.', safetyNote: 'Let the weight of the broad Cai Dao blade do the work.' },
      { ...base[5], cue: 'Park cleaver flat on walnut rest; bench scraper scoops all 6 cracked chunks.' },
      { ...base[6], cue: 'Transfer craggy emerald chunks over flange into the chilled hotel pan.' },
      base[7],
    ];
  }
  return base;
}

export interface Resolved3DCut {
  kind: Produce3DKind;
  cutMode: Cut3DMode;
  variety: ProduceVariety;
  knifeStyle: KnifeStyle3D;
  badge: string;
}

function resolveKnifeStyleFromRecipe(knife: string | undefined, fallback: KnifeStyle3D): KnifeStyle3D {
  if (!knife) return fallback;
  const k = knife.toLowerCase();
  if (k.includes('cleaver') || k.includes('cai dao')) return 'cleaver';
  if (k.includes('paring') || k.includes('bird')) return 'paring';
  if (k.includes('serrated')) return 'serrated';
  if (k.includes('nakiri') || k.includes('usuba')) return 'nakiri';
  if (k.includes('chef') || k.includes('gyuto') || k.includes('santoku') || k.includes('utility')) {
    return 'chef';
  }
  return fallback;
}

/**
 * Pair-validated recipe -> 3D Studio resolver.
 * Returns a 3D configuration ONLY when BOTH produce model AND cut choreography match the recipe.
 * Returns null otherwise so GuidedCut automatically renders the exact 2D Photo CuttingBoardSVG.
 */
export function resolve3DCutForRecipe(
  shapeKey: string,
  patternKey: string,
  title?: string,
  eyebrow?: string,
  knife?: string,
): Resolved3DCut | null {
  const kind = SHAPE_TO_3D_KIND[shapeKey];
  if (!kind) return null;

  let cutMode: Cut3DMode | null = null;
  if (kind === 'tomato') {
    if (patternKey === 'wedges') cutMode = 'wedges';
    else if (patternKey === 'paysanne-rounds') cutMode = 'rounds';
    else if (patternKey === 'dice-concasse' || patternKey === 'brunoise') cutMode = 'dice-grid';
  } else if (kind === 'onion') {
    if (patternKey === 'wedges') cutMode = 'wedges';
    else if (patternKey === 'pole-to-pole') cutMode = 'pole-to-pole';
    else if (patternKey === 'brunoise' || patternKey === 'dice-concasse') cutMode = 'dice-grid';
  } else if (kind === 'lemon') {
    if (patternKey === 'wedges') cutMode = 'wedges';
  } else if (kind === 'carrot') {
    if (patternKey === 'rangiri') cutMode = 'rangiri';
    else if (patternKey === 'julienne' || patternKey === 'tanzaku') cutMode = 'plank-stick';
    else if (patternKey === 'brunoise' || patternKey === 'dice-concasse') cutMode = 'dice-grid';
    else if (patternKey === 'paysanne-rounds') cutMode = 'rounds';
  } else if (kind === 'daikon') {
    if (patternKey === 'hangetsu') cutMode = 'hangetsu';
    else if (patternKey === 'bias') cutMode = 'bias-halfmoon';
    else if (patternKey === 'paysanne-rounds') cutMode = 'rounds';
    else if (patternKey === 'tanzaku' || patternKey === 'julienne') cutMode = 'plank-stick';
  } else if (kind === 'zucchini' || kind === 'eggplant') {
    if (patternKey === 'hangetsu') cutMode = 'hangetsu';
    else if (patternKey === 'bias') cutMode = 'bias-halfmoon';
    else if (patternKey === 'paysanne-rounds') cutMode = 'rounds';
  } else if (kind === 'cucumber') {
    if (patternKey === 'hangetsu') cutMode = 'hangetsu';
    else if (patternKey === 'bias') cutMode = 'bias-halfmoon';
    else if (patternKey === 'paysanne-rounds') cutMode = 'rounds';
    else if (patternKey === 'pai-smash') cutMode = 'pai-smash';
  } else if (kind === 'potato') {
    if (patternKey === 'wedges' || patternKey === 'rangiri') cutMode = 'wedges';
    else if (patternKey === 'pont-neuf' || patternKey === 'julienne') cutMode = 'plank-stick';
    else if (patternKey === 'cheek-cube' || patternKey === 'dice-concasse' || patternKey === 'brunoise') cutMode = 'dice-grid';
    else if (patternKey === 'hasselback') cutMode = 'hasselback';
  } else if (kind === 'mango') {
    if (patternKey === 'cheek-cube') cutMode = 'cheek-cube';
    else if (patternKey === 'wedges') cutMode = 'wedges';
  } else if (kind === 'bell-pepper') {
    if (patternKey === 'wedges') cutMode = 'wedges';
    else if (patternKey === 'brunoise' || patternKey === 'dice-concasse') cutMode = 'dice-grid';
    else if (patternKey === 'julienne') cutMode = 'plank-stick';
  } else if (kind === 'orange') {
    if (patternKey === 'wedges') cutMode = 'wedges';
  }

  if (!cutMode) return null;

  const text = `${eyebrow ?? ''} ${title ?? ''}`.toLowerCase();
  let variety: ProduceVariety = 'default';
  if (kind === 'onion') {
    if (text.includes('yellow')) variety = 'yellow';
    else if (text.includes('white')) variety = 'white';
  }

  const baseSpec = PRODUCE_3D_SPECS[kind];
  const knifeStyle =
    cutMode === 'pai-smash'
      ? 'cleaver'
      : resolveKnifeStyleFromRecipe(knife, baseSpec.knifeStyle);
  const rawName = eyebrow ? eyebrow.split('·')[0].trim() : baseSpec.badge;
  const badge =
    kind === 'onion' && variety === 'yellow'
      ? 'Yellow Onion'
      : kind === 'onion' && variety === 'white'
        ? 'White Onion'
        : rawName.length > 0 && rawName.length <= 24
          ? rawName
          : baseSpec.badge;

  return { kind, cutMode, variety, knifeStyle, badge };
}
