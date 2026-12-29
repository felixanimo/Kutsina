import type {
  CuisineMeta,
  Dish,
  KnifeCut,
  ProduceProfile,
  QuizQuestion,
} from '../types';
import {
  EXPANDED_DISHES,
  EXPANDED_KNIFE_CUTS,
  EXPANDED_PRODUCE_PROFILES,
} from './expandedCutsAndDishes';

export const CUISINES: CuisineMeta[] = [
  {
    id: 'filipino',
    name: 'Filipino',
    knifePhilosophy:
      'Practical broth-and-braise geometry: sturdy oblique roots for long simmers, crushed aromatics to bloom in vinegar and oil.',
    signatureBlade: '8" Chef’s or Cleaver',
  },
  {
    id: 'japanese',
    name: 'Japanese',
    knifePhilosophy:
      'Cell-wall preservation and deliberate presentation — beveled edges stop stew veg from crumbling; hairline shreds catch dressing.',
    signatureBlade: 'Santoku / Nakiri',
  },
  {
    id: 'french',
    name: 'French',
    knifePhilosophy:
      'Millimeter uniformity so every piece hits the exact same stage of caramelization or confit at the same second.',
    signatureBlade: '8" French Chef’s',
  },
  {
    id: 'mexican',
    name: 'Mexican',
    knifePhilosophy:
      'Crisp raw-acid balance: de-seeded clean dices keep salsas dry and bright, while paper-thin plumas pickle instantly in lime.',
    signatureBlade: 'Chef’s & Paring',
  },
  {
    id: 'thai',
    name: 'Thai',
    knifePhilosophy:
      'High-heat wok flash-cooking and mortar-pounded salads demand slim, high-surface-area cuts that cook or absorb dressing in seconds.',
    signatureBlade: 'Kiwi Cleaver / Santoku',
  },
  {
    id: 'italian',
    name: 'Italian',
    knifePhilosophy:
      'Respect the produce structure: melt-away micro-dice for slow ragù, bold slabs and gentle single-pass herb ribbons for raw dishes.',
    signatureBlade: '8" Chef’s / Mezzaluna',
  },
  {
    id: 'chinese',
    name: 'Chinese',
    knifePhilosophy:
      'Pèi Cài wok harmony: match every cut shape to heat speed — craggy cleaver smashes drink chili oil while flat diamonds sear in seconds.',
    signatureBlade: 'Chinese Cleaver (Cài Dāo)',
  },
];

export const DISHES: Dish[] = [
  // ===================== FILIPINO =====================
  {
    id: 'sinigang-na-baboy',
    name: 'Sinigang na Baboy',
    localSubtitle: 'Tamarind Pork Broth & Root Vegetables',
    cuisine: 'filipino',
    heatMethod: 'Rolling simmer in sour tamarind broth (35–45 min)',
    textureGoal:
      'Tender radish that holds clean edges without turning mushy; collapsed tomatoes that body the broth.',
    recommendedKnives: ['8" Chef’s Knife', 'Nakiri'],
    difficulty: 'Beginner',
    prepMinutes: 12,
    summary:
      'In Sinigang, each vegetable enters the pot in stages. Cutting radish on a thick oblique bias exposes juicy core while resisting breakage, while tomato wedges melt straight into the sour stock.',
    ingredients: [
      {
        id: 'sinigang-onion',
        produceId: 'onion',
        name: 'Red Onion',
        quantityNote: '1 medium, quartered through root',
        stage: 'aromatics',
        cutId: 'wedges',
        cutLabel: 'Root-Intact Quarters',
        patternKey: 'wedges',
        shapeKey: 'onion',
        targetMm: '25–30 mm wedges',
        bladeAngleDeg: 90,
        knife: '8" Chef’s',
        motion: 'Straight push-cut',
        whyThisCut:
          'Keeping a sliver of the root plate intact binds the onion petals together so they sweeten the tamarind broth gently instead of shedding slippery shreds.',
        avoidMistake:
          'Slicing off the entire root end before halving — petals separate immediately in a rolling boil.',
        chefCue: 'Stand the onion on its trimmed stem, halve pole-to-pole, then split each half cleanly.',
        steps: [
          {
            label: 'Trim stem only',
            instruction: 'Slice 5 mm off the papery top tip; leave the fuzzy root disc intact.',
            clawCue: 'Pinch shoulders with thumb and index tucked back.',
          },
          {
            label: 'Halve through root',
            instruction: 'Set flat stem-side down and bisect straight down through the root center.',
            clawCue: 'Bridge hand cleanly over the onion dome.',
          },
          {
            label: 'Quarter into wedges',
            instruction: 'Lay each half flat and slice lengthwise once more through the root.',
            clawCue: 'Anchor cut half with knuckles perpendicular to blade.',
          },
          {
            label: 'Check root hold',
            instruction: 'Verify layers stay pinned together in 25–30 mm thick broth wedges.',
            clawCue: 'Sweep cleanly into aromatic bowl.',
          },
        ],
      },
      {
        id: 'sinigang-tomato',
        produceId: 'tomato',
        name: 'Plum Tomato',
        quantityNote: '3 ripe, cut into 6–8 wedges',
        stage: 'aromatics',
        cutId: 'wedges',
        cutLabel: 'Core-Free Wedges',
        patternKey: 'wedges',
        shapeKey: 'tomato',
        targetMm: '14–16 mm wedges',
        bladeAngleDeg: 90,
        knife: 'Chef’s or Serrated Utility',
        motion: 'Slicing draw-cut',
        whyThisCut:
          'Thick wedges expose inner seed gel directly to hot pork fat and tamarind broth, melting down to add natural umami and amber color.',
        avoidMistake:
          'Pressing straight down with a dull blade — crushes the skin and sprays juice across the board.',
        chefCue: 'Draw the knife heel-to-tip with zero downward crush to break taut skin first.',
        steps: [
          {
            label: 'Halve pole-to-pole',
            instruction: 'Slice lengthwise from stem scar to blossom tip.',
            clawCue: 'Light claw grip; never squeeze ripe flesh.',
          },
          {
            label: 'Notch out stem core',
            instruction: 'Angle the tip at 45° to lift out the woody stem core.',
            clawCue: 'Rest tomato flat on cut face for stability.',
          },
          {
            label: 'Radial wedge cuts',
            instruction: 'Divide each half into 3–4 even wedges toward the center axis.',
            clawCue: 'Slide knuckles back after each clean draw.',
          },
          {
            label: 'Stage for sauté',
            instruction: 'Keep seeds and gel intact — that is pure sinigang broth flavor.',
            clawCue: 'Use bench scraper to transfer juices too.',
          },
        ],
      },
      {
        id: 'sinigang-daikon',
        produceId: 'daikon',
        name: 'Daikon Radish (Labanos)',
        quantityNote: '1 medium, peeled',
        stage: 'hearty',
        cutId: 'bias',
        cutLabel: '45° Bias Half-Moons',
        patternKey: 'bias',
        shapeKey: 'daikon',
        targetMm: '8–10 mm oblique',
        bladeAngleDeg: 45,
        knife: 'Nakiri or 8" Chef’s',
        motion: 'Steady push-cut',
        whyThisCut:
          'A 45° diagonal slice widens the exposed cross-section by ~40% compared to flat coins, letting sour tamarind broth soak deep into crisp radish in 6 minutes.',
        avoidMistake:
          'Cutting thin 2 mm coins — they overcook instantly and break apart when ladling.',
        chefCue: 'Halve thick radish lengthwise first so it sits rock-steady on the board.',
        steps: [
          {
            label: 'Peel & split lengthwise',
            instruction: 'Peel fibrous outer skin and halve lengthwise to create a flat stable base.',
            clawCue: 'Pinch the sides near the rear half.',
          },
          {
            label: 'Set 45° bias angle',
            instruction: 'Angle the blade 45° relative to the radish axis for broad oblique faces.',
            clawCue: 'Rest flat of blade lightly against middle knuckle.',
          },
          {
            label: 'Slice 8–10 mm pieces',
            instruction: 'Advance smoothly down the length with consistent 8–10 mm spacing.',
            clawCue: 'Walk claw backward evenly at each stroke.',
          },
          {
            label: 'Inspect thickness',
            instruction: 'Uniform thickness ensures every piece turns translucent together.',
            clawCue: 'Hold in cool water if prepping early.',
          },
        ],
      },
      {
        id: 'sinigang-sitaw',
        produceId: 'scallion',
        name: 'Yardlong Beans (Sitaw)',
        quantityNote: '1 bunch, trimmed & bundled',
        stage: 'delicate',
        cutId: 'bias',
        cutLabel: 'Bias Batons',
        patternKey: 'bias',
        shapeKey: 'long-bean',
        targetMm: '50 mm lengths · 45°',
        bladeAngleDeg: 45,
        knife: 'Nakiri / Chef’s',
        motion: 'Crisp push-cut',
        whyThisCut:
          'Snipping long beans at a sharp diagonal lets broth infiltrate the tender inner pods while keeping crisp snap when added in the final 3 minutes.',
        avoidMistake:
          'Chopping loose unaligned beans — produces erratic sizes that cook unevenly.',
        chefCue: 'Line stem tips flush like pencils and cut the whole bundle in 4 clean strokes.',
        steps: [
          {
            label: 'Align & trim tips',
            instruction: 'Gather beans into a neat parallel bundle and trim dry stem ends.',
            clawCue: 'Firm claw clamping bundle tight to board.',
          },
          {
            label: 'Set 45° angle',
            instruction: 'Turn bundle slightly so the blade meets pods at a crisp 45° bias.',
            clawCue: 'Keep thumb tucked fully behind fingers.',
          },
          {
            label: 'Cut 50 mm batons',
            instruction: 'Slice clean 5 cm spoon-friendly batons with full forward push.',
            clawCue: 'Slide claw hand back in 5 cm increments.',
          },
          {
            label: 'Reserve for finish',
            instruction: 'Keep separate from roots; these hit the simmering broth last.',
            clawCue: 'Drop in only 3 minutes before serving.',
          },
        ],
      },
    ],
  },
  {
    id: 'chicken-adobo',
    name: 'Chicken Adobo',
    localSubtitle: 'Soy, Cane Vinegar & Crushed Garlic Braise',
    cuisine: 'filipino',
    heatMethod: 'Unstirred vinegar simmer then glaze reduction (35 min)',
    textureGoal:
      'Garlicky, aromatic braising liquor with browned toasted garlic bits and gentle ginger warmth.',
    recommendedKnives: ['8" Chef’s Knife', 'Chinese Cleaver'],
    difficulty: 'Beginner',
    prepMinutes: 8,
    summary:
      'Adobo thrives on coarse, bruised aromatics rather than fine minced paste. Crushing whole garlic cloves ruptures just enough allicin without scorching during the final sear.',
    ingredients: [
      {
        id: 'adobo-garlic',
        produceId: 'garlic',
        name: 'Whole Head Garlic',
        quantityNote: '10–12 cloves, smashed & rough-chopped',
        stage: 'aromatics',
        cutId: 'mince-crush',
        cutLabel: 'Flat-Blade Smash & Rough Chop',
        patternKey: 'mince-crush',
        shapeKey: 'garlic',
        targetMm: '4–6 mm coarse',
        bladeAngleDeg: 15,
        knife: '8" Chef’s',
        motion: 'Heel-palm press + rock-chop',
        whyThisCut:
          'Smashing cloves flat splits cell membranes for instant soy-vinegar infusion while keeping chunks big enough to turn golden—not bitter black—when pan-frying the chicken.',
        avoidMistake:
          'Using a garlic press or microplane — fine garlic pulp scorches in 15 seconds when browning.',
        chefCue: 'Keep blade edge angled slightly away from your palm when pressing down with the flat heel.',
        steps: [
          {
            label: 'Trim root heel',
            instruction: 'Trim the woody base off each clove so skins release cleanly.',
            clawCue: 'Pinch clove tip with tucked index and thumb.',
          },
          {
            label: 'Flat-blade smash',
            instruction: 'Lay the wide blade flat over the clove and press firmly with your palm heel.',
            clawCue: 'Edge faces away from palm; apply downward weight, not a slap.',
          },
          {
            label: 'Peel & align',
            instruction: 'Lift off loosened skins and gather smashed cloves into a low mound.',
            clawCue: 'Keep fingers clear of the tip.',
          },
          {
            label: 'Coarse 5 mm rock-chop',
            instruction: 'Pass the blade through 3–4 times only, leaving hearty 4–6 mm nuggets.',
            clawCue: 'Guide hand rests flat on top of spine near tip.',
          },
        ],
      },
      {
        id: 'adobo-onion',
        produceId: 'onion',
        name: 'Yellow Onion (Optional Glaze Base)',
        quantityNote: '1 small, halved & sliced thick',
        stage: 'aromatics',
        cutId: 'pole-to-pole',
        cutLabel: 'Thick Pole-to-Pole Slices',
        patternKey: 'pole-to-pole',
        shapeKey: 'onion',
        targetMm: '5–6 mm strips',
        bladeAngleDeg: 90,
        knife: '8" Chef’s',
        motion: 'Forward push-cut',
        whyThisCut:
          'Thick lengthwise strips soften into jammy ribbons inside the soy-vinegar reduction without disintegrating into cloudy sediment.',
        avoidMistake:
          'Dicing finely — tiny bits disappear completely and muddy a glossy adobo glaze.',
        chefCue: 'Follow the natural vertical veins of the onion from stem to root.',
        steps: [
          {
            label: 'Halve & peel',
            instruction: 'Trim stem, halve through root, and peel dry outer parchment.',
            clawCue: 'Flat cut side anchored firmly on board.',
          },
          {
            label: 'Remove root V-notch',
            instruction: 'Angle tip in to remove the tough root cone cleanly.',
            clawCue: 'Keep non-dominant hand anchoring the dome.',
          },
          {
            label: 'Slice along grain',
            instruction: 'Cut 5–6 mm slices parallel to the pole lines, tilting radially at center.',
            clawCue: 'Middle knuckle leads thickness spacing.',
          },
          {
            label: 'Separate ribbons',
            instruction: 'Loosen petals lightly so they coat evenly in oil and soy.',
            clawCue: 'Ready for post-braise sear.',
          },
        ],
      },
      {
        id: 'adobo-scallion',
        produceId: 'scallion',
        name: 'Scallion Finish',
        quantityNote: '2 stalks, green tops bias-sliced',
        stage: 'delicate',
        cutId: 'bias',
        cutLabel: 'Long Garnish Bias',
        patternKey: 'bias',
        shapeKey: 'scallion',
        targetMm: '2 mm · 30° bias',
        bladeAngleDeg: 30,
        knife: 'Santoku / Chef’s',
        motion: 'Gliding draw-cut',
        whyThisCut:
          'Thin 30° diagonal ribbons cut sharply through hollow scallion tubes without bruising, delivering a bright crisp contrast over rich pork or chicken fat.',
        avoidMistake:
          'Chopping straight down with heavy force — creates accordion-linked wet mush.',
        chefCue: 'Use the sharpest front two-thirds of the blade in a long forward glide.',
        steps: [
          {
            label: 'Trim roots & dry tips',
            instruction: 'Remove root hairs and any wilted outer tips.',
            clawCue: 'Hold stalks flat side-by-side.',
          },
          {
            label: 'Angle at 30°',
            instruction: 'Swing knife handle outward to meet green stems at a shallow 30° bias.',
            clawCue: 'Tight low claw lightly pinning stalks.',
          },
          {
            label: 'Thin forward glide',
            instruction: 'Slice paper-thin 2 mm ovals cleanly all the way to the board.',
            clawCue: 'Never let blade rise above knuckle guard.',
          },
          {
            label: 'Crisp in cool air',
            instruction: 'Keep dry on towel until plating over glossy adobo.',
            clawCue: 'Scatter raw right before serving.',
          },
        ],
      },
    ],
  },
  {
    id: 'lumpiang-shanghai',
    name: 'Lumpiang Shanghai',
    localSubtitle: 'Crisp Pork Spring Rolls with Micro-Diced Veg',
    cuisine: 'filipino',
    heatMethod: 'Deep fry at 175°C (4–5 min total)',
    textureGoal:
      'Juicy, tight filling where tiny carrot jewels cook through inside the 4-minute fry without poking holes in thin wrapper.',
    recommendedKnives: ['Nakiri', '8" Chef’s Knife'],
    difficulty: 'Precision',
    prepMinutes: 18,
    summary:
      'Because lumpia fries in under 5 minutes inside delicate paper-thin pastry, raw carrots and aromatics must be cut into ultra-uniform 2 mm brunoise so they steam tender and never tear the wrapper.',
    ingredients: [
      {
        id: 'lumpia-carrot',
        produceId: 'carrot',
        name: 'Carrot',
        quantityNote: '1 medium, fine brunoise',
        stage: 'hearty',
        cutId: 'brunoise',
        cutLabel: '2 mm Fine Brunoise',
        patternKey: 'brunoise',
        shapeKey: 'carrot',
        targetMm: '2 × 2 × 2 mm',
        bladeAngleDeg: 90,
        knife: 'Nakiri / 8" Chef’s',
        motion: 'Plank → Matchstick → Cross-dice',
        whyThisCut:
          'Tiny 2 mm cubes heat all the way to the center in 4 minutes of frying, distribute sweet crunch into every bite, and never poke sharp corners through lumpia wrappers.',
        avoidMistake:
          'Grating the carrot instead of dicing — shredded carrot dumps water into the pork filling and makes wrappers soggy.',
        chefCue: 'Always shave a thin flat slice off one side first so the round carrot cannot roll.',
        steps: [
          {
            label: 'Square off & baton',
            instruction: 'Cut into 5 cm lengths and shave one thin flat base so it sits dead-still.',
            clawCue: 'Firm claw anchoring cylinder.',
          },
          {
            label: 'Slice 2 mm planks',
            instruction: 'Slice lengthwise into thin, even 2 mm slabs; stack 3 planks max.',
            clawCue: 'Keep stacked slabs tightly aligned.',
          },
          {
            label: 'Cut 2 mm matchsticks',
            instruction: 'Slice stacked planks lengthwise into crisp 2 mm julienne sticks.',
            clawCue: 'Pinch stack from sides so outer strips do not splay.',
          },
          {
            label: 'Rotate 90° & brunoise',
            instruction: 'Turn sticks 90° and tap-cut cleanly every 2 mm into uniform jewels.',
            clawCue: 'Rock tip lightly; blade stays below knuckles.',
          },
        ],
      },
      {
        id: 'lumpia-garlic',
        produceId: 'garlic',
        name: 'Garlic',
        quantityNote: '6 cloves, fine mince',
        stage: 'aromatics',
        cutId: 'mince-crush',
        cutLabel: 'Fine 1.5 mm Mince',
        patternKey: 'mince-crush',
        shapeKey: 'garlic',
        targetMm: '1.5 mm fine',
        bladeAngleDeg: 90,
        knife: '8" Chef’s',
        motion: 'Thin slice + controlled rock-chop',
        whyThisCut:
          'Unlike braised Adobo, lumpia filling cooks rapidly inside sealed meat — a clean fine mince perfumes every gram of pork without leaving harsh raw garlic pockets.',
        avoidMistake:
          'Chopping until turned into wet paste — over-mashed garlic turns acrid and sticky.',
        chefCue: 'Slice cloves thin first before rocking; it halves your chopping time and keeps edges crisp.',
        steps: [
          {
            label: 'Peel & flatten base',
            instruction: 'Lightly press clove just enough to crack peel; trim hard base.',
            clawCue: 'Hold clove gently on flat side.',
          },
          {
            label: 'Slice 1 mm sheets',
            instruction: 'Shave clove lengthwise into paper-thin sheets.',
            clawCue: 'Fingertips curled tightly inward.',
          },
          {
            label: 'Stack & cross-slice',
            instruction: 'Gather thin sheets and cut fine strips.',
            clawCue: 'Use knuckle guide on front third of blade.',
          },
          {
            label: 'Controlled rock finish',
            instruction: 'Anchor tip with flat palm and rock cleanly to 1.5 mm confetti.',
            clawCue: 'Stop while pieces still look dry and distinct.',
          },
        ],
      },
      {
        id: 'lumpia-scallion',
        produceId: 'scallion',
        name: 'Scallion',
        quantityNote: '4 stalks, finely sliced rings',
        stage: 'delicate',
        cutId: 'chiffonade',
        cutLabel: '2 mm Fine Rings',
        patternKey: 'paysanne-rounds',
        shapeKey: 'scallion',
        targetMm: '2 mm crisp rings',
        bladeAngleDeg: 90,
        knife: 'Nakiri / Santoku',
        motion: 'Forward push-cut',
        whyThisCut:
          'Dry, crisp 2 mm rings fold invisibly into ground pork without weeping green juice that loosens the filling emulsion.',
        avoidMistake:
          'Hacking straight up-and-down — crushes moisture out of the scallion tubes.',
        chefCue: 'Push the blade forward AND down at once so it slices like a razor.',
        steps: [
          {
            label: 'Bundle & align',
            instruction: 'Wash, pat completely dry, and bundle 4 stalks parallel.',
            clawCue: 'Clamp bundle firmly to maple surface.',
          },
          {
            label: 'Trim root fibers',
            instruction: 'Take off only the white root tip, keeping sweet white bases.',
            clawCue: 'Keep thumb parked behind fingertips.',
          },
          {
            label: 'Push-cut 2 mm rings',
            instruction: 'Glide forward in micro-steps down whites and crisp greens.',
            clawCue: 'Let blade side kiss middle knuckle.',
          },
          {
            label: 'Check dryness',
            instruction: 'Rings should stay dry and separate, ready to fold into pork.',
            clawCue: 'Transfer with flat bench scraper.',
          },
        ],
      },
    ],
  },

  // ===================== JAPANESE =====================
  {
    id: 'tonkatsu-cabbage-slaw',
    name: 'Tonkatsu & Cabbage Slaw',
    localSubtitle: 'Kyabetsu Sengiri & Fresh Lemon',
    cuisine: 'japanese',
    heatMethod: 'Raw crisp garnish alongside hot fried pork cutlet',
    textureGoal:
      'Cloud-like, feather-light cabbage threads that chill crisp in ice water and cut through rich fried tonkatsu.',
    recommendedKnives: ['Nakiri', 'Santoku (180 mm)'],
    difficulty: 'Precision',
    prepMinutes: 10,
    summary:
      'Great tonkatsu shops judge apprentices on their cabbage sengiri. Slicing across the main rib fibers at under 1.5 mm turns sturdy cabbage into airy ribbons that cling to sesame dressing.',
    ingredients: [
      {
        id: 'tonkatsu-cabbage',
        produceId: 'cabbage',
        name: 'Green Cabbage',
        quantityNote: '¼ head, core removed',
        stage: 'hearty',
        cutId: 'sengiri',
        cutLabel: 'Sengiri Hairline Shred',
        patternKey: 'sengiri',
        shapeKey: 'cabbage',
        targetMm: '1–1.5 mm threads',
        bladeAngleDeg: 90,
        knife: 'Nakiri',
        motion: 'Continuous forward push-cut',
        whyThisCut:
          'Cutting perpendicular to the tough leaf veins at 1 mm releases natural sweetness and traps air so the slaw feels fluffy instead of tough and waxy.',
        avoidMistake:
          'Leaving thick central leaf ribs inside the stack — creates clunky chewy rods mixed into delicate threads.',
        chefCue: 'Peel 4–5 outer leaves, shave the thick central rib flush, stack and flatten before slicing.',
        steps: [
          {
            label: 'Quarter & core',
            instruction: 'Halve and quarter the head, then angle-cut out the solid white wedge core.',
            clawCue: 'Anchor dome securely against board.',
          },
          {
            label: 'Flatten leaf layers',
            instruction: 'Separate 5–6 leaves, shave thick ribs flush, stack and roll gently flat.',
            clawCue: 'Press stack softly with palm to eliminate air gaps.',
          },
          {
            label: 'Shave 1 mm sengiri',
            instruction: 'Push blade forward and down in hairline 1 mm increments across leaf veins.',
            clawCue: 'Knuckle face stays glued to blade side for exact 1 mm control.',
          },
          {
            label: 'Ice-bath crisp',
            instruction: 'Plunge threads in ice water for 3 minutes, then spin bone-dry.',
            clawCue: 'Fluff gently with fingertips before plating.',
          },
        ],
      },
      {
        id: 'tonkatsu-lemon',
        produceId: 'strawberry-citrus',
        name: 'Lemon Wedge',
        quantityNote: '1 lemon, seeded & notched',
        stage: 'delicate',
        cutId: 'wedges',
        cutLabel: 'Clean-Squeeze Citrus Wedges',
        patternKey: 'wedges',
        shapeKey: 'lemon',
        targetMm: '6 even wedges',
        bladeAngleDeg: 90,
        knife: 'Utility / Chef’s',
        motion: 'Clean slicing stroke',
        whyThisCut:
          'Trimming the inner white pith membrane opens the juice vesicles directly so a light two-finger squeeze sprays bright mist over tonkatsu without stray seeds.',
        avoidMistake:
          'Slicing citrus crosswise into wheels — almost impossible to squeeze neatly at the table.',
        chefCue: 'Slice off the thin inner white spine of each wedge to flick out seeds in one motion.',
        steps: [
          {
            label: 'Trim poles slightly',
            instruction: 'Take a 3 mm sliver off stem and blossom tips if needed.',
            clawCue: 'Hold citrus by its equator.',
          },
          {
            label: 'Halve lengthwise',
            instruction: 'Cut cleanly pole-to-pole down the central pith axis.',
            clawCue: 'Keep fingers well clear of the tip.',
          },
          {
            label: 'Cut into thirds',
            instruction: 'Lay each half flat and slice into 3 neat radial wedges.',
            clawCue: 'Use steady draw stroke through waxy peel.',
          },
          {
            label: 'Trim inner pith',
            instruction: 'Shave the inner white pith ridge off each wedge to expose juice cells.',
            clawCue: 'Flick out visible seeds with knife tip.',
          },
        ],
      },
    ],
  },
  {
    id: 'nikujaga-stew',
    name: 'Nikujaga Simmered Stew',
    localSubtitle: 'Dashi-Soy Braised Beef, Carrot & Potato',
    cuisine: 'japanese',
    heatMethod: 'Gentle otoshibuta drop-lid simmer (25 min)',
    textureGoal:
      'Velvety roots saturated in sweet dashi with zero ragged edges or cloudy broken starch.',
    recommendedKnives: ['Santoku', 'Nakiri'],
    difficulty: 'Intermediate',
    prepMinutes: 14,
    summary:
      'Japanese simmering celebrates rangiri (oblique roll-cutting) on carrots and mentori (edge-beveling) on potatoes so every chunk absorbs dashi quickly without crumbling against its neighbors.',
    ingredients: [
      {
        id: 'nikujaga-carrot',
        produceId: 'carrot',
        name: 'Carrot',
        quantityNote: '2 medium, peeled',
        stage: 'hearty',
        cutId: 'rangiri',
        cutLabel: 'Rangiri (Oblique Roll-Cut)',
        patternKey: 'rangiri',
        shapeKey: 'carrot',
        targetMm: '22–26 mm facets',
        bladeAngleDeg: 45,
        knife: 'Santoku / Nakiri',
        motion: '45° cut → roll 90° → repeat',
        whyThisCut:
          'Rolling the carrot 90° between 45° diagonal strokes creates irregular multi-faceted chunks with maximum surface area, letting sweet soy-dashi penetrate fast without sharp fragile tips.',
        avoidMistake:
          'Cutting flat cylindrical rounds — they expose less cell area and take noticeably longer to absorb seasoning.',
        chefCue: 'Cut at 45°, roll a quarter turn toward you, advance 2 cm, and repeat in a steady rhythm.',
        steps: [
          {
            label: 'Peel & tip-trim',
            instruction: 'Peel carrot clean and make an initial 45° diagonal cut off the narrow tip.',
            clawCue: 'Hold carrot body firmly with tucked fingertips.',
          },
          {
            label: 'Roll 90° toward you',
            instruction: 'Rotate the carrot a quarter-turn along its axis so the angled cut faces sideward.',
            clawCue: 'Roll smoothly with thumb and curled fingers.',
          },
          {
            label: 'Repeat 45° stroke',
            instruction: 'Slice at 45° again 2 cm back to release a faceted triangular chunk.',
            clawCue: 'Blade angle stays constant; only the carrot rotates.',
          },
          {
            label: 'Match chunk mass',
            instruction: 'Advance slightly less at the thick root end so all chunks share equal weight.',
            clawCue: 'Inspect pieces for uniform bite-sized volume.',
          },
        ],
      },
      {
        id: 'nikujaga-potato',
        produceId: 'daikon',
        name: 'Yukon Gold Potato',
        quantityNote: '3 medium, peeled & beveled',
        stage: 'hearty',
        cutId: 'wedges',
        cutLabel: 'Mentori Beveled Chunks',
        patternKey: 'rangiri',
        shapeKey: 'potato',
        targetMm: '30 mm chunks',
        bladeAngleDeg: 45,
        knife: 'Santoku & Paring',
        motion: 'Quarter + edge bevel',
        whyThisCut:
          'Sharp 90° potato corners crumble during simmering and cloud the dashi broth. Rounding edges off slightly (mentori) keeps every chunk gleaming and intact.',
        avoidMistake:
          'Dicing potatoes too small — they disintegrate into mashed slurry before the beef relaxes.',
        chefCue: 'A 2 mm chamfer off the sharpest edges takes 20 seconds and transforms stew clarity.',
        steps: [
          {
            label: 'Halve & quarter',
            instruction: 'Split peeled potatoes into substantial 30 mm stew quarters.',
            clawCue: 'Set flat cut side on board before quartering.',
          },
          {
            label: 'Inspect sharp ridges',
            instruction: 'Locate the sharp 90° ridges where cut faces meet.',
            clawCue: 'Switch to paring knife or light heel work.',
          },
          {
            label: 'Chamfer edges (Mentori)',
            instruction: 'Shave a subtle 2 mm bevel along sharp corners so chunks glide cleanly.',
            clawCue: 'Move blade away or controlled thumb-paring grip.',
          },
          {
            label: 'Brief starch rinse',
            instruction: 'Rinse chunks once in cold water to wash surface starch before braising.',
            clawCue: 'Drain dry before hitting hot oil.',
          },
        ],
      },
      {
        id: 'nikujaga-onion',
        produceId: 'onion',
        name: 'Yellow Onion',
        quantityNote: '1 large, thick wedges',
        stage: 'aromatics',
        cutId: 'wedges',
        cutLabel: '15 mm Kushigiri Wedges',
        patternKey: 'wedges',
        shapeKey: 'onion',
        targetMm: '15 mm wedges',
        bladeAngleDeg: 90,
        knife: 'Santoku',
        motion: 'Radial push-cut',
        whyThisCut:
          'Wedges cut along the onion’s vertical grain soften into silky, sweet arcs that stay whole alongside the sliced beef.',
        avoidMistake:
          'Slicing crosswise into rings — cross-cut rings fall limp and mushy in dashi.',
        chefCue: 'Cut cleanly toward the center hub like slicing a melon.',
        steps: [
          {
            label: 'Halve pole-to-pole',
            instruction: 'Trim stem and root scar lightly, halve cleanly from pole to pole.',
            clawCue: 'Bridge grip over curved sides.',
          },
          {
            label: 'Remove tough core V',
            instruction: 'Trim only the dense inner root knot while keeping petals aligned.',
            clawCue: 'Anchor half flat on board.',
          },
          {
            label: 'Radial 15 mm cuts',
            instruction: 'Cut each half radially into 6 even wedges (kushigiri).',
            clawCue: 'Tilt blade progressively toward center hub.',
          },
          {
            label: 'Keep wedges grouped',
            instruction: 'Separate gently in the pot once softened.',
            clawCue: 'Layer over beef before adding dashi.',
          },
        ],
      },
    ],
  },
  {
    id: 'japanese-fruit-sando',
    name: 'Japanese Fruit Sando',
    localSubtitle: 'Chilled Whipped Cream & Cross-Section Fruit',
    cuisine: 'japanese',
    heatMethod: 'Chilled assembly (zero heat — pure knife architecture)',
    textureGoal:
      'Clean floral cross-section reveal when bisecting the sandwich, with zero smeared cream or crushed berries.',
    recommendedKnives: ['Long Sharp Chef’s / Sujihiki', 'Paring Knife'],
    difficulty: 'Intermediate',
    prepMinutes: 12,
    summary:
      'A fruit sando is pure geometry: you map the final diagonal slice BEFORE placing fruit on shokupan bread, aligning strawberry tips and kiwi cores along the cut axis.',
    ingredients: [
      {
        id: 'sando-strawberry',
        produceId: 'strawberry-citrus',
        name: 'Whole Strawberries',
        quantityNote: '5 firm, symmetrical berries',
        stage: 'delicate',
        cutId: 'cheek-cube',
        cutLabel: 'Flush Hull & Axis Alignment',
        patternKey: 'cross-section-sando',
        shapeKey: 'strawberry',
        targetMm: 'Whole · bisect along 45°',
        bladeAngleDeg: 90,
        knife: 'Paring & Long Slicer',
        motion: 'Clean hull + chilled draw-cut',
        whyThisCut:
          'Trimming the calyx flush lets strawberries sit upright and tight in whipped cream; aligning tips along the diagonal guarantees full heart-shaped cross-sections when sliced.',
        avoidMistake:
          'Sawing back and forth through a warm sandwich — drags red berry juice across stark white cream.',
        chefCue: 'Chill wrapped sandwich 30 min, warm blade in hot water, wipe bone-dry, and slice in ONE steady draw.',
        steps: [
          {
            label: 'Flush-trim green hull',
            instruction: 'Trim leafy stem flat at the shoulder so berries sit steady.',
            clawCue: 'Pinch gently by firm cheeks.',
          },
          {
            label: 'Dry completely',
            instruction: 'Blot berries dry on towel so cream grips instead of slipping.',
            clawCue: 'Never press or bruise tender tips.',
          },
          {
            label: 'Map 45° diagonal axis',
            instruction: 'Arrange berries with tips pointing straight along the planned diagonal cut.',
            clawCue: 'Mark cut direction lightly on plastic wrap.',
          },
          {
            label: 'Single warm-blade draw',
            instruction: 'Pull chilled blade heel-to-tip in one decisive pass; wipe clean between cuts.',
            clawCue: 'Lightly stabilize bread edge without compressing.',
          },
        ],
      },
      {
        id: 'sando-kiwi',
        produceId: 'mango',
        name: 'Whole Peeled Kiwi',
        quantityNote: '1 firm ripe kiwi, peeled whole',
        stage: 'delicate',
        cutId: 'paysanne-rounds',
        cutLabel: 'Whole Equator Orientation',
        patternKey: 'cross-section-sando',
        shapeKey: 'kiwi',
        targetMm: 'Whole · transverse reveal',
        bladeAngleDeg: 90,
        knife: 'Paring Knife',
        motion: 'Curved skin-peel + single bisect',
        whyThisCut:
          'Keeping the kiwi whole and orienting its stem-to-blossom axis perpendicular to your final sandwich cut reveals the iconic emerald starburst ring.',
        avoidMistake:
          'Cutting kiwi lengthwise along the core — produces a dull white streak instead of the radial seed starburst.',
        chefCue: 'Peel thin with a sharp paring knife rather than a thick spoon scoop so edges stay crisp.',
        steps: [
          {
            label: 'Trim both poles flat',
            instruction: 'Slice 4 mm off stem and blossom ends so kiwi stands upright.',
            clawCue: 'Firm upright pinch.',
          },
          {
            label: 'Curve-peel skin',
            instruction: 'Follow the curve downward with a sharp blade, trimming just beneath fuzz.',
            clawCue: 'Rotate fruit steadily with non-dominant fingers.',
          },
          {
            label: 'Orient across cut line',
            instruction: 'Lay kiwi perpendicular to the final diagonal cut so the blade bisects its equator.',
            clawCue: 'Anchor snugly inside whipped cream.',
          },
          {
            label: 'Reveal starburst',
            instruction: 'One confident chilled slice exposes crisp black seeds radiating from center.',
            clawCue: 'Wipe blade pristine before second slice.',
          },
        ],
      },
    ],
  },

  // ===================== FRENCH =====================
  {
    id: 'french-onion-soup',
    name: 'Classic French Onion Soup',
    localSubtitle: 'Soupe à l’Oignon Gratinée',
    cuisine: 'french',
    heatMethod: 'Low-slow dry sweat & caramelization (45–55 min)',
    textureGoal:
      'Deep mahogany, jammy onion ribbons that stay silky and whole instead of collapsing into baby-food mush.',
    recommendedKnives: ['8" French Chef’s Knife'],
    difficulty: 'Intermediate',
    prepMinutes: 15,
    summary:
      'French onion soup is the ultimate lesson in plant grain. Slicing onions pole-to-pole (with the grain) preserves longitudinal cell fibers so they endure 50 minutes of sweating and beef stock simmering.',
    ingredients: [
      {
        id: 'fos-onion',
        produceId: 'onion',
        name: 'Yellow Onions',
        quantityNote: '4 large (1.2 kg), radial pole-to-pole',
        stage: 'aromatics',
        cutId: 'pole-to-pole',
        cutLabel: 'Pole-to-Pole Émincé (3 mm)',
        patternKey: 'pole-to-pole',
        shapeKey: 'onion',
        targetMm: '3 mm uniform strips',
        bladeAngleDeg: 90,
        knife: '8" French Chef’s',
        motion: 'Radial push-cut along grain',
        whyThisCut:
          'Slicing WITH the vertical fibers (stem to root) ruptures far fewer sulfur cells and keeps structural strands intact through 50 minutes of caramelization — yielding distinct silky ribbons instead of grey paste.',
        avoidMistake:
          'Slicing across the equator into half-moons — severing every fiber causes onions to dump water early and collapse into mush.',
        chefCue: 'Tilt your knife progressively as you cross the dome, radiating inward like wheel spokes.',
        steps: [
          {
            label: 'Trim poles & halve',
            instruction: 'Trim stem and root ends thinly, halve pole-to-pole, and peel papery skin.',
            clawCue: 'Flat face down; never cut a rolling round onion.',
          },
          {
            label: 'Notch root core',
            instruction: 'Cut a tiny V-notch to remove only the woody root cone.',
            clawCue: 'Keep outer layers stacked cleanly.',
          },
          {
            label: 'Slice pole-to-pole',
            instruction: 'Slice 3 mm strips following the visible stem-to-root veins, angling radially.',
            clawCue: 'Knuckles guide consistent 3 mm thickness.',
          },
          {
            label: 'Flip end-piece flat',
            instruction: 'When the final quarter grows tall and tippy, lay it flat to finish safely.',
            clawCue: 'Zero rushed cuts on the last slippery piece.',
          },
        ],
      },
      {
        id: 'fos-garlic',
        produceId: 'garlic',
        name: 'Garlic',
        quantityNote: '3 cloves, fine brunoise mince',
        stage: 'aromatics',
        cutId: 'mince-crush',
        cutLabel: 'Late-Stage Fine Mince',
        patternKey: 'mince-crush',
        shapeKey: 'garlic',
        targetMm: '2 mm mince',
        bladeAngleDeg: 90,
        knife: '8" French Chef’s',
        motion: 'Thin slice + gentle rock',
        whyThisCut:
          'Added only in the final 60 seconds before deglazing with dry white wine, finely minced garlic perfumes the fond without risking bitterness.',
        avoidMistake:
          'Adding minced garlic at minute 1 with the onions — it burns black long before onions turn amber.',
        chefCue: 'Keep cut pieces uniform so they bloom simultaneously in hot butter.',
        steps: [
          {
            label: 'Peel & trim base',
            instruction: 'Press gently with flat blade to slip skins off; trim dry root base.',
            clawCue: 'Blade edge always angled away from palm.',
          },
          {
            label: 'Thin lengthwise slices',
            instruction: 'Slice cloves into 1.5 mm lengthwise sheets.',
            clawCue: 'Tuck fingertips tightly on narrow clove.',
          },
          {
            label: 'Cross-cut strips',
            instruction: 'Stack sheets and slice into fine 2 mm sticks.',
            clawCue: 'Slow, deliberate tip control.',
          },
          {
            label: 'Finish to 2 mm dice',
            instruction: 'Turn 90° and finish into neat uniform 2 mm cubes.',
            clawCue: 'Stage separate from onions until deglaze.',
          },
        ],
      },
    ],
  },
  {
    id: 'ratatouille-confit-byaldi',
    name: 'Ratatouille Confit Byaldi',
    localSubtitle: 'Shingled 2 mm Vegetable Rounds over Piperade',
    cuisine: 'french',
    heatMethod: 'Covered parchment oven confit at 140°C (90 min)',
    textureGoal:
      'Silky, translucent shingled coins that hold exact geometry atop a sweet bell-pepper piperade.',
    recommendedKnives: ['Nakiri', '8" Chef’s Knife (or Mandoline)'],
    difficulty: 'Precision',
    prepMinutes: 22,
    summary:
      'Every millimeter matters in Confit Byaldi: zucchini, Japanese eggplant, and Roma tomatoes must match in both diameter and 2 mm thickness so the whole spiral cooks evenly.',
    ingredients: [
      {
        id: 'ratatouille-pepper',
        produceId: 'bell-pepper',
        name: 'Red Bell Pepper (Piperade)',
        quantityNote: '1 large, skinned & 3 mm brunoise',
        stage: 'aromatics',
        cutId: 'brunoise',
        cutLabel: '3 mm Flat-Wall Brunoise',
        patternKey: 'brunoise',
        shapeKey: 'bell-pepper',
        targetMm: '3 × 3 mm',
        bladeAngleDeg: 90,
        knife: '8" Chef’s',
        motion: 'Lobe-off → inner-side-up julienne → dice',
        whyThisCut:
          'Slicing bell pepper flesh-side UP lets the edge bite soft interior pulp instead of skating off the waxy outer skin — yielding clean 3 mm squares that melt smoothly into piperade.',
        avoidMistake:
          'Cutting glossy skin-side up — blades easily slip off slick pepper skin toward fingertips.',
        chefCue: 'Stand the pepper upright and slice straight down around the seed core in 4 clean flat panels.',
        steps: [
          {
            label: 'Panel around core',
            instruction: 'Stand pepper upright and slice straight down the 4 curved lobes around seeds.',
            clawCue: 'Hold top stem with fingers well above blade path.',
          },
          {
            label: 'Trim white ribs',
            instruction: 'Lay each panel flat skin-side DOWN and shave away bitter white pith.',
            clawCue: 'Glide knife horizontally parallel to board.',
          },
          {
            label: 'Cut 3 mm strips',
            instruction: 'Keep skin-side down and slice crisp 3 mm lengthwise strips.',
            clawCue: 'Fingertips curled back; blade slides cleanly.',
          },
          {
            label: 'Cross-dice 3 mm',
            instruction: 'Gather strips tight, turn 90°, and dice cleanly into 3 mm squares.',
            clawCue: 'Consistent tap-push motion.',
          },
        ],
      },
      {
        id: 'ratatouille-zucchini',
        produceId: 'carrot',
        name: 'Slim Zucchini',
        quantityNote: '2 slim (45 mm diameter), 2 mm rounds',
        stage: 'hearty',
        cutId: 'paysanne-rounds',
        cutLabel: '2 mm Uniform Rounds',
        patternKey: 'paysanne-rounds',
        shapeKey: 'zucchini',
        targetMm: '2 mm coins',
        bladeAngleDeg: 90,
        knife: 'Nakiri / Sharp Chef’s',
        motion: 'Straight push-cut',
        whyThisCut:
          'Thin 2 mm rounds overlap like roof shingles, exchanging olive oil and herb moisture rapidly so zucchini turns jammy without weeping pools of water.',
        avoidMistake:
          'Cutting wedge-shaped uneven coins (thin on one side, thick on the other) — thin sides scorch while thick sides stay crisp.',
        chefCue: 'Keep the blade strictly vertical at 90° to the maple surface on every single pass.',
        steps: [
          {
            label: 'Select matching girth',
            instruction: 'Pick zucchini roughly matching your Roma tomato and eggplant diameter.',
            clawCue: 'Trim stem and blossom tips cleanly.',
          },
          {
            label: 'Anchor with claw',
            instruction: 'Pinch cylinder firmly with thumb and pinkie while middle knuckle guides blade.',
            clawCue: 'Keep blade flat kissed against knuckle.',
          },
          {
            label: 'Slice true 2 mm coins',
            instruction: 'Push straight down and forward in exact 2 mm intervals.',
            clawCue: 'Zero wrist tilt — maintain 90° vertical.',
          },
          {
            label: 'Stack for shingling',
            instruction: 'Keep coins stacked neatly so assembly over piperade flies fast.',
            clawCue: 'Check uniformity against a coin stack.',
          },
        ],
      },
      {
        id: 'ratatouille-tomato',
        produceId: 'tomato',
        name: 'Firm Roma Tomato',
        quantityNote: '3 firm, matched girth, 2 mm rounds',
        stage: 'delicate',
        cutId: 'paysanne-rounds',
        cutLabel: '2 mm Draw-Cut Rounds',
        patternKey: 'paysanne-rounds',
        shapeKey: 'tomato',
        targetMm: '2 mm coins',
        bladeAngleDeg: 90,
        knife: 'Razor Chef’s or Serrated',
        motion: 'Weightless slicing draw-cut',
        whyThisCut:
          'Firm Roma tomatoes have thick outer walls and minimal seed gel, holding clean 2 mm discs that caramelize slightly at their exposed upper rim.',
        avoidMistake:
          'Using overripe watery beefsteak tomatoes — they collapse into sloppy rings.',
        chefCue: 'Let blade sharpness do 100% of the work with a long gliding stroke from heel to tip.',
        steps: [
          {
            label: 'Remove tiny stem scar',
            instruction: 'Trim 3 mm off stem end to start clean.',
            clawCue: 'Feather-light fingertip grip.',
          },
          {
            label: 'Score skin on draw',
            instruction: 'Pull blade lightly across taut skin before lowering cleanly through flesh.',
            clawCue: 'Never press downward on ripe tomato.',
          },
          {
            label: 'Slice 2 mm discs',
            instruction: 'Maintain steady 2 mm rhythm matching zucchini coins.',
            clawCue: 'Wipe blade once if seeds cling.',
          },
          {
            label: 'Shingle alternating',
            instruction: 'Alternate tomato, zucchini, and eggplant tightly in concentric rings.',
            clawCue: 'Brush lightly with thyme oil.',
          },
        ],
      },
    ],
  },

  // ===================== MEXICAN =====================
  {
    id: 'pico-de-gallo',
    name: 'Pico de Gallo',
    localSubtitle: 'Fresh De-Seeded Salsa Cruda',
    cuisine: 'mexican',
    heatMethod: 'Raw cold maceration in lime & salt (10 min)',
    textureGoal:
      'Crisp, dry, scoopable confetti of tomato, sharp white onion, fiery jalapeño, and bright cilantro — never soupy.',
    recommendedKnives: ['8" Chef’s Knife', 'Paring Knife'],
    difficulty: 'Intermediate',
    prepMinutes: 12,
    summary:
      'Great pico de gallo stays crisp on a tortilla chip instead of flooding the bowl. That depends entirely on removing tomato seed gel and cleanly cross-dicing onion against the grain.',
    ingredients: [
      {
        id: 'pico-onion',
        produceId: 'onion',
        name: 'White Onion',
        quantityNote: '½ medium, fine cross-grain dice',
        stage: 'aromatics',
        cutId: 'brunoise',
        cutLabel: '4 mm Fine Dice (Against Grain)',
        patternKey: 'brunoise',
        shapeKey: 'onion',
        targetMm: '4 × 4 mm',
        bladeAngleDeg: 90,
        knife: '8" Chef’s',
        motion: 'Radial vertical cuts → cross-dice',
        whyThisCut:
          'Cutting clean 4 mm cubes against the grain distributes bright raw onion bite evenly into every spoonful without overwhelming any bite; a 30-second cold rinse tames harsh sulfur.',
        avoidMistake:
          'Making jagged, bruised chops with a dull knife — releases bitter eye-watering thiosulfinates.',
        chefCue: 'Keep the root intact while making radial vertical cuts so the onion acts as its own clamp.',
        steps: [
          {
            label: 'Halve through root',
            instruction: 'Trim stem tip, halve through root, peel, and lay flat cut-side down.',
            clawCue: 'Root stays intact away from your knife hand.',
          },
          {
            label: 'Radial vertical cuts',
            instruction: 'Slice 4 mm radial cuts toward the core, stopping 1 cm shy of the root.',
            clawCue: 'Pinch onion sides safely behind the cut zone.',
          },
          {
            label: 'Cross-cut 4 mm dice',
            instruction: 'Slice straight across the equator every 4 mm to release clean cubes.',
            clawCue: 'Claw grips the intact root rear tightly.',
          },
          {
            label: 'Brief cold rinse',
            instruction: 'Optional 20-second cold water rinse & pat dry removes harsh raw bite.',
            clawCue: 'Drain crisp before salting.',
          },
        ],
      },
      {
        id: 'pico-tomato',
        produceId: 'tomato',
        name: 'Roma Tomato',
        quantityNote: '4 firm, seeded concassé dice',
        stage: 'hearty',
        cutId: 'small-dice-concasse',
        cutLabel: '5 mm Seeded Dice',
        patternKey: 'dice-concasse',
        shapeKey: 'tomato',
        targetMm: '5 × 5 mm',
        bladeAngleDeg: 90,
        knife: 'Sharp 8" Chef’s',
        motion: 'Quarter → de-seed → strip → dice',
        whyThisCut:
          'Removing watery seed pockets leaves pure meaty tomato walls that stay dry, vibrant, and firm even after salt draws out moisture.',
        avoidMistake:
          'Dicing whole watery tomatoes with seeds in — turns pico into watery gazpacho within 10 minutes.',
        chefCue: 'Slice strips flesh-side UP (skin down) so the blade bites cleanly without slipping.',
        steps: [
          {
            label: 'Quarter lengthwise',
            instruction: 'Cut each Roma tomato into 4 neat lengthwise boats.',
            clawCue: 'Light draw stroke; zero downward crushing.',
          },
          {
            label: 'Scoop out seed gel',
            instruction: 'Run blade or thumb cleanly beneath seed ribs to remove wet gel.',
            clawCue: 'Save seed gel for soups or rice stock!',
          },
          {
            label: 'Slice 5 mm strips',
            instruction: 'Lay de-seeded petals skin-side DOWN and slice 5 mm strips.',
            clawCue: 'Knuckles guide width smoothly.',
          },
          {
            label: 'Turn 90° & dice 5 mm',
            instruction: 'Rotate strips together and cut crisp 5 mm tomato cubes.',
            clawCue: 'Clean single pass prevents mushy edges.',
          },
        ],
      },
      {
        id: 'pico-jalapeno',
        produceId: 'bell-pepper',
        name: 'Jalapeño Chile',
        quantityNote: '1–2 fresh, pith removed',
        stage: 'aromatics',
        cutId: 'brunoise',
        cutLabel: '2 mm Pith-Free Brunoise',
        patternKey: 'brunoise',
        shapeKey: 'jalapeno',
        targetMm: '2 × 2 mm',
        bladeAngleDeg: 90,
        knife: 'Paring / Chef’s',
        motion: 'Halve → rib out → strip → mince',
        whyThisCut:
          'Capsaicin concentrates in the pale inner placenta ribs, not the flesh. Trimming ribs and micro-dicing to 2 mm yields controlled, fragrant green heat in every chip.',
        avoidMistake:
          'Leaving chunky 8 mm chile slabs — one guest gets zero spice while the next gets ambushed.',
        chefCue: 'Always cut waxy chiles skin-side DOWN so the tip bites soft interior flesh first.',
        steps: [
          {
            label: 'Trim stem & halve',
            instruction: 'Cut stem off and bisect lengthwise cleanly.',
            clawCue: 'Keep fingers away from cut seeds; wash hands after.',
          },
          {
            label: 'Shave white pith ribs',
            instruction: 'Slide knife parallel to wall to remove pale ribs and seeds.',
            clawCue: 'Pinch outer stem tip only.',
          },
          {
            label: 'Slice 2 mm strips',
            instruction: 'Flatten halves skin-side DOWN and cut hairline 2 mm strips.',
            clawCue: 'Controlled forward push stroke.',
          },
          {
            label: 'Cross-dice 2 mm',
            instruction: 'Gather strips tight and dice into 2 mm emerald confetti.',
            clawCue: 'Sweep directly with blade spine, never fingertips.',
          },
        ],
      },
      {
        id: 'pico-cilantro',
        produceId: 'basil-herbs',
        name: 'Fresh Cilantro',
        quantityNote: '½ bunch, tender stems included',
        stage: 'delicate',
        cutId: 'chiffonade',
        cutLabel: 'Single-Pass Rough Chop',
        patternKey: 'chiffonade',
        shapeKey: 'cilantro',
        targetMm: '4–5 mm fresh leaves',
        bladeAngleDeg: 90,
        knife: 'Sharp 8" Chef’s',
        motion: 'Single gliding slice — no re-chopping',
        whyThisCut:
          'Cilantro’s tender upper stems hold massive citrusy aroma. Rolling leaves tightly and making ONE crisp pass prevents black bruised pulp and green stains on the board.',
        avoidMistake:
          'Rock-chopping back and forth 20 times — crushes aromatic oils straight onto the wood instead of into your salsa.',
        chefCue: 'Wash and spin cilantro completely dry first; wet herbs stick and bruise.',
        steps: [
          {
            label: 'Dry & align bunch',
            instruction: 'Keep tender top stems attached; trim only woody lower 3 cm.',
            clawCue: 'Pat bone-dry on kitchen towel.',
          },
          {
            label: 'Tuck into tight roll',
            instruction: 'Fold leaves inward into a compact cigar bundle.',
            clawCue: 'Compact claw holds bundle tight without crushing.',
          },
          {
            label: 'Single forward pass',
            instruction: 'Glide forward cleanly in 4 mm intervals from tip to stem.',
            clawCue: 'Long slicing draw rather than downward chopping.',
          },
          {
            label: 'Stop on first pass',
            instruction: 'Resist re-chopping; dry, airy leaves brighten the entire bowl.',
            clawCue: 'Fold gently into pico just before serving.',
          },
        ],
      },
    ],
  },
  {
    id: 'mango-lime-ceviche',
    name: 'Mango Lime Ceviche',
    localSubtitle: 'Cheek-Cubed Mango, Red Onion Plumas & Avocado',
    cuisine: 'mexican',
    heatMethod: 'Cold lime-acid cure (12–15 min)',
    textureGoal:
      'Jewel-like firm mango cubes, crisp feather-thin red onion plumes that blush pink in lime, and clean intact avocado dice.',
    recommendedKnives: ['8" Chef’s Knife', 'Paring Knife'],
    difficulty: 'Intermediate',
    prepMinutes: 14,
    summary:
      'Stone fruit and raw aromatics demand contrasting geometry: clean 10 mm mango cubes bypass the flat fibrous pit cleanly, while razor-thin red onion plumas lose raw sting in minutes of lime.',
    ingredients: [
      {
        id: 'ceviche-mango',
        produceId: 'mango',
        name: 'Firm-Ripe Mango',
        quantityNote: '1 Ataulfo or Kent, cheek-scored',
        stage: 'delicate',
        cutId: 'cheek-cube',
        cutLabel: 'Cheek Bypass & 10 mm Cubes',
        patternKey: 'cheek-cube',
        shapeKey: 'mango',
        targetMm: '10 × 10 mm cubes',
        bladeAngleDeg: 90,
        knife: '8" Chef’s & Paring',
        motion: 'Off-center cheek slice → grid score',
        whyThisCut:
          'Mangoes hide a flat, wide central pit aligned with the narrow profile. Slicing 6 mm off-center harvests two thick pit-free cheeks you can grid-score cleanly into jewel-like 10 mm cubes.',
        avoidMistake:
          'Trying to halve a mango dead-center like an apple — the blade jams hard into the woody pit.',
        chefCue: 'Stand mango upright with its narrowest edge facing you — the flat pit runs front-to-back.',
        steps: [
          {
            label: 'Locate flat pit axis',
            instruction: 'Stand mango upright with narrow eye facing you; slice 6 mm off-center.',
            clawCue: 'Firm side grip above blade entry.',
          },
          {
            label: 'Release both cheeks',
            instruction: 'Repeat on the opposite side to harvest two thick pit-free cheeks.',
            clawCue: 'Curve slightly if blade touches pit edge.',
          },
          {
            label: 'Score 10 mm grid',
            instruction: 'Hold cheek flesh-up on board; score 10 mm grid down TO skin, not through.',
            clawCue: 'Use light paring tip; keep palm flat on board, never under skin.',
          },
          {
            label: 'Invert & shave cubes',
            instruction: 'Pop cheek slightly inside-out and glide knife flush along skin to release clean cubes.',
            clawCue: 'Zero mangled fibers; every cube holds sharp edges.',
          },
        ],
      },
      {
        id: 'ceviche-onion',
        produceId: 'onion',
        name: 'Red Onion',
        quantityNote: '½ small, paper-thin plumas',
        stage: 'aromatics',
        cutId: 'pole-to-pole',
        cutLabel: '1.5 mm Red Onion Plumas',
        patternKey: 'pole-to-pole',
        shapeKey: 'onion',
        targetMm: '1.5 mm feathers',
        bladeAngleDeg: 90,
        knife: 'Sharp 8" Chef’s',
        motion: 'Hairline pole-to-pole push-cut',
        whyThisCut:
          'Slicing paper-thin feathers pole-to-pole lets bright lime juice pickle and turn the onion electric magenta in 5 minutes while preserving delicate snap.',
        avoidMistake:
          'Cutting chunky 5 mm red onion slices — raw pungency overpowers sweet mango and delicate lime.',
        chefCue: 'Keep the blade moving forward across the grain lines at hairline 1.5 mm spacing.',
        steps: [
          {
            label: 'Halve & peel',
            instruction: 'Trim stem, halve through root, peel dry outer magenta layers.',
            clawCue: 'Place flat face firmly on board.',
          },
          {
            label: 'Remove root wedge',
            instruction: 'Trim out dense root knot cleanly so plumas separate freely.',
            clawCue: 'Stabilize outer edge with thumb tucked.',
          },
          {
            label: 'Shave 1.5 mm plumas',
            instruction: 'Slice radially pole-to-pole into translucent 1.5 mm feathers.',
            clawCue: 'Middle knuckle controls wafer-thin spacing.',
          },
          {
            label: 'Soak in cold lime',
            instruction: 'Toss immediately with lime and salt so plumas soften and blush pink.',
            clawCue: 'Crisp snap, zero harsh burn.',
          },
        ],
      },
      {
        id: 'ceviche-avocado',
        produceId: 'mango',
        name: 'Hass Avocado',
        quantityNote: '1 firm-ripe, cubed in skin',
        stage: 'delicate',
        cutId: 'cheek-cube',
        cutLabel: '12 mm In-Skin Dice',
        patternKey: 'cheek-cube',
        shapeKey: 'avocado',
        targetMm: '12 mm cubes',
        bladeAngleDeg: 90,
        knife: 'Chef’s & Spoon',
        motion: 'Orbit pit → in-skin score → spoon lift',
        whyThisCut:
          'Scoring avocado inside its leathery skin eliminates sliding and hand-smearing so creamy 12 mm cubes fold in cleanly at the last second.',
        avoidMistake:
          'Whacking the pit with a chef’s knife while holding the avocado in your palm — one of the most common home kitchen injuries.',
        chefCue: 'Pinch the pit out gently with a spoon or fold the half slightly — keep your palm off the board path.',
        steps: [
          {
            label: 'Orbit around pit',
            instruction: 'Rest avocado on the board and roll it under the blade cleanly around the pit.',
            clawCue: 'Cut on the board, never floating in hand.',
          },
          {
            label: 'Twist & lift pit safely',
            instruction: 'Twist halves apart and scoop the pit cleanly with a sturdy tablespoon.',
            clawCue: 'Zero blade-whacking near palm.',
          },
          {
            label: 'Score 12 mm grid',
            instruction: 'Lay half on board; trace clean 12 mm grid through flesh down to peel.',
            clawCue: 'Use gentle blade tip; do not pierce tough peel.',
          },
          {
            label: 'Spoon-lift intact cubes',
            instruction: 'Glide a curved spoon right inside peel to pop out clean intact dice.',
            clawCue: 'Fold gently into ceviche last.',
          },
        ],
      },
    ],
  },

  // ===================== THAI =====================
  {
    id: 'pad-thai',
    name: 'Pad Thai',
    localSubtitle: 'High-Heat Wok Noodles with Crisp Aromatics',
    cuisine: 'thai',
    heatMethod: 'Blistering wok stir-fry (3–4 min total)',
    textureGoal:
      'Sweet-savory wok-charred rice noodles accented by tender-crisp carrot ribbons and juicy garlic chive batons.',
    recommendedKnives: ['Thai Cleaver / Santoku', '8" Chef’s Knife'],
    difficulty: 'Intermediate',
    prepMinutes: 12,
    summary:
      'Wok cooking happens in seconds, not minutes. Every vegetable must match the slender ribbon profile of rice noodles — julienne carrots, whisper-thin shallots, and bias-cut garlic chives.',
    ingredients: [
      {
        id: 'padthai-shallot',
        produceId: 'onion',
        name: 'Thai Red Shallots',
        quantityNote: '3 shallots, fine 2 mm slices',
        stage: 'aromatics',
        cutId: 'pole-to-pole',
        cutLabel: '2 mm Wok-Ready Slices',
        patternKey: 'pole-to-pole',
        shapeKey: 'shallot',
        targetMm: '2 mm uniform',
        bladeAngleDeg: 90,
        knife: 'Santoku / Chef’s',
        motion: 'Crisp push-cut',
        whyThisCut:
          'Thin, uniform 2 mm shallot slivers fry fragrant in hot wok oil in 25 seconds flat without burning thin wispy tips before thicker pieces soften.',
        avoidMistake:
          'Mixing 1 mm scraps with 5 mm chunks — thin shreds char bitter while thick pieces stay raw.',
        chefCue: 'Separate twin shallot lobes first so every lobe sits flat and stable.',
        steps: [
          {
            label: 'Split twin lobes',
            instruction: 'Peel shallots and separate naturally joined lobes so each lies flat.',
            clawCue: 'Keep root ends trimmed minimally.',
          },
          {
            label: 'Halve lengthwise',
            instruction: 'Cut rounded lobes in half lengthwise to eliminate rolling.',
            clawCue: 'Tight fingertip claw on small aromatic.',
          },
          {
            label: 'Slice even 2 mm strips',
            instruction: 'Advance smoothly pole-to-pole at exact 2 mm intervals.',
            clawCue: 'Use front third of blade for nimble control.',
          },
          {
            label: 'Loosen before wok',
            instruction: 'Fluff slices so they disperse instantly in shimmering oil.',
            clawCue: 'Stage right next to tamarind sauce.',
          },
        ],
      },
      {
        id: 'padthai-carrot',
        produceId: 'carrot',
        name: 'Carrot',
        quantityNote: '1 medium, 3 mm julienne',
        stage: 'hearty',
        cutId: 'julienne',
        cutLabel: '3 mm Matchstick Julienne',
        patternKey: 'julienne',
        shapeKey: 'carrot',
        targetMm: '3 × 3 × 50 mm',
        bladeAngleDeg: 90,
        knife: 'Nakiri / Santoku',
        motion: 'Bias slab → stacked matchsticks',
        whyThisCut:
          'Slender 5 cm matchsticks tangle effortlessly around flat rice noodles and soften to crisp-tender perfection in 45 seconds of high wok heat.',
        avoidMistake:
          'Thick 8 mm carrot coins — they bounce to the bottom of the wok and stay raw and clunky.',
        chefCue: 'Slice long 3 mm oval slabs at a slight diagonal, shingle them flat like cards, and slice straight across into effortless matchsticks.',
        steps: [
          {
            label: 'Cut 5 cm diagonal slabs',
            instruction: 'Slice peeled carrot on a shallow 30° bias into long 3 mm oval planks.',
            clawCue: 'Stabilize carrot; keep wrist level.',
          },
          {
            label: 'Shingle planks flat',
            instruction: 'Overlap 4–5 oval planks like fallen dominoes flat against the board.',
            clawCue: 'Press shingled planks lightly so they do not slide.',
          },
          {
            label: 'Slice 3 mm matchsticks',
            instruction: 'Push-cut cleanly across the shingled row every 3 mm.',
            clawCue: 'Middle knuckle leads exact 3 mm spacing.',
          },
          {
            label: 'Match noodle length',
            instruction: 'Every stick mirrors flat rice noodle geometry for ideal chopsticks pickup.',
            clawCue: 'Keep dry until final wok toss.',
          },
        ],
      },
      {
        id: 'padthai-chives',
        produceId: 'scallion',
        name: 'Garlic Chives (Kuichai)',
        quantityNote: '1 bunch, 4 cm bias batons',
        stage: 'delicate',
        cutId: 'bias',
        cutLabel: '4 cm Diagonal Batons',
        patternKey: 'bias',
        shapeKey: 'chive',
        targetMm: '40 mm · 45° bias',
        bladeAngleDeg: 45,
        knife: 'Santoku / Cleaver',
        motion: 'Clean angled push-cut',
        whyThisCut:
          'Garlic chives carry sweet garlicky sap inside flat blades. Cutting 4 cm bias batons exposes clean ends that perfume the wok steam without wilting into stringy knots.',
        avoidMistake:
          'Mincing garlic chives tiny like European chives — loses the signature crisp emerald batons of street Pad Thai.',
        chefCue: 'Toss half in the final 10 seconds of residual wok heat and serve the rest raw beside lime.',
        steps: [
          {
            label: 'Align flat stems',
            instruction: 'Rinse, dry thoroughly, and align chive stems neatly.',
            clawCue: 'Hold bundle firmly flat against board.',
          },
          {
            label: 'Angle blade 45°',
            instruction: 'Meet the neat bundle at a clean 45° diagonal angle.',
            clawCue: 'Thumb parked strictly behind claw fingers.',
          },
          {
            label: 'Cut 40 mm lengths',
            instruction: 'Slice brisk 4 cm batons down the green stems.',
            clawCue: 'Push forward so crisp edges never bruise.',
          },
          {
            label: 'Split cooked & raw',
            instruction: 'Keep a small handful raw for crisp fresh contrast on the plate.',
            clawCue: 'Add cooked portion off the flame.',
          },
        ],
      },
    ],
  },
  {
    id: 'som-tum-papaya',
    name: 'Som Tum',
    localSubtitle: 'Hand-Hacked Green Papaya Salad',
    cuisine: 'thai',
    heatMethod: 'Raw mortar-pounded salad (zero heat)',
    textureGoal:
      'Irregular, springy green papaya threads with rough edges that trap fish sauce, palm sugar, and lime.',
    recommendedKnives: ['Thin Kiwi Cleaver / Santoku', 'Paring Knife'],
    difficulty: 'Intermediate',
    prepMinutes: 14,
    summary:
      'Authentic Som Tum skips the box grater. Hand-hacking and shaving unripe green papaya creates faceted, irregular ribbons that stay crunchy and soak up mortar-pounded dressing.',
    ingredients: [
      {
        id: 'somtum-papaya',
        produceId: 'daikon',
        name: 'Unripe Green Papaya',
        quantityNote: '½ firm green papaya, peeled',
        stage: 'hearty',
        cutId: 'sengiri',
        cutLabel: 'Hand-Hacked & Shaved Shreds',
        patternKey: 'papaya-shred',
        shapeKey: 'papaya',
        targetMm: '2 × 3 mm faceted shreds',
        bladeAngleDeg: 25,
        knife: 'Light Santoku / Cleaver',
        motion: 'Rapid shallow scoring → thin shave',
        whyThisCut:
          'Scoring lengthwise lines into the papaya surface before shaving thin layers yields crisp, uneven ridges that grip lime-chile dressing far better than slick mandoline strips.',
        avoidMistake:
          'Using a fine cheese grater — shreds papaya into limp wet pulp that drowns the salad.',
        chefCue: 'Place peeled papaya firmly on the cutting board rather than mid-air for controlled, safe scoring and shaving.',
        steps: [
          {
            label: 'Peel & stabilize on board',
            instruction: 'Peel green skin clean, halve lengthwise, scoop seeds, and rest flat on board.',
            clawCue: 'Board-supported method keeps fingers 100% safe.',
          },
          {
            label: 'Score 2 mm lengthwise lines',
            instruction: 'Tap shallow 3 mm-deep parallel incisions down the dome at 2 mm spacing.',
            clawCue: 'Use light rapid wrist taps — blade never enters hand path.',
          },
          {
            label: 'Shave 2 mm ribbons',
            instruction: 'Angle blade shallow at ~25° and shave off the scored surface into crisp threads.',
            clawCue: 'Rotate slowly and repeat score-then-shave.',
          },
          {
            label: 'Ice-chill for snap',
            instruction: 'Chill threads 5 min in ice water, drain dry before light mortar pounding.',
            clawCue: 'Every thread stays crisp and springy.',
          },
        ],
      },
      {
        id: 'somtum-tomato',
        produceId: 'tomato',
        name: 'Cherry Tomatoes',
        quantityNote: '8 firm cherry tomatoes, halved',
        stage: 'delicate',
        cutId: 'wedges',
        cutLabel: 'Clean Equatorial Halves',
        patternKey: 'wedges',
        shapeKey: 'tomato',
        targetMm: 'Clean halves',
        bladeAngleDeg: 90,
        knife: 'Sharp Utility / Chef’s',
        motion: 'Light draw-cut',
        whyThisCut:
          'Halving opens the sweet juice cavity so two gentle pestle taps release fresh tomato liquid straight into the lime-fish-sauce dressing without obliterating the skins.',
        avoidMistake:
          'Crushing whole cherry tomatoes in a mortar — they explode unpredictably across the kitchen.',
        chefCue: 'Halve cleanly through the stem axis so seeds stay cradled until gently bruised.',
        steps: [
          {
            label: 'Align stem-to-blossom',
            instruction: 'Set cherry tomatoes steady on board.',
            clawCue: 'Pinch gently on either side or trap beneath flat palm.',
          },
          {
            label: 'Draw-cut cleanly',
            instruction: 'Glide sharp blade smoothly through skin without pressing.',
            clawCue: 'Keep blade horizontal or straight down.',
          },
          {
            label: 'Check clean halves',
            instruction: 'Juice stays inside walls until mortar mixing.',
            clawCue: 'Add late during pounding.',
          },
          {
            label: 'Gentle bruise only',
            instruction: 'Two soft mortar taps wake up sweetness without mashing skins.',
            clawCue: 'Toss with wooden spoon.',
          },
        ],
      },
      {
        id: 'somtum-beans',
        produceId: 'scallion',
        name: 'Thai Long Beans',
        quantityNote: '4 pods, 3 cm bruised batons',
        stage: 'hearty',
        cutId: 'bias',
        cutLabel: '3 cm Batons (Lightly Cracked)',
        patternKey: 'bias',
        shapeKey: 'long-bean',
        targetMm: '30 mm lengths',
        bladeAngleDeg: 60,
        knife: 'Santoku / Cleaver',
        motion: 'Crisp push-cut + light spine bruise',
        whyThisCut:
          'Short 3 cm batons crack open slightly under the mortar pestle so salty-sour dressing seeps into crisp green pods.',
        avoidMistake:
          'Leaving 8 cm long beans uncut — awkward to pick up with sticky rice.',
        chefCue: 'Tap cut batons once lightly with the flat blade side if you do not have a clay mortar.',
        steps: [
          {
            label: 'Trim & bundle',
            instruction: 'Trim tips and align 4 crisp long beans parallel.',
            clawCue: 'Pin bundle firmly to maple board.',
          },
          {
            label: 'Slice 30 mm batons',
            instruction: 'Cut crisp 3 cm bite-sized pieces at a slight angle.',
            clawCue: 'Advance claw evenly down bundle.',
          },
          {
            label: 'Light crack-bruise',
            instruction: 'Press flat of blade gently just to split pod seams open.',
            clawCue: 'Edge faces away from palm.',
          },
          {
            label: 'Pound first in mortar',
            instruction: 'Add cracked beans before papaya so they absorb chile-garlic paste.',
            clawCue: 'Crisp snap with bright flavor.',
          },
        ],
      },
    ],
  },

  // ===================== ITALIAN =====================
  {
    id: 'soffritto-ragu',
    name: 'Classic Soffritto Ragù',
    localSubtitle: '3 mm Battuto of Onion, Carrot & Celery',
    cuisine: 'italian',
    heatMethod: 'Gentle olive-oil & butter sweat (15 min) then 2 hr ragù braise',
    textureGoal:
      'Aromatic holy trinity melts seamlessly into a glossy meat sauce with zero stray crunchy veg bits.',
    recommendedKnives: ['8" Chef’s Knife'],
    difficulty: 'Intermediate',
    prepMinutes: 16,
    summary:
      'Italian soffritto succeeds on exact size parity: onion, dense carrot, and fibrous celery must all be diced to the exact same 3–4 mm battuto so they sweeten and dissolve together.',
    ingredients: [
      {
        id: 'ragu-onion',
        produceId: 'onion',
        name: 'Sweet Yellow Onion',
        quantityNote: '1 medium, 3 mm fine dice',
        stage: 'aromatics',
        cutId: 'brunoise',
        cutLabel: '3 mm Battuto Dice',
        patternKey: 'brunoise',
        shapeKey: 'onion',
        targetMm: '3 × 3 mm',
        bladeAngleDeg: 90,
        knife: '8" Chef’s',
        motion: 'Radial slices → cross-dice',
        whyThisCut:
          'Matching the 3 mm size of carrot and celery lets onion sweat down slowly into sweet aromatic nectar rather than browning early.',
        avoidMistake:
          'Pureeing soffritto in a food processor — pulverized onion releases harsh bitter juices and boils instead of sweating.',
        chefCue: 'Clean knife cuts leave intact dry cube faces that sauté sweetly in olive oil.',
        steps: [
          {
            label: 'Halve through root',
            instruction: 'Trim stem, halve through root plate, peel, and lay cut-side down.',
            clawCue: 'Root stays intact as natural clamp.',
          },
          {
            label: 'Radial 3 mm incisions',
            instruction: 'Make close 3 mm radial vertical slices stopping 1 cm before root.',
            clawCue: 'Steady claw anchoring outer dome.',
          },
          {
            label: 'Cross-cut 3 mm dice',
            instruction: 'Slice across at 3 mm intervals into clean tiny cubes.',
            clawCue: 'Keep blade perpendicular to board.',
          },
          {
            label: 'Trim & dice heel',
            instruction: 'Lay final root heel flat and dice around woody core.',
            clawCue: 'Zero waste, zero uneven scraps.',
          },
        ],
      },
      {
        id: 'ragu-carrot',
        produceId: 'carrot',
        name: 'Carrot',
        quantityNote: '1 medium, 3 mm brunoise',
        stage: 'hearty',
        cutId: 'brunoise',
        cutLabel: '3 mm Brunoise',
        patternKey: 'brunoise',
        shapeKey: 'carrot',
        targetMm: '3 × 3 mm',
        bladeAngleDeg: 90,
        knife: '8" Chef’s / Nakiri',
        motion: 'Plank → batons → cross-dice',
        whyThisCut:
          'Carrot is the densest member of the soffritto trio — cutting it slightly finer than or equal to 3 mm guarantees it softens completely during the sweat.',
        avoidMistake:
          'Leaving carrot cubes twice as big as the onion — you end up with undercooked orange pebbles in finished ragù.',
        chefCue: 'Cut carrot into 6 cm manageable logs before squaring off planks.',
        steps: [
          {
            label: 'Trim flat base',
            instruction: 'Peel, cut 6 cm logs, and shave one thin flat face so log cannot roll.',
            clawCue: 'Steady side pinch.',
          },
          {
            label: 'Cut 3 mm planks',
            instruction: 'Slice steady 3 mm slabs lengthwise; stack 3 high.',
            clawCue: 'Keep stack square and neat.',
          },
          {
            label: 'Cut 3 mm sticks',
            instruction: 'Slice stacked slabs lengthwise into uniform 3 mm batons.',
            clawCue: 'Pinch outer sides gently.',
          },
          {
            label: 'Cross-dice 3 mm',
            instruction: 'Turn 90° and tap-cut crisp 3 mm cubes matching your onion.',
            clawCue: 'Compare a cube against onion dice.',
          },
        ],
      },
      {
        id: 'ragu-celery',
        produceId: 'daikon',
        name: 'Celery Stalks',
        quantityNote: '2 inner stalks, de-stringed & 3 mm dice',
        stage: 'hearty',
        cutId: 'brunoise',
        cutLabel: 'De-Stringed 3 mm Dice',
        patternKey: 'brunoise',
        shapeKey: 'celery',
        targetMm: '3 × 3 mm',
        bladeAngleDeg: 90,
        knife: '8" Chef’s',
        motion: 'Peel strings → 3 mm strips → cross-dice',
        whyThisCut:
          'Peeling tough outer vascular strings off celery backs prevents woody threads in your sauce and lets clean 3 mm dice melt smoothly into the soffritto.',
        avoidMistake:
          'Leaving tough stringy backs unpeeled — they resist chopping and stay chewy after two hours of braising.',
        chefCue: 'Snap or nick the wide base and pull strings cleanly down the curved back before slicing.',
        steps: [
          {
            label: 'Peel outer strings',
            instruction: 'Run a vegetable peeler once along the curved outer back of each stalk.',
            clawCue: 'Removes tough fibers in 3 seconds.',
          },
          {
            label: 'Flatten into lengths',
            instruction: 'Cut into 7 cm segments so arched stalks sit flat on the board.',
            clawCue: 'Cupped side down for stability.',
          },
          {
            label: 'Slice 3 mm strips',
            instruction: 'Cut lengthwise into thin 3 mm ribbons.',
            clawCue: 'Guide knuckle lightly against blade.',
          },
          {
            label: 'Cross-dice 3 mm',
            instruction: 'Bundle strips tight and cross-cut into matching 3 mm emerald cubes.',
            clawCue: 'Combine all three aromatics for gentle sweat.',
          },
        ],
      },
    ],
  },
  {
    id: 'caprese-bruschetta',
    name: 'Caprese & Bruschetta',
    localSubtitle: 'Heirloom Tomato Slabs & Silk Basil Chiffonade',
    cuisine: 'italian',
    heatMethod: 'Raw peak-season assembly (zero heat)',
    textureGoal:
      'Lush, intact juicy heirloom slabs paired with aromatic emerald basil ribbons free of blackened bruised edges.',
    recommendedKnives: ['Razor Chef’s / Serrated Slicer'],
    difficulty: 'Beginner',
    prepMinutes: 7,
    summary:
      'When ingredients are served completely raw, your knife edge IS the seasoning. Clean single-pass slicing stops basil polyphenols from oxidizing black and keeps heirloom tomato flesh pristine.',
    ingredients: [
      {
        id: 'caprese-tomato',
        produceId: 'tomato',
        name: 'Heirloom Tomato',
        quantityNote: '2 ripe, 8 mm transverse slabs',
        stage: 'hearty',
        cutId: 'paysanne-rounds',
        cutLabel: '8 mm Equator Slabs',
        patternKey: 'paysanne-rounds',
        shapeKey: 'tomato',
        targetMm: '8 mm thick slabs',
        bladeAngleDeg: 90,
        knife: 'Serrated or Razor Chef’s',
        motion: 'Weightless slicing draw-cut',
        whyThisCut:
          'Slicing horizontally across the equator showcases the tomato’s marbled chambers and delivers a substantial 8 mm bite that balances creamy buffalo mozzarella.',
        avoidMistake:
          'Cutting thin 3 mm slices — thin slabs collapse limp under olive oil and flaky salt.',
        chefCue: 'Always slice ripe tomatoes through the side cheek first rather than straight through the tough top stem scar.',
        steps: [
          {
            label: 'Core stem gently',
            instruction: 'Use a paring tip to lift out only the woody stem button.',
            clawCue: 'Rest heirloom gently on its shoulder.',
          },
          {
            label: 'Set steady on side',
            instruction: 'Lay tomato on its side so cuts run horizontally across the equator.',
            clawCue: 'Feather-light side support; zero squeezing.',
          },
          {
            label: 'Draw-cut 8 mm slabs',
            instruction: 'Use a long heel-to-tip gliding stroke to cut lush 8 mm slabs.',
            clawCue: 'Let weight of blade do the work.',
          },
          {
            label: 'Salt right before plating',
            instruction: 'Fan slabs cleanly and season with flaky salt moments before serving.',
            clawCue: 'Preserves vibrant juice inside flesh.',
          },
        ],
      },
      {
        id: 'caprese-basil',
        produceId: 'basil-herbs',
        name: 'Sweet Genovese Basil',
        quantityNote: '10–12 large dry leaves',
        stage: 'delicate',
        cutId: 'chiffonade',
        cutLabel: '2 mm Silk Chiffonade',
        patternKey: 'chiffonade',
        shapeKey: 'basil',
        targetMm: '2 mm ribbons',
        bladeAngleDeg: 90,
        knife: 'Razor-Sharp Chef’s',
        motion: 'Stack → roll → single gliding draw',
        whyThisCut:
          'Basil leaves turn black fast when cell walls are crushed by chopping. Rolling dry leaves into a neat cigar and gliding a razor blade ONCE releases sweet clove-anise aroma with bright green edges.',
        avoidMistake:
          'Chopping basil back-and-forth on a wet board — ruptures polyphenol oxidase and turns leaves black in 2 minutes.',
        chefCue: 'Largest leaf on the bottom, smallest on top, roll tight like a cigarette, and glide forward.',
        steps: [
          {
            label: 'Stack largest-to-smallest',
            instruction: 'Pat leaves completely dry and stack 8–10 leaves neatly from biggest to smallest.',
            clawCue: 'Discard tough woody stems.',
          },
          {
            label: 'Roll tight cigar',
            instruction: 'Roll stacked leaves snugly lengthwise into a compact emerald cylinder.',
            clawCue: 'Pinch gently without bruising creases.',
          },
          {
            label: 'Single gliding draw',
            instruction: 'Pull razor-sharp blade forward/back in 2 mm hairline ribbons — one cut per ribbon.',
            clawCue: 'Never chop straight down with pressure.',
          },
          {
            label: 'Fluff & scatter',
            instruction: 'Loosen ribbons gently with fingertips over tomatoes and olive oil.',
            clawCue: 'Zero black edges; pure fresh fragrance.',
          },
        ],
      },
    ],
  },
  ...EXPANDED_DISHES,
];

export const KNIFE_CUTS: KnifeCut[] = [
  {
    id: 'julienne',
    name: 'Julienne',
    localTerm: 'Matchstick',
    difficulty: 'Intermediate',
    category: 'vegetables',
    patternKey: 'julienne',
    demoShapeKey: 'carrot',
    demoIngredientName: 'Carrot',
    targetMm: '3 × 3 × 50 mm',
    scaleMmNumeric: 3,
    bladeAngleDeg: 90,
    recommendedKnife: 'Nakiri / 8" Chef’s',
    motion: 'Square → Plank → Matchstick',
    gripCue: 'Pinch stack sides lightly; middle knuckle guides 3 mm spacing.',
    bestFor: 'Pad Thai, spring rolls, quick stir-fries, crisp slaws',
    whyItMatters:
      'High surface-area matchsticks cook crisp-tender in under 60 seconds of wok heat and twine cleanly around noodles.',
    commonMistake: 'Stacking 6+ slippery planks at once — stack shifts and produces ragged thick-and-thin strips.',
    proFix: 'Stack 3 planks maximum (or shingle diagonal ovals flat like fallen dominoes) for effortless uniform matchsticks.',
    steps: [
      {
        label: 'Trim 5 cm length & flat base',
        instruction: 'Cut produce into 5 cm logs and shave one thin side flat so it cannot roll.',
        clawCue: 'Anchor cylinder solidly on board.',
      },
      {
        label: 'Slice 3 mm planks',
        instruction: 'Slice lengthwise into even 3 mm vertical slabs.',
        clawCue: 'Keep blade strictly 90° vertical.',
      },
      {
        label: 'Stack 2–3 planks',
        instruction: 'Lay 2–3 planks flat and aligned cleanly together.',
        clawCue: 'Thumb and pinkie hug outer edges.',
      },
      {
        label: 'Slice 3 mm sticks',
        instruction: 'Push-cut cleanly every 3 mm to create crisp 3 × 3 × 50 mm matchsticks.',
        clawCue: 'Walk claw smoothly backward.',
      },
    ],
  },
  {
    id: 'brunoise',
    name: 'Brunoise',
    localTerm: 'Fine Micro-Dice',
    difficulty: 'Precision',
    category: 'vegetables',
    patternKey: 'brunoise',
    demoShapeKey: 'carrot',
    demoIngredientName: 'Carrot / Aromatic',
    targetMm: '2–3 mm cube',
    scaleMmNumeric: 2.5,
    bladeAngleDeg: 90,
    recommendedKnife: '8" Chef’s / Nakiri',
    motion: 'Julienne → Rotate 90° → Cross-Cut',
    gripCue: 'Tight fingertip bridge holding matchsticks compact like a bundle of straws.',
    bestFor: 'Lumpiang Shanghai filling, Italian soffritto, piperade, garnishes',
    whyItMatters:
      'Ultra-tiny uniform cubes cook through inside quick-fried fillings and melt seamlessly into slow sauces without leaving crunchy chunks.',
    commonMistake: 'Rocking violently over loose strips — scatters uneven wedges across the cutting board.',
    proFix: 'Gather julienne sticks snugly into a tight row, turn 90°, and tap-push steadily every 2–3 mm.',
    steps: [
      {
        label: 'Start from uniform julienne',
        instruction: 'Prepare crisp 2–3 mm matchsticks of matching length.',
        clawCue: 'Keep batch small enough to control cleanly.',
      },
      {
        label: 'Align into tight bundle',
        instruction: 'Corral sticks tightly parallel with ends flush.',
        clawCue: 'Claw clamps sticks firmly to maple.',
      },
      {
        label: 'Rotate 90° to blade',
        instruction: 'Turn bundle perpendicular to your cutting edge.',
        clawCue: 'Middle knuckle kisses flat of blade.',
      },
      {
        label: 'Cross-cut 2–3 mm cubes',
        instruction: 'Advance smoothly in hairline 2–3 mm increments into uniform jewels.',
        clawCue: 'Zero rushed cuts on the final stub.',
      },
    ],
  },
  {
    id: 'rangiri',
    name: 'Rangiri',
    localTerm: 'Japanese Oblique Roll-Cut',
    difficulty: 'Beginner',
    category: 'vegetables',
    patternKey: 'rangiri',
    demoShapeKey: 'carrot',
    demoIngredientName: 'Carrot / Daikon',
    targetMm: '22–26 mm facets',
    scaleMmNumeric: 24,
    bladeAngleDeg: 45,
    recommendedKnife: 'Santoku / Nakiri',
    motion: '45° Cut → Roll 90° → Repeat',
    gripCue: 'Keep knife angle fixed at 45°; roll the vegetable a quarter turn with your guide hand.',
    bestFor: 'Nikujaga, Japanese curry, Sinigang roots, hearty braises',
    whyItMatters:
      'Irregular multi-angled facets expose maximum surface area to simmering broth while eliminating fragile thin edges that break apart.',
    commonMistake: 'Rotating your wrist instead of the vegetable — leads to awkward angles and uneven chunk sizes.',
    proFix: 'Lock your knife hand at a steady 45° and smoothly quarter-turn the root toward you after every stroke.',
    steps: [
      {
        label: 'Make opening 45° angle',
        instruction: 'Trim root tip at a clean 45° diagonal angle.',
        clawCue: 'Hold tapered body steady.',
      },
      {
        label: 'Roll root 90°',
        instruction: 'Rotate the cylinder a quarter-turn along its own axis.',
        clawCue: 'Smooth quarter-roll with fingers.',
      },
      {
        label: 'Second 45° stroke',
        instruction: 'Cut 2 cm further back at the exact same 45° angle.',
        clawCue: 'Releases a faceted triangular wedge.',
      },
      {
        label: 'Adjust spacing for taper',
        instruction: 'Step slightly shorter as root thickens so all pieces share equal mass.',
        clawCue: 'Even cooking from tip to root.',
      },
    ],
  },
  {
    id: 'bias',
    name: 'Bias / Diagonal',
    localTerm: 'Hasu-giri',
    difficulty: 'Beginner',
    category: 'vegetables',
    patternKey: 'bias',
    demoShapeKey: 'daikon',
    demoIngredientName: 'Daikon / Scallion / Long Bean',
    targetMm: '6–10 mm · 45°',
    scaleMmNumeric: 8,
    bladeAngleDeg: 45,
    recommendedKnife: 'Nakiri / Santoku',
    motion: 'Angled forward push-cut',
    gripCue: 'Swing knife handle out to 30°–45° while claw hand stays aligned with the stem.',
    bestFor: 'Sinigang daikon & sitaw, Pad Thai chives, stir-fry scallions',
    whyItMatters:
      'Slicing diagonally enlarges the exposed cross-section by 40%+, speeding up flavor absorption and creating elegant elongated shapes.',
    commonMistake: 'Cutting straight across at 90° on dense roots or woody beans — traps moisture out and looks clunky.',
    proFix: 'Pick a deliberate angle (45° for stews, 30° for delicate scallions) and hold it steady down the entire stalk.',
    steps: [
      {
        label: 'Stabilize or bundle',
        instruction: 'Halve thick roots flat, or align slim stalks into a tidy parallel bundle.',
        clawCue: 'Firm downward pinch.',
      },
      {
        label: 'Establish 45° angle',
        instruction: 'Angle the cutting edge 45° relative to the vegetable’s spine.',
        clawCue: 'Keep thumb strictly behind fingers.',
      },
      {
        label: 'Consistent push-cuts',
        instruction: 'Glide forward and down at even thickness along the length.',
        clawCue: 'Knuckle face guides repeatable width.',
      },
      {
        label: 'Verify broad facets',
        instruction: 'Notice the wide oval cross-section ready to catch broth or glaze.',
        clawCue: 'Uniform width ensures simultaneous doneness.',
      },
    ],
  },
  {
    id: 'pole-to-pole',
    name: 'Pole-to-Pole Slice',
    localTerm: 'Émincé / Plumas (With the Grain)',
    difficulty: 'Beginner',
    category: 'aromatics',
    patternKey: 'pole-to-pole',
    demoShapeKey: 'onion',
    demoIngredientName: 'Yellow / Red Onion',
    targetMm: '1.5–3 mm strips',
    scaleMmNumeric: 3,
    bladeAngleDeg: 90,
    recommendedKnife: '8" French Chef’s',
    motion: 'Radial push-cut along fibers',
    gripCue: 'Angle blade progressively like wheel spokes as you cross the curved onion dome.',
    bestFor: 'French Onion Soup, Mango Ceviche plumas, stir-fry onions, Adobo',
    whyItMatters:
      'Cutting parallel to vertical onion fibers preserves cell walls so ribbons survive 50-minute caramelization without turning to mush, and stays crisper raw.',
    commonMistake: 'Slicing across the equator into half-moons for long braises — severs fibers and creates watery mush.',
    proFix: 'Always trace the natural vertical stripes running stem-to-root, tilting blade radially toward center.',
    steps: [
      {
        label: 'Halve stem-to-root',
        instruction: 'Trim tips thinly, bisect straight through root, and peel dry parchment.',
        clawCue: 'Anchor cut face flat against maple.',
      },
      {
        label: 'Notch woody root',
        instruction: 'Lift out the dense inner root V so slices separate freely.',
        clawCue: 'Stabilize shoulders safely.',
      },
      {
        label: 'Slice radially along veins',
        instruction: 'Slice 2–3 mm strips parallel to vertical veins, tilting blade toward hub.',
        clawCue: 'Walk knuckles across curved dome.',
      },
      {
        label: 'Flip final quarter flat',
        instruction: 'Lay the narrow remaining wedge flat on its cut face to finish safely.',
        clawCue: 'Consistent width from first strip to last.',
      },
    ],
  },
  {
    id: 'chiffonade',
    name: 'Chiffonade',
    localTerm: 'Silk Herb Ribbons',
    difficulty: 'Intermediate',
    category: 'herbs',
    patternKey: 'chiffonade',
    demoShapeKey: 'basil',
    demoIngredientName: 'Sweet Basil / Leafy Greens',
    targetMm: '1.5–2 mm ribbons',
    scaleMmNumeric: 2,
    bladeAngleDeg: 90,
    recommendedKnife: 'Razor 8" Chef’s / Gyuto',
    motion: 'Stack → Tight Cigar → Single Draw-Cut',
    gripCue: 'Feather-light claw pinning the herb cigar; zero downward crushing.',
    bestFor: 'Caprese & Bruschetta basil, shiso garnish, mint over fruit',
    whyItMatters:
      'One razor-sharp gliding cut slices cleanly through delicate leaf cells without rupturing enzymes that turn herbs black and bitter.',
    commonMistake: 'Chopping back-and-forth with a dull knife — bruises herbs dark green and leaves essential oils on the board.',
    proFix: 'Pat leaves bone-dry, roll largest-to-smallest into a cigar, and make ONE clean gliding slice per ribbon.',
    steps: [
      {
        label: 'Dry & stack leaves',
        instruction: 'Wash, dry completely, and stack leaves biggest on bottom to smallest on top.',
        clawCue: 'Wet leaves stick and bruise fast.',
      },
      {
        label: 'Roll compact cigar',
        instruction: 'Roll lengthwise into a tight, tidy cylinder.',
        clawCue: 'Hold snug without pinching creases.',
      },
      {
        label: 'Single gliding slice',
        instruction: 'Draw sharp edge smoothly across roll every 2 mm — zero hammering.',
        clawCue: 'Blade kisses knuckle for hairline ribbons.',
      },
      {
        label: 'Fluff gently',
        instruction: 'Loosen emerald ribbons with fingertips and garnish immediately.',
        clawCue: 'Bright green edges with maximum aroma.',
      },
    ],
  },
  {
    id: 'sengiri',
    name: 'Sengiri',
    localTerm: 'Hairline Thread Shred',
    difficulty: 'Precision',
    category: 'vegetables',
    patternKey: 'sengiri',
    demoShapeKey: 'cabbage',
    demoIngredientName: 'Green Cabbage / Daikon',
    targetMm: '1–1.5 mm threads',
    scaleMmNumeric: 1.2,
    bladeAngleDeg: 90,
    recommendedKnife: 'Nakiri (Flat Vegetable Blade)',
    motion: 'Continuous forward push-shave',
    gripCue: 'Flatten leaf stack firmly; keep knuckle continuously touching blade face.',
    bestFor: 'Tonkatsu cabbage slaw, Som Tum green papaya, daikon tsuma',
    whyItMatters:
      'Hairline 1 mm shreds cut across crisp leaf veins release natural sweetness and fluff up like clouds after a quick ice bath.',
    commonMistake: 'Piling thick curled cabbage quarters unevenly — blade wedges and leaves bulky chunks.',
    proFix: 'Peel 5 leaves, shave thick ribs flush, stack flat, and push-cut steadily across the veins.',
    steps: [
      {
        label: 'De-rib & flatten stack',
        instruction: 'Shave prominent spine ribs flush and stack 5–6 leaves neatly flat.',
        clawCue: 'Eliminate air pockets under palm.',
      },
      {
        label: 'Set knuckle gauge',
        instruction: 'Rest flat of tall Nakiri blade flush against middle knuckle.',
        clawCue: 'Zero vertical blade lift above knuckle.',
      },
      {
        label: 'Push-cut 1 mm threads',
        instruction: 'Advance forward in hairline 1 mm strokes cutting across leaf fibers.',
        clawCue: 'Steady unhurried cadence beats frantic speed.',
      },
      {
        label: 'Ice-bath & spin dry',
        instruction: 'Crisp threads in ice water for 3 minutes, then spin completely dry.',
        clawCue: 'Light, airy, restaurant-grade slaw.',
      },
    ],
  },
  {
    id: 'cheek-cube',
    name: 'Cheek & Cube',
    localTerm: 'Stone-Fruit Grid Method',
    difficulty: 'Beginner',
    category: 'fruits',
    patternKey: 'cheek-cube',
    demoShapeKey: 'mango',
    demoIngredientName: 'Mango / Avocado',
    targetMm: '10–12 mm cubes',
    scaleMmNumeric: 11,
    bladeAngleDeg: 90,
    recommendedKnife: '8" Chef’s & Paring Knife',
    motion: 'Off-center cheek cut → in-skin score',
    gripCue: 'Score fruit resting flat on the cutting board — never floating above your bare palm.',
    bestFor: 'Mango Lime Ceviche, salsa, fruit salads, dessert garnishes',
    whyItMatters:
      'Bypasses flat mango pits or round avocado seeds cleanly while keeping slippery fruit anchored inside its own peel for pristine square cubes.',
    commonMistake: 'Scoring mango cheeks cupped in your bare hand — one slip cuts straight through the peel.',
    proFix: 'Rest the cheek skin-side down on your maple board to trace the 10 mm grid safely, then scoop or shave off the skin.',
    steps: [
      {
        label: 'Bypass central pit',
        instruction: 'Stand mango upright along narrow edge and slice 6 mm off-center on both sides.',
        clawCue: 'Keep fingers high above blade path.',
      },
      {
        label: 'Lay cheek on board',
        instruction: 'Place cheek skin-side down firmly on the cutting board.',
        clawCue: 'Board protects your hand completely.',
      },
      {
        label: 'Score 10 mm crosshatch',
        instruction: 'Draw paring tip through flesh in 10 mm grid down to — not through — peel.',
        clawCue: 'Feather pressure stops right at peel.',
      },
      {
        label: 'Pop & glide release',
        instruction: 'Invert cheek slightly and shave flush along peel (or scoop with spoon).',
        clawCue: 'Clean jewel-like cubes with zero mash.',
      },
    ],
  },
  {
    id: 'mince-crush',
    name: 'Mince & Crush',
    localTerm: 'Flat-Blade Smash & Rock',
    difficulty: 'Beginner',
    category: 'aromatics',
    patternKey: 'mince-crush',
    demoShapeKey: 'garlic',
    demoIngredientName: 'Garlic / Ginger',
    targetMm: '1.5–5 mm (dish-tuned)',
    scaleMmNumeric: 4,
    bladeAngleDeg: 15,
    recommendedKnife: '8" Chef’s / Cleaver',
    motion: 'Palm-heel crush → controlled tip-pivot rock',
    gripCue: 'Keep blade edge tilted subtly AWAY from palm when pressing; rest open fingertips on spine when rocking.',
    bestFor: 'Chicken Adobo coarse garlic, Lumpiang Shanghai fine mince, soffritto',
    whyItMatters:
      'Garlic pungency scales directly with cell-wall disruption: coarse smashed cloves yield warm sweet aroma for braises; fine mince delivers bold punch for quick cooks.',
    commonMistake: 'Slapping the blade wildly with an open palm or pulverizing garlic into wet acrid paste.',
    proFix: 'Apply controlled bodyweight with your palm heel, slice thin first, and stop rocking while pieces still look distinct.',
    steps: [
      {
        label: 'Trim root heel',
        instruction: 'Trim tough woody root disc off each garlic clove.',
        clawCue: 'Small pinch grip at clove tip.',
      },
      {
        label: 'Flat-blade palm press',
        instruction: 'Lay wide blade flat over clove (edge facing away) and press cleanly to crack skin.',
        clawCue: 'Controlled weight, never a violent slap.',
      },
      {
        label: 'Slice thin first',
        instruction: 'Peel skins and cut clove into quick thin slices.',
        clawCue: 'Cuts rocking time in half.',
      },
      {
        label: 'Pivot-rock to target mm',
        instruction: 'Anchor tip with flat non-dominant fingers and rock to 5 mm (braise) or 1.5 mm (mince).',
        clawCue: 'Stop before pieces turn wet and pasty.',
      },
    ],
  },
  {
    id: 'paysanne-rounds',
    name: 'Paysanne / Rounds',
    localTerm: 'Rondelles & Uniform Coins',
    difficulty: 'Intermediate',
    category: 'vegetables',
    patternKey: 'paysanne-rounds',
    demoShapeKey: 'zucchini',
    demoIngredientName: 'Zucchini / Roma Tomato',
    targetMm: '2–8 mm coins',
    scaleMmNumeric: 5,
    bladeAngleDeg: 90,
    recommendedKnife: 'Nakiri / Razor Chef’s',
    motion: 'Strict 90° push-cut or weightless draw',
    gripCue: 'Keep wrist locked vertical — any tilt produces wedge-shaped coins that cook unevenly.',
    bestFor: 'Ratatouille Confit Byaldi (2 mm), Caprese heirloom slabs (8 mm), pickles',
    whyItMatters:
      'Consistent thickness guarantees identical heat transfer across a baking dish or shingled presentation, preventing scorched rims alongside raw centers.',
    commonMistake: 'Squeezing soft tomatoes or zucchini while pushing straight down — flattens rounds into ovals.',
    proFix: 'Use a gliding forward push (or gentle serrated draw on soft skins) with zero downward crush.',
    steps: [
      {
        label: 'Trim tips cleanly',
        instruction: 'Remove stem and blossom ends so every coin is usable.',
        clawCue: 'Steady claw at the rear third.',
      },
      {
        label: 'Lock 90° vertical plane',
        instruction: 'Align blade strictly perpendicular to the cutting board surface.',
        clawCue: 'Flat blade side touches middle knuckle.',
      },
      {
        label: 'Glide at target mm',
        instruction: 'Slice uniform 2 mm (confit) or 8 mm (Caprese) rounds with smooth forward travel.',
        clawCue: 'Consistent spacing beats rushing.',
      },
      {
        label: 'Verify stack parity',
        instruction: 'Stack 5 rounds to confirm completely flat, parallel thickness.',
        clawCue: 'Ready for shingling or plating.',
      },
    ],
  },
  {
    id: 'wedges',
    name: 'Wedges (Root-Intact)',
    localTerm: 'Quartiers',
    difficulty: 'Beginner',
    category: 'vegetables',
    patternKey: 'wedges',
    demoShapeKey: 'tomato',
    demoIngredientName: 'Plum Tomato',
    targetMm: '14–30 mm wedges',
    scaleMmNumeric: 22,
    bladeAngleDeg: 90,
    recommendedKnife: '8" Chef’s or Serrated Utility',
    motion: 'Draw-slice toward center',
    gripCue: 'Light claw grip — never squeeze ripe flesh or pull the root plate off onions.',
    bestFor: 'Sinigang broths, roasting potatoes, tomato salads, citrus garnishes.',
    whyItMatters: 'Thick radial wedges hold shape in long simmers while exposing interior flavor.',
    commonMistake: 'Pushing straight down with a dull edge — crushes skins and sprays juice.',
    proFix: 'Draw the blade heel-to-tip to score taut skin cleanly before committing downward.',
    steps: [
      {
        label: 'Halve pole-to-pole',
        instruction: 'Trim the stem tip only, then bisect lengthwise down the center axis.',
        clawCue: 'Bridge hand cleanly over the dome.',
      },
      {
        label: 'Anchor flat face',
        instruction: 'Lay each half cut-side down so nothing rolls on the board.',
        clawCue: 'Light fingertips pin the shoulders.',
      },
      {
        label: 'Angle radial cuts',
        instruction: 'Divide each half into 3–4 even wedges pointing toward the center.',
        clawCue: 'Slide knuckles back cleanly between draws.',
      },
      {
        label: 'Check core hold',
        instruction: 'Keep root plate (onions) or seed gel (tomatoes) intact for structure.',
        clawCue: 'Scoop cleanly with a bench scraper.',
      },
    ],
  },
  {
    id: 'large-dice',
    name: 'Large Dice',
    localTerm: 'Carré',
    difficulty: 'Beginner',
    category: 'vegetables',
    patternKey: 'cheek-cube',
    demoShapeKey: 'potato',
    demoIngredientName: 'Russet Potato',
    targetMm: '20 mm cube',
    scaleMmNumeric: 20,
    bladeAngleDeg: 90,
    recommendedKnife: '8" Chef’s Knife',
    motion: 'Straight push-cut',
    gripCue: 'Pinch the bolster firmly; square off rounded sides first so nothing rocks.',
    bestFor: 'Hearty stews, roasted sheet-pan veg, classic soups, beef caldereta.',
    whyItMatters: 'Big, uniform 20 mm cubes resist mushing during 40+ minute simmers and look intentional.',
    commonMistake: 'Cutting round un-squared vegetables — uneven curved scraps burn before centers soften.',
    proFix: 'Take four thin face cuts to build a stable rectangle before slicing slabs.',
    steps: [
      {
        label: 'Square the block',
        instruction: 'Trim ends and shave four thin sides off until you have a flat rectangle.',
        clawCue: 'Rest flattest side firmly on the board.',
      },
      {
        label: 'Slice 20 mm planks',
        instruction: 'Cut lengthwise into even 20 mm thick slabs.',
        clawCue: 'Rest blade flat against middle knuckle.',
      },
      {
        label: 'Form 20 mm batons',
        instruction: 'Stack two planks flat and slice lengthwise into 20 mm square sticks.',
        clawCue: 'Pinch stack snugly so sticks stay aligned.',
      },
      {
        label: 'Cross-cut cubes',
        instruction: 'Turn batons 90° and slice across every 20 mm into uniform cubes.',
        clawCue: 'Walk claw backward evenly with every stroke.',
      },
    ],
  },
  {
    id: 'batonnet',
    name: 'Batonnet',
    localTerm: 'Little Stick',
    difficulty: 'Intermediate',
    category: 'vegetables',
    patternKey: 'julienne',
    demoShapeKey: 'carrot',
    demoIngredientName: 'Carrot',
    targetMm: '6 × 6 × 50 mm',
    scaleMmNumeric: 6,
    bladeAngleDeg: 90,
    recommendedKnife: '8" Chef’s or Nakiri',
    motion: 'Steady vertical push-cut',
    gripCue: 'Claw curled behind the cut line; thumb tucks safely behind middle finger.',
    bestFor: 'Crudités, French fries, sautéed veg medleys, gateway to Medium Dice.',
    whyItMatters: 'Master 6 mm planks and batons once and you immediately unlock French fry cuts and clean dice.',
    commonMistake: 'Leaving tapered carrot ends — uneven thickness cooks at wildly different speeds.',
    proFix: 'Cut into 50 mm cylinders and square each piece before planking.',
    steps: [
      {
        label: 'Trim 50 mm length',
        instruction: 'Cut the produce into clean 50 mm blocks and trim one flat base.',
        clawCue: 'Hold firmly on the trimmed face.',
      },
      {
        label: 'Square all four sides',
        instruction: 'Trim thin peels off the remaining rounded edges to make a crisp box.',
        clawCue: 'Save trimmings for vegetable stock.',
      },
      {
        label: 'Slice 6 mm planks',
        instruction: 'Cut lengthwise into flat, parallel 6 mm sheets.',
        clawCue: 'Measure roughly one-quarter inch per slab.',
      },
      {
        label: 'Cut 6 mm sticks',
        instruction: 'Stack planks flat and slice lengthwise into uniform 6 × 6 mm batons.',
        clawCue: 'Keep tip anchored on the board if needed.',
      },
    ],
  },
  {
    id: 'medium-dice',
    name: 'Medium Dice',
    localTerm: 'Macédoine',
    difficulty: 'Intermediate',
    category: 'vegetables',
    patternKey: 'dice-concasse',
    demoShapeKey: 'potato',
    demoIngredientName: 'Potato / Carrot',
    targetMm: '12 mm cube',
    scaleMmNumeric: 12,
    bladeAngleDeg: 90,
    recommendedKnife: '8" Chef’s Knife',
    motion: 'Controlled push-cut',
    gripCue: 'Consistent knuckle guide against the flat of the blade.',
    bestFor: 'Minestrone, hash, fried rice roots, vegetable soups, classic sauces.',
    whyItMatters: 'Fits cleanly on a soup spoon alongside broth and protein so every bite tastes balanced.',
    commonMistake: 'Letting sticks spread apart while cross-cutting — turns cubes into trapezoids.',
    proFix: 'Bundle 3–4 batons tightly together and trim a single flush front edge first.',
    steps: [
      {
        label: 'Square into block',
        instruction: 'Cut ends flat and square four sides for rock-solid board contact.',
        clawCue: 'Always work on the widest flat side.',
      },
      {
        label: 'Cut 12 mm slabs',
        instruction: 'Slice lengthwise into even 12 mm thick sheets.',
        clawCue: 'Hold guide knuckles vertical.',
      },
      {
        label: 'Slice 12 mm batons',
        instruction: 'Stack two slabs and divide lengthwise into 12 × 12 mm sticks.',
        clawCue: 'Check width against your blade heel.',
      },
      {
        label: 'Cross-cut 12 mm',
        instruction: 'Align baton tips flush, turn 90°, and chop every 12 mm cleanly.',
        clawCue: 'Lift slightly forward with zero crushing.',
      },
    ],
  },
  {
    id: 'small-dice-concasse',
    name: 'Small Dice (Concassé)',
    localTerm: 'Macédoine Fine',
    difficulty: 'Precision',
    category: 'vegetables',
    patternKey: 'dice-concasse',
    demoShapeKey: 'tomato',
    demoIngredientName: 'Roma Tomato',
    targetMm: '6 mm cube',
    scaleMmNumeric: 6,
    bladeAngleDeg: 90,
    recommendedKnife: '8" Chef’s or Sharp Utility',
    motion: 'Razor-clean draw + cross-cut',
    gripCue: 'Ultra-light pinch grip — let the sharp edge fall through delicate flesh.',
    bestFor: 'Pico de gallo, bruschetta, mirepoix garnish, refined pan sauces.',
    whyItMatters: 'Removes excess seed water so raw salsas stay vibrant, dry, and razor crisp.',
    commonMistake: 'Sawing back and forth with seeds still attached — makes soggy tomato mush.',
    proFix: 'Quarter first, glide out the seed rib flat against the board, then strip and cross-dice.',
    steps: [
      {
        label: 'Quarter & seed',
        instruction: 'Quarter lengthwise and glide the blade just under the seed rib to remove gel.',
        clawCue: 'Press petals gently flat skin-side down.',
      },
      {
        label: 'Cut 6 mm strips',
        instruction: 'Slice each petal lengthwise into neat 6 mm ribbons.',
        clawCue: 'Keep blade sharp to avoid bruising skin.',
      },
      {
        label: 'Align flush',
        instruction: 'Gather strips side by side with ends lined up evenly.',
        clawCue: 'Pinch gently across the bundle.',
      },
      {
        label: 'Cross-cut cubes',
        instruction: 'Rotate 90° and draw cleanly every 6 mm for crisp jewel-like cubes.',
        clawCue: 'Transfer on blade flat — never scrape edge.',
      },
    ],
  },
  {
    id: 'fine-brunoise',
    name: 'Fine Brunoise',
    localTerm: 'Brunoise Fine',
    difficulty: 'Precision',
    category: 'aromatics',
    patternKey: 'brunoise',
    demoShapeKey: 'bell-pepper',
    demoIngredientName: 'Shallot / Carrot',
    targetMm: '1.5 mm cube',
    scaleMmNumeric: 1.5,
    bladeAngleDeg: 90,
    recommendedKnife: 'Sharp 8" Chef’s or Gyuto',
    motion: 'Surgical push-cut',
    gripCue: 'Tight fingertip-tuck claw; pause and reset every 3–4 strokes for millimeter discipline.',
    bestFor: 'Consommé garnish, Lumpiang Shanghai aromatics, fine French finishing sauces.',
    whyItMatters: 'The classic culinary exam cut: uniform 1.5 mm cubes melt evenly and showcase pure knife control.',
    commonMistake: 'Rushing cross-cuts on stacked uneven strips — instantly produces mushy uneven confetti.',
    proFix: 'Start from hairline 1.5 mm fine julienne and hone the edge before making the final pass.',
    steps: [
      {
        label: 'Paper-thin 1.5 mm planks',
        instruction: 'Shave ultra-even 1.5 mm sheets from a squared, rock-steady block.',
        clawCue: 'Check light translucency for thickness.',
      },
      {
        label: 'Stack max 2 sheets',
        instruction: 'Limit stacking to two sheets so layers never slide under blade pressure.',
        clawCue: 'Keep guide knuckles strictly perpendicular.',
      },
      {
        label: 'Cut 1.5 mm fine julienne',
        instruction: 'Slice lengthwise into hairline matchsticks with zero sideways drift.',
        clawCue: 'Wipe sticky starch off blade regularly.',
      },
      {
        label: 'Micro cross-cut',
        instruction: 'Bundle tightly, align tips flush, and step back 1.5 mm per vertical stroke.',
        clawCue: 'Zero rocking — pure controlled drop.',
      },
    ],
  },
  ...EXPANDED_KNIFE_CUTS,
];

export const PRODUCE_PROFILES: ProduceProfile[] = [
  {
    id: 'onion',
    name: 'Onion',
    category: 'aromatics',
    shapeKey: 'onion',
    anatomyNote:
      'Vertical vascular fibers run stem-to-root like longitudes on a globe; sulfur enzymes sit inside those elongated cells.',
    grainTip:
      'Slice WITH the grain (pole-to-pole) to preserve structure for long caramelization or crisp raw plumes; cut AGAINST the grain to dice fine and melt fast.',
    comparisons: [
      {
        cuisine: 'french',
        dishId: 'french-onion-soup',
        dishName: 'Classic French Onion Soup',
        ingredientId: 'fos-onion',
        cutLabel: '3 mm Pole-to-Pole Émincé',
        patternKey: 'pole-to-pole',
        targetMm: '3 mm strips',
        bladeAngleDeg: 90,
        reason:
          'Following vertical fibers prevents onions from collapsing into mush across 50 minutes of caramelization.',
      },
      {
        cuisine: 'mexican',
        dishId: 'pico-de-gallo',
        dishName: 'Pico de Gallo',
        ingredientId: 'pico-onion',
        cutLabel: '4 mm Cross-Grain Dice',
        patternKey: 'brunoise',
        targetMm: '4 × 4 mm',
        bladeAngleDeg: 90,
        reason:
          'Crisp cubes disperse raw crunch evenly on every tortilla chip without stringy bites.',
      },
      {
        cuisine: 'filipino',
        dishId: 'sinigang-na-baboy',
        dishName: 'Sinigang na Baboy',
        ingredientId: 'sinigang-onion',
        cutLabel: 'Root-Intact Quarters',
        patternKey: 'wedges',
        targetMm: '25–30 mm wedges',
        bladeAngleDeg: 90,
        reason:
          'Root plate holds petals pinned together in a rolling tamarind boil so broth stays clean.',
      },
      {
        cuisine: 'mexican',
        dishId: 'mango-lime-ceviche',
        dishName: 'Mango Lime Ceviche',
        ingredientId: 'ceviche-onion',
        cutLabel: '1.5 mm Red Onion Plumas',
        patternKey: 'pole-to-pole',
        targetMm: '1.5 mm feathers',
        bladeAngleDeg: 90,
        reason:
          'Paper-thin feathers quick-pickle bright pink in 5 minutes of lime while retaining delicate snap.',
      },
    ],
  },
  {
    id: 'carrot',
    name: 'Carrot',
    category: 'vegetables',
    shapeKey: 'carrot',
    anatomyNote:
      'Dense outer cortex surrounds a sweeter woody core; round tapering silhouette demands a flat stabilizing base before precision cuts.',
    grainTip:
      'Match cut mass to cooking time: 2 mm brunoise for 4-minute fries, 3 mm julienne for wok flash-heat, or 24 mm rangiri for 25-minute braises.',
    comparisons: [
      {
        cuisine: 'filipino',
        dishId: 'lumpiang-shanghai',
        dishName: 'Lumpiang Shanghai',
        ingredientId: 'lumpia-carrot',
        cutLabel: '2 mm Fine Brunoise',
        patternKey: 'brunoise',
        targetMm: '2 × 2 mm',
        bladeAngleDeg: 90,
        reason:
          'Cooks tender inside a 4-minute fry and never pokes holes through paper-thin lumpia wrappers.',
      },
      {
        cuisine: 'japanese',
        dishId: 'nikujaga-stew',
        dishName: 'Nikujaga Simmered Stew',
        ingredientId: 'nikujaga-carrot',
        cutLabel: 'Rangiri Roll-Cut',
        patternKey: 'rangiri',
        targetMm: '24 mm facets',
        bladeAngleDeg: 45,
        reason:
          'Multi-angled chunks expose maximum surface area to sweet soy-dashi without brittle corners.',
      },
      {
        cuisine: 'thai',
        dishId: 'pad-thai',
        dishName: 'Pad Thai',
        ingredientId: 'padthai-carrot',
        cutLabel: '3 mm Matchstick Julienne',
        patternKey: 'julienne',
        targetMm: '3 × 50 mm',
        bladeAngleDeg: 90,
        reason:
          'Mirrors flat rice noodle geometry and softens crisp-tender in 45 seconds of high wok heat.',
      },
      {
        cuisine: 'italian',
        dishId: 'soffritto-ragu',
        dishName: 'Classic Soffritto Ragù',
        ingredientId: 'ragu-carrot',
        cutLabel: '3 mm Battuto Dice',
        patternKey: 'brunoise',
        targetMm: '3 × 3 mm',
        bladeAngleDeg: 90,
        reason:
          'Matches onion and celery size so the entire soffritto sweats and melts into glossy meat sauce.',
      },
    ],
  },
  {
    id: 'tomato',
    name: 'Tomato',
    category: 'fruits',
    shapeKey: 'tomato',
    anatomyNote:
      'Taut glossy outer skin shields firm meaty walls and watery umami-rich seed locules.',
    grainTip:
      'Keep seeds in when you want broth body (Sinigang); remove seeds when you want crisp dry salsa (Pico); slice equatorially for thick raw slabs (Caprese).',
    comparisons: [
      {
        cuisine: 'mexican',
        dishId: 'pico-de-gallo',
        dishName: 'Pico de Gallo',
        ingredientId: 'pico-tomato',
        cutLabel: '5 mm Seeded Concassé',
        patternKey: 'dice-concasse',
        targetMm: '5 × 5 mm',
        bladeAngleDeg: 90,
        reason:
          'Scooping wet seed gel keeps salsa crisp and scoopable instead of flooding the chip bowl.',
      },
      {
        cuisine: 'filipino',
        dishId: 'sinigang-na-baboy',
        dishName: 'Sinigang na Baboy',
        ingredientId: 'sinigang-tomato',
        cutLabel: 'Core-Free Broth Wedges',
        patternKey: 'wedges',
        targetMm: '15 mm wedges',
        bladeAngleDeg: 90,
        reason:
          'Seed gel stays intact and melts straight into pork-tamarind broth for natural richness.',
      },
      {
        cuisine: 'french',
        dishId: 'ratatouille-confit-byaldi',
        dishName: 'Ratatouille Confit Byaldi',
        ingredientId: 'ratatouille-tomato',
        cutLabel: '2 mm Matched Rounds',
        patternKey: 'paysanne-rounds',
        targetMm: '2 mm coins',
        bladeAngleDeg: 90,
        reason:
          'Exact 2 mm Roma coins shingle cleanly with zucchini and caramelize evenly in the oven.',
      },
      {
        cuisine: 'italian',
        dishId: 'caprese-bruschetta',
        dishName: 'Caprese & Bruschetta',
        ingredientId: 'caprese-tomato',
        cutLabel: '8 mm Heirloom Slabs',
        patternKey: 'paysanne-rounds',
        targetMm: '8 mm slabs',
        bladeAngleDeg: 90,
        reason:
          'Thick equatorial draw-cut slabs display marbled flesh and balance rich mozzarella.',
      },
    ],
  },
  {
    id: 'garlic',
    name: 'Garlic',
    category: 'aromatics',
    shapeKey: 'garlic',
    anatomyNote:
      'Alliin and alliinase stay separated inside garlic cells until your knife ruptures them into sharp allicin.',
    grainTip:
      'More knife cuts = exponentially sharper heat and faster scorching. Match fineness to heat duration.',
    comparisons: [
      {
        cuisine: 'filipino',
        dishId: 'chicken-adobo',
        dishName: 'Chicken Adobo',
        ingredientId: 'adobo-garlic',
        cutLabel: 'Flat-Blade Smash & Coarse',
        patternKey: 'mince-crush',
        targetMm: '4–6 mm chunks',
        bladeAngleDeg: 15,
        reason:
          'Infuses soy-vinegar deeply while staying chunky enough to toast golden—not bitter black.',
      },
      {
        cuisine: 'filipino',
        dishId: 'lumpiang-shanghai',
        dishName: 'Lumpiang Shanghai',
        ingredientId: 'lumpia-garlic',
        cutLabel: '1.5 mm Fine Mince',
        patternKey: 'mince-crush',
        targetMm: '1.5 mm fine',
        bladeAngleDeg: 90,
        reason:
          'Perfumes raw pork filling evenly during a rapid 4-minute deep fry with zero raw hot spots.',
      },
      {
        cuisine: 'french',
        dishId: 'french-onion-soup',
        dishName: 'Classic French Onion Soup',
        ingredientId: 'fos-garlic',
        cutLabel: '2 mm Late-Stage Mince',
        patternKey: 'mince-crush',
        targetMm: '2 mm dice',
        bladeAngleDeg: 90,
        reason:
          'Blooms cleanly in the final 60 seconds before wine deglazing without scorching.',
      },
    ],
  },
  {
    id: 'mango',
    name: 'Mango & Stone / Soft Fruit',
    category: 'fruits',
    shapeKey: 'mango',
    anatomyNote:
      'Mangoes hide a flat fibrous central seed aligned with the narrow profile; avocados hold a round central pit; kiwis carry a radial emerald seed ring.',
    grainTip:
      'Never fight a stone-fruit pit down the center — slice off-center cheeks or orient soft fruit perpendicular to your final cross-section.',
    comparisons: [
      {
        cuisine: 'mexican',
        dishId: 'mango-lime-ceviche',
        dishName: 'Mango Lime Ceviche',
        ingredientId: 'ceviche-mango',
        cutLabel: 'Cheek Bypass & 10 mm Cubes',
        patternKey: 'cheek-cube',
        targetMm: '10 × 10 mm',
        bladeAngleDeg: 90,
        reason:
          'Board-scored cheeks release clean, sharp-edged mango jewels that never turn mushy in lime.',
      },
      {
        cuisine: 'mexican',
        dishId: 'mango-lime-ceviche',
        dishName: 'Mango Lime Ceviche (Avocado)',
        ingredientId: 'ceviche-avocado',
        cutLabel: '12 mm In-Skin Dice',
        patternKey: 'cheek-cube',
        targetMm: '12 mm cubes',
        bladeAngleDeg: 90,
        reason:
          'Scoring inside the skin and lifting with a spoon prevents smearing soft flesh.',
      },
      {
        cuisine: 'japanese',
        dishId: 'japanese-fruit-sando',
        dishName: 'Japanese Fruit Sando (Kiwi)',
        ingredientId: 'sando-kiwi',
        cutLabel: 'Whole Equator Reveal',
        patternKey: 'cross-section-sando',
        targetMm: 'Transverse bisect',
        bladeAngleDeg: 90,
        reason:
          'Orienting peeled kiwi across the diagonal cut exposes the full radial starburst.',
      },
    ],
  },
  {
    id: 'daikon',
    name: 'Daikon, Crisp Roots & Green Papaya',
    category: 'vegetables',
    shapeKey: 'daikon',
    anatomyNote:
      'Crisp water-rich parenchyma cells absorb acidic broths and dressings rapidly wherever you open wide diagonal or faceted surfaces.',
    grainTip:
      'Use 45° bias slices for clear soups, beveled chunks for dashi braises, and hand-scored shreds for raw salads.',
    comparisons: [
      {
        cuisine: 'filipino',
        dishId: 'sinigang-na-baboy',
        dishName: 'Sinigang na Baboy',
        ingredientId: 'sinigang-daikon',
        cutLabel: '45° Bias Half-Moons',
        patternKey: 'bias',
        targetMm: '8–10 mm oblique',
        bladeAngleDeg: 45,
        reason:
          'Oblique cross-section speeds up tamarind absorption while staying thick enough not to crumble.',
      },
      {
        cuisine: 'thai',
        dishId: 'som-tum-papaya',
        dishName: 'Som Tum (Green Papaya)',
        ingredientId: 'somtum-papaya',
        cutLabel: 'Hand-Hacked & Shaved Shreds',
        patternKey: 'papaya-shred',
        targetMm: '2 × 3 mm faceted',
        bladeAngleDeg: 25,
        reason:
          'Rough hand-scored ridges trap mortar-pounded lime and fish sauce far better than smooth grated strands.',
      },
      {
        cuisine: 'japanese',
        dishId: 'nikujaga-stew',
        dishName: 'Nikujaga (Beveled Potato)',
        ingredientId: 'nikujaga-potato',
        cutLabel: 'Mentori Beveled Chunks',
        patternKey: 'rangiri',
        targetMm: '30 mm beveled',
        bladeAngleDeg: 45,
        reason:
          'Chamfering sharp corners stops simmering potatoes from breaking down and clouding dashi.',
      },
    ],
  },
  {
    id: 'bell-pepper',
    name: 'Bell Pepper & Chiles',
    category: 'vegetables',
    shapeKey: 'bell-pepper',
    anatomyNote:
      'Slick waxy exterior epidermis coats crisp watery walls; in hot chiles, capsaicin lives in the pale inner placenta ribs.',
    grainTip:
      'Always slice peppers and chiles skin-side DOWN so the edge bites soft inner flesh instead of skating off slick skin.',
    comparisons: [
      {
        cuisine: 'french',
        dishId: 'ratatouille-confit-byaldi',
        dishName: 'Ratatouille Confit Byaldi',
        ingredientId: 'ratatouille-pepper',
        cutLabel: '3 mm Flat-Wall Brunoise',
        patternKey: 'brunoise',
        targetMm: '3 × 3 mm',
        bladeAngleDeg: 90,
        reason:
          'Paneling around the core and dicing flesh-side up produces tidy cubes that melt into silky piperade.',
      },
      {
        cuisine: 'mexican',
        dishId: 'pico-de-gallo',
        dishName: 'Pico de Gallo (Jalapeño)',
        ingredientId: 'pico-jalapeno',
        cutLabel: '2 mm Pith-Free Brunoise',
        patternKey: 'brunoise',
        targetMm: '2 × 2 mm',
        bladeAngleDeg: 90,
        reason:
          'Trimming inner white ribs and micro-dicing delivers bright, evenly distributed green chile heat.',
      },
    ],
  },
  {
    id: 'scallion',
    name: 'Scallion, Chives & Long Beans',
    category: 'aromatics',
    shapeKey: 'scallion',
    anatomyNote:
      'Hollow tubular leaves bruise and leak wet juice immediately if hammered downward instead of sliced with forward gliding motion.',
    grainTip:
      'Use a clean forward push-cut every time: fine 2 mm rings for fillings, 30° slivers for garnish, or 4–5 cm batons for woks and broths.',
    comparisons: [
      {
        cuisine: 'filipino',
        dishId: 'chicken-adobo',
        dishName: 'Chicken Adobo',
        ingredientId: 'adobo-scallion',
        cutLabel: '30° Paper-Thin Garnish Bias',
        patternKey: 'bias',
        targetMm: '2 mm · 30°',
        bladeAngleDeg: 30,
        reason:
          'Elongated crisp slivers deliver clean onion brightness over rich glossy soy-braised meat.',
      },
      {
        cuisine: 'filipino',
        dishId: 'lumpiang-shanghai',
        dishName: 'Lumpiang Shanghai',
        ingredientId: 'lumpia-scallion',
        cutLabel: '2 mm Dry Fine Rings',
        patternKey: 'paysanne-rounds',
        targetMm: '2 mm rings',
        bladeAngleDeg: 90,
        reason:
          'Dry crisp rings distribute invisibly into pork filling without weeping water into wrappers.',
      },
      {
        cuisine: 'thai',
        dishId: 'pad-thai',
        dishName: 'Pad Thai (Garlic Chives)',
        ingredientId: 'padthai-chives',
        cutLabel: '40 mm Diagonal Batons',
        patternKey: 'bias',
        targetMm: '40 mm · 45°',
        bladeAngleDeg: 45,
        reason:
          'Long crisp batons perfuming wok steam match noodle length and stay vibrant green.',
      },
      {
        cuisine: 'filipino',
        dishId: 'sinigang-na-baboy',
        dishName: 'Sinigang (Yardlong Beans)',
        ingredientId: 'sinigang-sitaw',
        cutLabel: '50 mm Bias Batons',
        patternKey: 'bias',
        targetMm: '50 mm · 45°',
        bladeAngleDeg: 45,
        reason:
          'Angled ends invite sour tamarind broth inside tender pods in the final 3 minutes.',
      },
    ],
  },
  {
    id: 'basil-herbs',
    name: 'Basil & Tender Leafy Herbs',
    category: 'herbs',
    shapeKey: 'basil',
    anatomyNote:
      'Delicate aromatic oils sit right beneath microscopic surface glands; crushing triggers enzymatic browning (black edges) within minutes.',
    grainTip:
      'Wash and dry completely, stack or bundle tightly, and make ONE clean gliding pass — never rock-chop wet herbs repeatedly.',
    comparisons: [
      {
        cuisine: 'italian',
        dishId: 'caprese-bruschetta',
        dishName: 'Caprese & Bruschetta',
        ingredientId: 'caprese-basil',
        cutLabel: '2 mm Silk Chiffonade',
        patternKey: 'chiffonade',
        targetMm: '2 mm ribbons',
        bladeAngleDeg: 90,
        reason:
          'Rolled single-pass ribbons perfume raw heirloom tomatoes without blackened bruised edges.',
      },
      {
        cuisine: 'mexican',
        dishId: 'pico-de-gallo',
        dishName: 'Pico de Gallo (Cilantro)',
        ingredientId: 'pico-cilantro',
        cutLabel: 'Single-Pass Rough Chop',
        patternKey: 'chiffonade',
        targetMm: '4–5 mm leaves',
        bladeAngleDeg: 90,
        reason:
          'Tender stems included, sliced cleanly once so citrusy oils land in the salsa instead of on the maple board.',
      },
    ],
  },
  {
    id: 'strawberry-citrus',
    name: 'Strawberry & Citrus',
    category: 'fruits',
    shapeKey: 'strawberry',
    anatomyNote:
      'Soft berries compress instantly under dull blades; citrus segments radiate cleanly from a central pith axis.',
    grainTip:
      'Align whole berries along your planned presentation axis before cutting; trim inner citrus pith ridges for clean, seedless squeezes.',
    comparisons: [
      {
        cuisine: 'japanese',
        dishId: 'japanese-fruit-sando',
        dishName: 'Japanese Fruit Sando',
        ingredientId: 'sando-strawberry',
        cutLabel: 'Flush Hull & Diagonal Bisect',
        patternKey: 'cross-section-sando',
        targetMm: '45° heart reveal',
        bladeAngleDeg: 90,
        reason:
          'Warm dry blade in one chilled pull reveals clean floral strawberry hearts without smearing whipped cream.',
      },
      {
        cuisine: 'japanese',
        dishId: 'tonkatsu-cabbage-slaw',
        dishName: 'Tonkatsu & Cabbage Slaw (Lemon)',
        ingredientId: 'tonkatsu-lemon',
        cutLabel: 'Pith-Trimmed Squeeze Wedges',
        patternKey: 'wedges',
        targetMm: '6 clean wedges',
        bladeAngleDeg: 90,
        reason:
          'Shaving the inner white pith spine exposes juice vesicles for an effortless, seed-free mist.',
      },
    ],
  },
  {
    id: 'cabbage',
    name: 'Cabbage',
    category: 'vegetables',
    shapeKey: 'cabbage',
    anatomyNote:
      'Tight concentric leaves radiate from a dense central core with prominent fibrous midribs.',
    grainTip:
      'Remove core and shave thick central ribs flush before slicing perpendicular to leaf veins for feather-light hairline shreds.',
    comparisons: [
      {
        cuisine: 'japanese',
        dishId: 'tonkatsu-cabbage-slaw',
        dishName: 'Tonkatsu & Cabbage Slaw',
        ingredientId: 'tonkatsu-cabbage',
        cutLabel: '1 mm Sengiri Hairline Shred',
        patternKey: 'sengiri',
        targetMm: '1–1.5 mm threads',
        bladeAngleDeg: 90,
        reason:
          'Perpendicular 1 mm cuts plus a brief ice bath turn sturdy cabbage cloud-light to cut fried tonkatsu richness.',
      },
    ],
  },
  ...EXPANDED_PRODUCE_PROFILES,
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-french-onion',
    cuisine: 'french',
    dishContext: 'Classic French Onion Soup (50-min caramelization)',
    prompt:
      'You are caramelizing 4 large yellow onions for French Onion Soup. Which cut direction keeps them silky and intact instead of turning into mush?',
    shapeKey: 'onion',
    options: [
      {
        id: 'a',
        label: 'Pole-to-pole (with the vertical grain)',
        sublabel: 'Radial 3 mm strips following stem-to-root veins',
        patternKey: 'pole-to-pole',
      },
      {
        id: 'b',
        label: 'Crosswise half-moons (across the equator)',
        sublabel: 'Perpendicular slices cutting across every fiber',
        patternKey: 'paysanne-rounds',
      },
      {
        id: 'c',
        label: 'Ultra-fine 2 mm brunoise dice',
        sublabel: 'Tiny diced cubes against the grain',
        patternKey: 'brunoise',
      },
    ],
    correctId: 'a',
    explanation:
      'Slicing pole-to-pole runs parallel to the onion’s longitudinal cell fibers, rupturing fewer cells and preserving ribbon structure across 50 minutes of heat.',
    takeaway: 'With the grain = structural integrity; against the grain = fast breakdown.',
    relatedCutId: 'pole-to-pole',
  },
  {
    id: 'q-lumpia-carrot',
    cuisine: 'filipino',
    dishContext: 'Lumpiang Shanghai (4-minute deep fry)',
    prompt:
      'Raw carrots go straight into ground pork wrapped in paper-thin lumpia pastry for a 4-minute fry. How should you cut them?',
    shapeKey: 'carrot',
    options: [
      {
        id: 'a',
        label: 'Grate fine on a box grater',
        sublabel: 'Fast shredded strands',
        patternKey: 'sengiri',
      },
      {
        id: 'b',
        label: '2 mm fine brunoise dice',
        sublabel: 'Plank → matchstick → crisp tiny cubes',
        patternKey: 'brunoise',
      },
      {
        id: 'c',
        label: 'Oblique rangiri roll-cut chunks',
        sublabel: 'Hearty 24 mm faceted wedges',
        patternKey: 'rangiri',
      },
    ],
    correctId: 'b',
    explanation:
      'Clean 2 mm brunoise cooks tender inside 4 minutes without poking through thin wrappers — whereas grated carrots dump water and make wrappers soggy.',
    takeaway: 'Clean knife cubes keep moisture locked inside the vegetable until heat hits.',
    relatedCutId: 'brunoise',
  },
  {
    id: 'q-mango-ceviche',
    cuisine: 'mexican',
    dishContext: 'Mango Lime Ceviche',
    prompt:
      'You want sharp-edged 10 mm mango cubes for ceviche without jamming your blade or risking your hand. What is the clean pro method?',
    shapeKey: 'mango',
    options: [
      {
        id: 'a',
        label: 'Slice dead-center down the middle',
        sublabel: 'Split like an apple and pry apart',
        patternKey: 'wedges',
      },
      {
        id: 'b',
        label: 'Bypass flat pit off-center, score cheek ON the board',
        sublabel: 'Two pit-free cheeks, 10 mm grid down to peel',
        patternKey: 'cheek-cube',
      },
      {
        id: 'c',
        label: 'Peel whole slippery mango first, then slice rounds',
        sublabel: 'Cut crosswise coins around the pit',
        patternKey: 'paysanne-rounds',
      },
    ],
    correctId: 'b',
    explanation:
      'A mango pit is flat and wide. Slicing 6 mm off-center harvests two clean cheeks, and scoring them skin-down on the maple board keeps your palm completely safe.',
    takeaway: 'Let the fruit’s own peel act as a grippy anchor on the cutting board.',
    relatedCutId: 'cheek-cube',
  },
  {
    id: 'q-caprese-basil',
    cuisine: 'italian',
    dishContext: 'Raw Caprese & Bruschetta',
    prompt:
      'Your sliced sweet basil always turns blackened and soggy within two minutes of plating. What fixes it immediately?',
    shapeKey: 'basil',
    options: [
      {
        id: 'a',
        label: 'Rinse wet and rock-chop rapidly 15 times',
        sublabel: 'Fine damp confetti',
        patternKey: 'mince-crush',
      },
      {
        id: 'b',
        label: 'Pat bone-dry, roll tight cigar, single gliding draw-cut',
        sublabel: '2 mm silk chiffonade — one pass only',
        patternKey: 'chiffonade',
      },
      {
        id: 'c',
        label: 'Press flat with blade heel before chopping',
        sublabel: 'Bruise oils out early',
        patternKey: 'bias',
      },
    ],
    correctId: 'b',
    explanation:
      'Crushing basil ruptures polyphenol oxidase enzymes that oxidize dark black almost instantly. Dry leaves + one razor gliding pass preserve bright emerald edges and fragrance.',
    takeaway: 'Delicate herbs require a razor glide, never downward hammering.',
    relatedCutId: 'chiffonade',
  },
  {
    id: 'q-nikujaga-carrot',
    cuisine: 'japanese',
    dishContext: 'Nikujaga & Sinigang Root Simmers',
    prompt:
      'Why do Japanese chefs roll-cut carrots at 45° (rangiri) and Filipino cooks cut labanos on a thick 45° bias for broths?',
    shapeKey: 'daikon',
    options: [
      {
        id: 'a',
        label: 'Purely decorative plating tradition',
        sublabel: 'No difference in cooking speed',
        patternKey: 'paysanne-rounds',
      },
      {
        id: 'b',
        label: 'Wider surface area speeds up broth absorption without fragile crumbling edges',
        sublabel: '40%+ larger cut face + sturdy volume',
        patternKey: 'rangiri',
      },
      {
        id: 'c',
        label: 'Forces roots to dissolve and thicken the stock',
        sublabel: 'Breaks down into starch slurry',
        patternKey: 'brunoise',
      },
    ],
    correctId: 'b',
    explanation:
      'Oblique 45° faces dramatically enlarge surface area exposed to dashi or tamarind broth while keeping thick, sturdy mass that resists breaking apart when ladled.',
    takeaway: 'Geometry controls flavor penetration speed as much as salt does.',
    relatedCutId: 'rangiri',
  },
];

export const STAGE_LABELS: Record<'aromatics' | 'hearty' | 'delicate', { order: string; title: string; note: string }> = {
  aromatics: {
    order: '01',
    title: 'Aromatics First',
    note: 'Build the flavor foundation while your board is dry.',
  },
  hearty: {
    order: '02',
    title: 'Hearty Roots & Veg',
    note: 'Dense produce that carries heat and structure.',
  },
  delicate: {
    order: '03',
    title: 'Delicate Fruit & Herbs',
    note: 'Wipe board clean; slice last for peak aroma and snap.',
  },
};

export function getCuisineMeta(id: CuisineMeta['id']): CuisineMeta {
  return CUISINES.find((c) => c.id === id) ?? CUISINES[0];
}
