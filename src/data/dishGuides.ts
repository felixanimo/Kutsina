import { EXPANDED_DISH_GUIDES } from './expandedDishGuides';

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

export const DISH_GUIDES: Record<string, DishGuide> = {
  'sinigang-na-baboy': {
    hook: 'The Philippines’ signature sour-savory comfort soup — bright tamarind (sampaloc) broth, tender pork, and crisp veggies made for steaming rice and rainy days.',
    storyHeadline: 'Bahay in a bowl.',
    storyBody:
      'Nothing hits quite like Sinigang na Baboy when the skies turn gray or your appetite needs a reset — that first spoonful of bright aslom broth cuts straight through the day’s fatigue before the tender pork even melts. Piled with labanos, sitaw, and collapsed tomatoes beside steaming rice, it feels less like a recipe and more like home.',
    flavors: [
      { label: 'Sour', level: 5, note: 'Bright sampaloc (tamarind) tang that wakes up every bite' },
      { label: 'Comforting', level: 5, note: 'Soul-warming, rice-ready balance for rainy days or late cravings' },
      { label: 'Savory', level: 4, note: 'Rich, slow-simmered pork broth with clean depth' },
      { label: 'Umami', level: 4, note: 'Deep patis, wilted tomato, and broth body' },
      { label: 'Aromatic', level: 3, note: 'Steaming red onion, tomato, and fresh green snap' },
    ],
    ahaTitle: 'Why labanos turns mushy (and how to fix it)',
    commonMistake:
      'Slicing radish into thin flat coins and trimming the whole onion root — everything shreds or disintegrates in a rolling boil.',
    chefFix:
      'Keep a sliver of onion root intact and cut labanos at a thick 45° oblique bias — ~40% more surface area for sour broth, zero mush.',
    scrapTip: 'Save clean radish peels and onion ends in a freezer bag for quick weeknight pork or vegetable stock.',
    saveDinnerTip: 'Broth too sour? Simmer 2 extra minutes with a splash of hot water and a pinch of fish sauce or brown sugar.',
    weeknightSwap: 'Short on time? Halve thick radish into wide planks once for rock-solid cuts, or use pre-washed sitaw bundled together.',
    stovetopSteps: [
      {
        title: 'Simmer pork & skim foam',
        instruction: 'Cover pork with cold water, bring to a gentle boil, and skim cloudy protein foam for clear broth.',
        timerLabel: 'Pork simmer',
        timerSeconds: 2100,
        cue: 'Keep a lazy bubble — rapid boiling toughens meat and breaks veg later.',
      },
      {
        title: 'Bloom aromatics & tomatoes',
        instruction: 'Drop in root-intact red onion quarters and tomato wedges. Simmer until tomatoes burst and tint the broth amber.',
        timerLabel: 'Sauté aromatics',
        timerSeconds: 180,
        cue: 'Press two tomato wedges against the pot wall to release extra umami gel.',
      },
      {
        title: 'Drop hearty labanos',
        instruction: 'Slide in 45° bias daikon half-moons and sour tamarind base; simmer until edges turn translucent.',
        timerLabel: 'Labanos tender',
        timerSeconds: 360,
        cue: 'Pierce with a fork — stop while the core still holds clean edges.',
      },
      {
        title: 'Flash-cook sitaw & season',
        instruction: 'Add yardlong bean batons last, adjust sourness and patis, then kill the heat so greens stay bright and crisp.',
        timerLabel: 'Sitaw crisp',
        timerSeconds: 180,
        cue: 'Park the pot lid off once done so carryover heat never dulls the greens.',
      },
    ],
  },

  'chicken-adobo': {
    hook: 'Savory-tangy braised chicken where flat-blade crushed garlic and bold pole-to-pole onions carry a glossy soy-vinegar glaze.',
    storyHeadline: 'Every house has its own adobo.',
    storyBody:
      'Adobo is the dish that gets even better the next morning. Tangy cane vinegar, dark soy, black peppercorns, and heaps of smashed garlic perfume the whole kitchen while teaching you the safest flat-blade garlic crush you will ever learn.',
    flavors: [
      { label: 'Savory', level: 5, note: 'Deep soy-braised richness clinging to every bite' },
      { label: 'Tangy', level: 4, note: 'Sharp cane vinegar mellowed by simmering' },
      { label: 'Garlicky', level: 5, note: 'Flat-blade crushed cloves bloom full aroma' },
      { label: 'Comforting', level: 5, note: 'Tastes even richer with day-old garlic rice' },
    ],
    ahaTitle: 'Why minced garlic turns bitter in adobo',
    commonMistake:
      'Micro-mincing garlic into tiny dust — it scorches immediately during the sear before the vinegar ever hits the pan.',
    chefFix:
      'Crush cloves gently with the flat of your chef’s knife and leave them rustic — sweet garlic aroma without burning.',
    scrapTip: 'Drop crushed garlic skins right into a marinade? Skip papery husk, keep bruised root stubs for stock bags.',
    saveDinnerTip: 'Too salty after reduction? Splash 3 tbsp hot water and 1 tsp vinegar; simmer 2 minutes off high heat.',
    weeknightSwap: 'Tired wrists? Press whole garlic cloves inside parchment under a heavy mug or wide chef’s knife flat.',
    stovetopSteps: [
      {
        title: 'Bloom garlic & sear chicken',
        instruction: 'Warm oil over medium heat, brown chicken skin-side down, then toss in smashed garlic and sliced onion.',
        timerLabel: 'Sear & bloom',
        timerSeconds: 300,
        cue: 'Wait until the chicken releases cleanly before flipping.',
      },
      {
        title: 'Deglaze with vinegar (hands off!)',
        instruction: 'Pour in cane vinegar and let it bubble undisturbed for 2 minutes so the raw bite softens cleanly.',
        timerLabel: 'Vinegar simmer',
        timerSeconds: 120,
        cue: 'Resist stirring immediately — raw vinegar needs clean steam-off.',
      },
      {
        title: 'Braise low until glossy',
        instruction: 'Add soy sauce, bay leaf, and peppercorns; cover low until chicken is tender and sauce reduces.',
        timerLabel: 'Adobo braise',
        timerSeconds: 1500,
        cue: 'Top with fresh bias scallions right off the flame for snap.',
      },
    ],
  },

  'lumpiang-shanghai': {
    hook: 'Golden shatter-crisp pork spring rolls powered by razor-even micro-diced aromatics that pack tight and fry evenly.',
    storyHeadline: 'The ultimate party crunch.',
    storyBody:
      'No Filipino celebration feels complete without a tower of Lumpiang Shanghai disappearing beside sweet chili sauce. Because the filling is raw before frying, precise 2 mm brunoise cuts make the difference between tender juicy bites and crunchy raw carrot chunks.',
    flavors: [
      { label: 'Crisp', level: 5, note: 'Thin wrapper shatters straight into savory pork' },
      { label: 'Savory', level: 5, note: 'Tightly seasoned filling with zero soggy pockets' },
      { label: 'Sweet-Aromatic', level: 4, note: 'Micro-diced carrot and scallion sweeten each bite' },
      { label: 'Precision Prep', level: 5, note: 'Real exam-grade brunoise training in dinner form' },
    ],
    ahaTitle: 'Why wrappers burst during frying',
    commonMistake:
      'Rough-chopping bulky carrots and onions — sharp uneven corners puncture wrappers and leave raw crunch inside.',
    chefFix:
      'Dice carrots to a tight 2 mm brunoise and mince aromatics uniformly so the filling rolls smoothly like a compact cylinder.',
    scrapTip: 'Save carrot plank trimmings for fried rice or simmering quick lumpia dipping sauce.',
    saveDinnerTip: 'Filling too wet? Squeeze lightly over a towel or add 1 tbsp cornstarch before rolling.',
    weeknightSwap: 'Make a double batch of filling and freeze rolled logs flat on a tray for instant crunch anytime.',
    stovetopSteps: [
      {
        title: 'Mix & chill filling',
        instruction: 'Fold micro-diced veg gently into seasoned pork; chill briefly so fats firm up before rolling.',
        timerLabel: 'Chill filling',
        timerSeconds: 300,
        cue: 'A cool mix seals faster and prevents tearing.',
      },
      {
        title: 'Roll tight cigar logs',
        instruction: 'Line a thin ribbon of filling along the edge, roll snugly, seal with water, and slice on a clean bias.',
        cue: 'Push air out gently as you roll so oil never blasts bubbles.',
      },
      {
        title: 'Fry until deep golden',
        instruction: 'Slide rolls seam-side down into medium-hot oil in small batches; turn occasionally until crisp and cooked through.',
        timerLabel: 'Fry batch',
        timerSeconds: 240,
        cue: 'Drain upright on a wire rack — paper towels alone steam the bottom soggy.',
      },
    ],
  },

  'tonkatsu-cabbage-slaw': {
    hook: 'Crispy pork cutlet balanced by cloud-light, paper-thin Japanese cabbage threads (sengiri) soaked icy crisp.',
    storyHeadline: 'Lightness meets crunch.',
    storyBody:
      'In Japanese teishoku sets, the mountain of hair-fine cabbage beside tonkatsu isn’t garnish — it cuts rich fried pork with clean sweetness. Mastering calm, steady 1 mm sengiri ribbons transforms everyday cabbage into restaurant magic.',
    flavors: [
      { label: 'Crisp', level: 5, note: 'Ice-shocked hairline cabbage pops with freshness' },
      { label: 'Sweet', level: 4, note: 'Thinly cut cell walls taste bright, never bitter' },
      { label: 'Savory', level: 4, note: 'Balances rich pork and tangy tonkatsu sauce' },
      { label: 'Refresh', level: 5, note: 'Palate cleanser between every golden bite' },
    ],
    ahaTitle: 'Why thick cabbage tastes harsh and dry',
    commonMistake:
      'Shredding wide 4–5 mm chunks perpendicular to tough ribs — feels waxy, chewy, and refuses to hold sesame dressing.',
    chefFix:
      'Stack flat inner leaves and shave 1–1.5 mm sengiri threads with a steady forward glide, then soak 5 min in ice water.',
    scrapTip: 'Freeze thick outer cabbage cores and tough ribs for rich vegetable dashi or miso soup.',
    saveDinnerTip: 'Cabbage looks slightly bruised? A brisk 5-minute ice-water plunge revives crispness instantly.',
    weeknightSwap: 'Quarter the cabbage into compact wedges first so your guide hand always stays rock-steady.',
    stovetopSteps: [
      {
        title: 'Ice-bath the cabbage threads',
        instruction: 'Submerge freshly cut sengiri cabbage in cold ice water to tighten crispness and rinse harsh sulfurs.',
        timerLabel: 'Ice crisp',
        timerSeconds: 300,
        cue: 'Spin or drain thoroughly — dry threads hold dressing without watering the cutlet.',
      },
      {
        title: 'Fry breaded cutlet golden',
        instruction: 'Cook breaded pork until deeply golden and cooked through, then drain cleanly on a rack.',
        timerLabel: 'Fry cutlet',
        timerSeconds: 300,
        cue: 'Rest 2 full minutes before slicing so crust stays anchored.',
      },
      {
        title: 'Slice & pile high',
        instruction: 'Use clean downward strokes to cut crisp pork strips beside a fluffy mound of chilled cabbage.',
        cue: 'Never saw back and forth through panko — crisp push-cuts keep crumbs intact.',
      },
    ],
  },

  'nikujaga-stew': {
    hook: 'Sweet-savory Japanese home stew built around tumbling rangiri carrots and softly beveled potatoes that never crumble.',
    storyHeadline: 'The hug of Japanese home cooking.',
    storyBody:
      'Nikujaga proves that smart knife geometry beats expensive ingredients. By cutting carrots in rolling rangiri facets and gently beveling potato edges, every piece stays intact and glossy inside a silky dashi-soy broth.',
    flavors: [
      { label: 'Comforting', level: 5, note: 'Tender roots bathed in sweet-savory dashi' },
      { label: 'Umami', level: 5, note: 'Beef/pork, onion, soy, and mirin harmonize' },
      { label: 'Sweet', level: 3, note: 'Gentle caramel note from simmered onions' },
      { label: 'Texture', level: 5, note: 'Zero broken potato mash muddying the broth' },
    ],
    ahaTitle: 'Why stew potatoes turn into cloudy mush',
    commonMistake:
      'Leaving sharp 90° raw corners on potatoes — edges bounce, chip off, and turn the clear broth chalky.',
    chefFix:
      'Roll carrots 90° between diagonal rangiri cuts and trim sharp potato corners slightly (mentori) so everything stays neat.',
    scrapTip: 'Toss thin potato bevel trims into mashed potato or quick cream soup.',
    saveDinnerTip: 'Broth evaporating too fast? Lower to a bare simmer and drape a foil drop-lid (otoshibuta) right on top.',
    weeknightSwap: 'Make it meat-free with thick shiitake halves — same relaxing knife practice.',
    stovetopSteps: [
      {
        title: 'Coat meat & roots lightly',
        instruction: 'Toss beef/pork, onions, carrots, and potatoes gently in a touch of oil just until glossy.',
        timerLabel: 'Sear & coat',
        timerSeconds: 180,
        cue: 'Just gloss the edges — no heavy charring needed.',
      },
      {
        title: 'Simmer under drop-lid',
        instruction: 'Add dashi, soy, mirin, and sugar; lay parchment/foil directly over ingredients and simmer gently.',
        timerLabel: 'Nikujaga simmer',
        timerSeconds: 1080,
        cue: 'Check tenderness with a toothpick through the largest carrot facet.',
      },
      {
        title: 'Rest for glossy soak',
        instruction: 'Turn off heat and let rest 5 minutes so sweet-savory broth settles deep inside the potatoes.',
        timerLabel: 'Rest stew',
        timerSeconds: 300,
        cue: 'Nikujaga always tastes deeper once slightly cooled from boiling.',
      },
    ],
  },

  'japanese-fruit-sando': {
    hook: 'Konbini-famous whipped cream fruit sandwiches where a single confident cross-section cut reveals jewel-like symmetry.',
    storyHeadline: 'Precision disguised as dessert.',
    storyBody:
      'One clean diagonal slice turns simple strawberries, kiwi, and pillowy milk bread into café art. It is the gentlest, most joyful exercise in straight-angle draw cuts and blade wiping.',
    flavors: [
      { label: 'Sweet', level: 4, note: 'Lightly sweetened cream lets fruit shine' },
      { label: 'Fresh', level: 5, note: 'Ripe juicy contrast inside soft milk bread' },
      { label: 'Visual Wow', level: 5, note: 'One clean pass creates crisp bakery cross-sections' },
      { label: 'Delicate', level: 5, note: 'Zero downward crush keeps cream spotless' },
    ],
    ahaTitle: 'Why fruit sandos smear and squish',
    commonMistake:
      'Cutting warm soft bread right after assembly with a dirty knife — cream explodes out the sides.',
    chefFix:
      'Chill wrapped sandwiches firmly first, mark the fruit centerline, then make one smooth draw-slice wiping the blade between cuts.',
    scrapTip: 'Toast trimmed bread crusts with butter and cinnamon sugar for instant café snack strips.',
    saveDinnerTip: 'Soft blade dragging cream? Run the knife under hot water, dry completely, then glide with zero pressure.',
    weeknightSwap: 'Freeze berries for 10 minutes before assembly for ultra-crisp edges on your first try.',
    stovetopSteps: [
      {
        title: 'Wrap & mark direction',
        instruction: 'Wrap snugly in plastic film and draw a small arrow marking where the strawberries sit for your cross-cut.',
        cue: 'That arrow guarantees you slice right through the jewel center.',
      },
      {
        title: 'Chill until cream sets',
        instruction: 'Refrigerate at least 20 minutes (or 10 minutes freezer boost) so layers lock into a clean block.',
        timerLabel: 'Chill sando',
        timerSeconds: 1200,
        cue: 'Firm cream = zero squishing.',
      },
      {
        title: 'Single clean draw-cut',
        instruction: 'Slice straight down with long heel-to-tip draws, wiping cream cleanly off both blade faces after every cut.',
        cue: 'Keep crusts trimmed flat last for sharp café edges.',
      },
    ],
  },

  'french-onion-soup': {
    hook: 'Deep amber broth built from patient pole-to-pole onion slicing so every strand melts sweet without turning to paste.',
    storyHeadline: 'Patience in a bowl.',
    storyBody:
      'French Onion Soup is the ultimate rhythm workout: four big onions become silky mahogany ribbons that perfume the whole house. Pole-to-pole slicing keeps fibers aligned so the onions caramelize evenly without dissolving into mush.',
    flavors: [
      { label: 'Sweet', level: 5, note: 'Slowly caramelized golden-brown onion sugars' },
      { label: 'Savory', level: 5, note: 'Rich browned fond deglazed with broth' },
      { label: 'Aromatic', level: 4, note: 'Sweet garlic, thyme, and black pepper depth' },
      { label: 'Comforting', level: 5, note: 'Built for crusty bread and bubbly cheese' },
    ],
    ahaTitle: 'Why half-moon onion slices vanish into sludge',
    commonMistake:
      'Cutting across the equator — short severed fibers spill water fast and break into paste over a 40-minute cook.',
    chefFix:
      'Slice strictly pole-to-pole (root to stem) at uniform 3 mm thickness — ribbons stay distinct, glossy, and evenly browned.',
    scrapTip: 'Wash clean golden onion skins and simmer in beef/veg stock for natural rich amber color.',
    saveDinnerTip: 'Brown bits getting dark too fast? Deglaze immediately with 2 tbsp water and lower heat one notch.',
    weeknightSwap: 'Add a tiny pinch of salt early to draw moisture out and speed caramelization by 10 minutes.',
    stovetopSteps: [
      {
        title: 'Sweat onions down',
        instruction: 'Toss sliced onions in butter and oil with a pinch of salt; cook medium-low until limp and translucent.',
        timerLabel: 'Sweat onions',
        timerSeconds: 600,
        cue: 'Stir every couple minutes — keep moisture moving evenly.',
      },
      {
        title: 'Caramelize deep amber',
        instruction: 'Lower heat, scrape golden fond cleanly from the pan floor, and deepen to rich mahogany.',
        timerLabel: 'Caramelize',
        timerSeconds: 1800,
        cue: 'Patience beats rushing high heat (burnt edges taste bitter).',
      },
      {
        title: 'Deglaze & simmer broth',
        instruction: 'Add smashed garlic, splash wine/vinegar/stock to lift every browned bit, then simmer into glossy broth.',
        timerLabel: 'Broth simmer',
        timerSeconds: 900,
        cue: 'Taste salt & black pepper right before laddling under toasted bread.',
      },
    ],
  },

  'ratatouille-confit-byaldi': {
    hook: 'Vibrant shingled Provencal vegetables where paper-even 2 mm paysanne rounds roast at the exact same second.',
    storyHeadline: 'Every slice matters.',
    storyBody:
      'Confit Byaldi turns humble zucchini, squash, and firm tomatoes into a jaw-dropping spiral. This dish teaches your eyes to trust uniformity — when every coin matches thickness, every bite softens in harmony.',
    flavors: [
      { label: 'Sweet-Herb', level: 5, note: 'Bright basil, thyme, and roasted piperade' },
      { label: 'Umami', level: 4, note: 'Concentrated tomato and red pepper depth' },
      { label: 'Visual Wow', level: 5, note: 'Tightly shingled spirals bake like art' },
      { label: 'Tender', level: 5, note: 'Even 2 mm rounds cook cleanly together' },
    ],
    ahaTitle: 'Why some rounds burn while others stay crunchy',
    commonMistake:
      'Freehanding wedges from 1 mm up to 6 mm thick in the same baking dish.',
    chefFix:
      'Check stack parity every 5 slices — uniform 2 mm coins turn jammy and tender right on cue together.',
    scrapTip: 'Dice odd curved zucchini and tomato end-caps right into the hidden bottom piperade sauce.',
    saveDinnerTip: 'Top browning too quickly? Cover loosely with parchment and drop oven temp slightly.',
    weeknightSwap: 'Make a fast skillet version with slightly thicker 4 mm coins if short on baking time.',
    stovetopSteps: [
      {
        title: 'Cook silky piperade base',
        instruction: 'Soften micro-diced bell pepper and aromatics gently in olive oil until sweet and spreadable.',
        timerLabel: 'Piperade base',
        timerSeconds: 480,
        cue: 'Smooth across the pan floor as a flavorful bed for your shingled coins.',
      },
      {
        title: 'Shingle uniform rounds',
        instruction: 'Alternate tomato and zucchini coins standing upright/overlapping in tight neat rows over the sauce.',
        cue: 'Brush lightly with olive oil, salt, and cracked pepper.',
      },
      {
        title: 'Roast covered, then finish bright',
        instruction: 'Bake covered until tender throughout, then uncover briefly for delicate caramelized edges.',
        timerLabel: 'Roast covered',
        timerSeconds: 2100,
        cue: 'Scatter fresh herb ribbons after pulling from heat.',
      },
    ],
  },

  'pico-de-gallo': {
    hook: 'Dry, bright, jewel-crisp fresh salsa built entirely from knife control — zero blender, zero watery slush.',
    storyHeadline: 'Crunch in every scoop.',
    storyBody:
      'Great Pico de Gallo lives and dies by the board. Seeded tomato concassé, sharp white-onion brunoise, jalapeño fine dice, and crisp single-pass cilantro come together in ten brisk minutes with pure flavor pop.',
    flavors: [
      { label: 'Bright', level: 5, note: 'Fresh lime juice wakes up every crisp cube' },
      { label: 'Crisp', level: 5, note: 'Seed-free tomato walls never turn watery' },
      { label: 'Aromatic', level: 5, note: 'Sharp onion, chile spark, and fresh cilantro' },
      { label: 'Fresh Heat', level: 3, note: 'Easy to dial down by stripping chile ribs' },
    ],
    ahaTitle: 'Why homemade salsa turns into watery soup',
    commonMistake:
      'Chopping tomato seeds straight into the bowl and smashing cilantro back and forth until it turns dark green.',
    chefFix:
      'Scoop out watery seed gel for crisp tomato concassé, and bundle cilantro tightly for one clean gentle chiffonade pass.',
    scrapTip: 'Blend leftover tomato seed gel with lime and salt into an instant chilled savory dressing or rice cooker liquid.',
    saveDinnerTip: 'Too sharp from raw onion? Rinse diced onion in cool water for 10 seconds, drain dry, then toss in lime.',
    weeknightSwap: 'No jalapeño comfort? Swap in crisp green bell pepper brunoise for crunchy brightness with zero heat.',
    stovetopSteps: [
      {
        title: 'Salt tomatoes lightly first',
        instruction: 'Toss crisp concassé tomato cubes with a pinch of salt inside a strainer for 2 minutes if extra juicy.',
        timerLabel: 'Drain edge',
        timerSeconds: 120,
        cue: 'Draws excess water so chips never turn soggy.',
      },
      {
        title: 'Fold aromatics & lime',
        instruction: 'Combine white onion, jalapeño, tomato, and lime juice gently with a spoon — zero mashing.',
        cue: 'Add salt gradually until flavors suddenly pop bright.',
      },
      {
        title: 'Rest 10 min & finish cilantro',
        instruction: 'Let lime soften the onion sharpness slightly before tossing in freshly sliced cilantro ribbons.',
        timerLabel: 'Marinate lime',
        timerSeconds: 600,
        cue: 'Taste once more — acid and crunch should feel electric.',
      },
    ],
  },

  'mango-lime-ceviche': {
    hook: 'Sweet ripe mango cubes, silky avocado dice, and hairline red onion ribbons marinated bright in lime.',
    storyHeadline: 'Sunshine on a crisp tostada.',
    storyBody:
      'Working with ripe soft fruit teaches knife gentleness. Instead of pressing down and bruising mango or avocado, clean scoring and shallow draw-cuts yield restaurant-worthy jewel cubes every single time.',
    flavors: [
      { label: 'Bright', level: 5, note: 'Fresh citrus cuts sweet mango richness' },
      { label: 'Sweet', level: 4, note: 'Firm-ripe golden mango pops against salt' },
      { label: 'Silky', level: 4, note: 'Clean cubed avocado coats every bite' },
      { label: 'Crisp', level: 4, note: 'Paper-thin red onion curls soften in lime' },
    ],
    ahaTitle: 'Why avocado and mango turn mushy in the bowl',
    commonMistake:
      'Using a heavy pushing motion and stirring vigorously after mixing — smears silky cubes into guacamole.',
    chefFix:
      'Score cheeks cleanly to the skin, flex open, lift with a shallow blade glide, and fold gently with lime right before serving.',
    scrapTip: 'Blend odd mango pit trims with lime juice and a pinch of chili for a quick chilled drink or glaze.',
    saveDinnerTip: 'Red onion biting too strong? Soak thin strips in lime + pinch of salt for 5 minutes before folding fruit in.',
    weeknightSwap: 'Chill slightly firm mango for 15 minutes so cubes cut razor clean.',
    stovetopSteps: [
      {
        title: 'Quick-pickle red onion',
        instruction: 'Toss thin pole-to-pole red onion strips directly in fresh lime juice and a pinch of salt.',
        timerLabel: 'Pickle onion',
        timerSeconds: 300,
        cue: 'Onions turn jewel pink and lose harsh bite.',
      },
      {
        title: 'Fold firm mango cubes',
        instruction: 'Slip cubed mango into the citrus bowl gently using broad turning folds.',
        cue: 'Keep mango pieces cold and distinct.',
      },
      {
        title: 'Add avocado last',
        instruction: 'Fold avocado cubes on top right before serving with a touch of flaky salt and lime zest.',
        cue: 'Serves best chilled immediately — zero stirring crush.',
      },
    ],
  },

  'pad-thai': {
    hook: 'High-heat wok flash-cooking where slim uniform julienne carrots and fine shallots cook crisp in ninety seconds flat.',
    storyHeadline: 'Ready before the pan cools.',
    storyBody:
      'In a screaming-hot wok, there is zero time to chop mid-cook. Pad Thai is pure mise-en-place discipline: slice thin shallots and matchstick carrots up front, park them in order, and dinner lands fast and glossy.',
    flavors: [
      { label: 'Sweet-Tangy', level: 5, note: 'Tamarind-palm glaze coats every noodle' },
      { label: 'Savory', level: 5, note: 'Deep umami bloom from shallots and sauce' },
      { label: 'Crisp', level: 4, note: 'Slim julienne carrot keeps playful snap' },
      { label: 'Fast Heat', level: 5, note: 'Whole stir-fry wraps in under 5 minutes' },
    ],
    ahaTitle: 'Why stir-fry carrots stay hard while noodles turn mushy',
    commonMistake:
      'Cutting bulky thick carrot coins that need 6 minutes while the wok only runs 90 seconds.',
    chefFix:
      'Slice slim 3 mm julienne matchsticks — high surface area lets carrots soften crisp right alongside rice noodles.',
    scrapTip: 'Save carrot plank edges for fried rice, ramen topping, or crisp slaw.',
    saveDinnerTip: 'Wok pan crowding? Cook noodles in a quick split batch so they char slightly instead of steaming.',
    weeknightSwap: 'Prep all bowls next to the stove BEFORE lighting the burner — stress disappears instantly.',
    stovetopSteps: [
      {
        title: 'Soak noodles warm',
        instruction: 'Soak flat rice noodles in warm water until bendable but still firm at the core — never boiled.',
        timerLabel: 'Soak noodles',
        timerSeconds: 480,
        cue: 'Under-soak slightly; they finish in the hot wok sauce.',
      },
      {
        title: 'Flash aromatics & carrots',
        instruction: 'Sizzle sliced Thai shallots briefly, add julienne carrots, and toss fast over lively heat.',
        timerLabel: 'Wok flash',
        timerSeconds: 90,
        cue: 'Keep everything moving briskly so shallots smell nutty, never charred.',
      },
      {
        title: 'Toss noodles, glaze & greens',
        instruction: 'Fold drained noodles and sauce together until glossy and springy, finishing with fresh scallion.',
        timerLabel: 'Glaze toss',
        timerSeconds: 120,
        cue: 'Pull off heat the moment liquid absorbs — glossy beats dry.',
      },
    ],
  },

  'som-tum-papaya': {
    hook: 'Electric Thai green papaya salad built on rhythmic crisp shreds that grab tangy lime, chili, and fish sauce.',
    storyHeadline: 'Bright, loud, unforgettable.',
    storyBody:
      'Som Tum teaches a completely different blade rhythm: creating snappy, fibrous green papaya shreds and bright bias beans that soak up sweet-sour-spicy dressing without ever going limp.',
    flavors: [
      { label: 'Sour', level: 5, note: 'Bright lime hits first and lingers clean' },
      { label: 'Crisp', level: 5, note: 'Green papaya shreds snap loudly every bite' },
      { label: 'Savory', level: 4, note: 'Salty fish sauce rounds bright citrus' },
      { label: 'Electric Heat', level: 4, note: 'Crushed garlic and chile awaken the palate' },
    ],
    ahaTitle: 'Why grated papaya goes limp in 3 minutes',
    commonMistake:
      'Running papaya over a blunt fine box grater — rips cells open so dressing pools watery at the bottom.',
    chefFix:
      'Score lengthwise and shave clean crisp julienne strips with a sharp knife, then chill briefly before dressing.',
    scrapTip: 'Save extra papaya strips dry in a sealed chilled box with damp towel for instant next-day crunch.',
    saveDinnerTip: 'Dressing too intense? Toss in an extra wedge of crushed tomato or cabbage crunch to soften the edge.',
    weeknightSwap: 'No green papaya? Crisp Granny Smith apple or daikon julienne works brilliantly with the exact same cut.',
    stovetopSteps: [
      {
        title: 'Bruise garlic & chili',
        instruction: 'Lightly crush garlic and chili to wake up essential oils without pulverizing into bitter paste.',
        cue: 'Gentle pressing unlocks bright aroma fast.',
      },
      {
        title: 'Tumble crisp bias beans & tomato',
        instruction: 'Add trimmed long beans and tomato wedges; lightly press so juice marries the lime dressing.',
        cue: 'Crack beans just enough for flavor to sneak in.',
      },
      {
        title: 'Toss papaya shreds cold',
        instruction: 'Fold crisp papaya strands through the dressing last and serve immediately while cold and crunchy.',
        cue: 'Plate high with roasted peanuts or steamed rice.',
      },
    ],
  },

  'soffritto-ragu': {
    hook: 'Velvety Italian Sunday sauce anchored by an invisible micro-diced trinity of onion, carrot, and celery.',
    storyHeadline: 'The secret behind every great pasta.',
    storyBody:
      'Ask an Italian nonna what gives slow ragù its silkiness and she points straight to the cutting board. Fine, uniform soffritto melts quietly into the sauce so there are no clunky chunks — just deep sweet richness.',
    flavors: [
      { label: 'Umami', level: 5, note: 'Melted soffritto builds deep savory backbone' },
      { label: 'Richness', level: 5, note: 'Slow simmer rounds tomatoes silky smooth' },
      { label: 'Sweet', level: 4, note: 'Carrot and onion bring natural warmth' },
      { label: 'Aromatic', level: 4, note: 'Clean celery lift keeps heavy ragù balanced' },
    ],
    ahaTitle: 'Why chunky soffritto ruins smooth meat sauce',
    commonMistake:
      'Throwing rough uneven carrot and celery chunks into the pot — they remain stubbornly gritty hours later.',
    chefFix:
      'Cut onion, carrot, and celery to the same tight 3 mm brunoise — every cube melts evenly into one glossy base.',
    scrapTip: 'Freeze celery leaves, carrot ends, and onion skins together for an effortless homemade broth bag.',
    saveDinnerTip: 'Sauce getting tight while simmering? Stir in a splash of starchy pasta cooking water for silky gloss.',
    weeknightSwap: 'Freeze extra diced soffritto flat in zip bags so Tuesday night pasta starts in 30 seconds.',
    stovetopSteps: [
      {
        title: 'Sweat soffritto slow (zero brown!)',
        instruction: 'Cook uniform diced onion, carrot, and celery gently in olive oil and a pinch of salt until soft and glossy.',
        timerLabel: 'Sweat soffritto',
        timerSeconds: 600,
        cue: 'Soft, fragrant, and sweet — lower heat if any piece begins browning.',
      },
      {
        title: 'Brown protein & bloom paste',
        instruction: 'Add meat and tomato paste; cook until deep savory aroma fills the kitchen.',
        timerLabel: 'Bloom & brown',
        timerSeconds: 360,
        cue: 'Scrape golden fond cleanly from the pan floor.',
      },
      {
        title: 'Simmer velvety low',
        instruction: 'Pour tomatoes and stock; leave barely bubbling until sauce clings thick and glossy to a spoon.',
        timerLabel: 'Ragù simmer',
        timerSeconds: 2400,
        cue: 'Stir occasionally — patience builds restaurant depth.',
      },
    ],
  },

  'caprese-bruschetta': {
    hook: 'Peak-season simplicity where clean 8 mm tomato slabs and bruise-free basil chiffonade do 100% of the talking.',
    storyHeadline: 'Nowhere to hide — pure blade craft.',
    storyBody:
      'When a dish uses only three ingredients, how you slice them IS the recipe. Smooth draw-cuts keep juicy tomato walls crisp and upright while stacked single-pass basil ribbons shine bright emerald with zero blackened edges.',
    flavors: [
      { label: 'Fresh', level: 5, note: 'Ripe juicy tomato shines untouched' },
      { label: 'Aromatic', level: 5, note: 'Clean chiffonade lifts volatile basil oils' },
      { label: 'Rich', level: 3, note: 'Creamy mozzarella and olive oil balance acid' },
      { label: 'Delicate', level: 5, note: 'Gentle draw-cuts protect tender texture' },
    ],
    ahaTitle: 'Why chopped basil turns black on your cutting board',
    commonMistake:
      'Sawing or rocking repeatedly over damp herbs — leaves green stains on the wood and turns ribbons dark brown.',
    chefFix:
      'Stack dry basil leaves neat, roll loosely like a cigar, and slice once cleanly with a forward glide.',
    scrapTip: 'Steep thick basil stems directly in warm olive oil or tomato sauce for bonus herb aroma.',
    saveDinnerTip: 'Ripe tomatoes super soft? Switch briefly to a sharp serrated blade for crisp crush-free slabs.',
    weeknightSwap: 'Brush toasted bread slices with a peeled raw garlic clove for instant savory fragrance without extra chopping.',
    stovetopSteps: [
      {
        title: 'Toast bread golden',
        instruction: 'Crisp thick slices in a skillet or toaster until edges turn lightly golden with a warm chew.',
        timerLabel: 'Toast bread',
        timerSeconds: 180,
        cue: 'Rub gently with raw garlic while toast is still warm.',
      },
      {
        title: 'Shingle tomato slabs',
        instruction: 'Alternate even 8 mm tomato rounds cleanly on a cool platter with a light pinch of flaky salt.',
        cue: 'Let sit 2 minutes so salt pulls bright juice to the surface.',
      },
      {
        title: 'Finish with emerald ribbons',
        instruction: 'Scatter single-pass basil chiffonade right before serving alongside generous olive oil.',
        cue: 'Never cut basil early — slice last so edges stay glowing green.',
      },
    ],
  },
  ...EXPANDED_DISH_GUIDES,
};
