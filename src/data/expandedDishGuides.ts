import type { DishGuide } from './dishGuideTypes';

export const EXPANDED_DISH_GUIDES: Record<string, DishGuide> = {
  'beef-caldereta': {
    hook: 'Rich Filipino fiesta tomato-stewed beef teaching the exact size contrast between 20 mm Large Dice potatoes and 12 mm Medium Dice carrots & peppers.',
    storyHeadline: 'Size is your timer.',
    storyBody:
      'In a slow-simmered tomato stew, potatoes and carrots cook at totally different speeds. Cutting potatoes into bold 20 mm cubes while keeping denser carrots at 12 mm ensures every vegetable finishes tender at the exact same moment.',
    flavors: [
      { label: 'Savory', level: 5, note: 'Deep braised beef and rich liver-tomato body' },
      { label: 'Comforting', level: 5, note: 'Made for steaming heaps of white rice' },
      { label: 'Sweet-Bright', level: 3, note: 'Crisp red bell pepper and sweet carrot finish' },
    ],
    ahaTitle: 'Why Caldereta potatoes disintegrate before carrots soften',
    commonMistake: 'Dicing potatoes and carrots the same size and dropping them in together.',
    chefFix: 'Cut potatoes to 20 mm (Large Dice) and denser carrots to 12 mm (Medium Dice); pan-sear potatoes 2 minutes first to lock their golden crust.',
    scrapTip: 'Toss squared potato trimmings into the simmering stew — they melt down naturally to thicken the tomato sauce.',
    saveDinnerTip: 'Sauce too thick? Loosen with a splash of hot beef stock or water and adjust with fish sauce.',
    weeknightSwap: 'Use boneless beef chuck cut into 3 cm cubes for faster braising.',
    stovetopSteps: [
      { title: 'Pan-sear potato cubes', instruction: 'Brown 20 mm potato cubes in hot oil until golden on the edges, then lift out.', timerLabel: 'Sear potatoes', timerSeconds: 180, cue: 'Sealed crust keeps cubes intact later.' },
      { title: 'Braise beef in tomato base', instruction: 'Simmer seared beef with garlic, onions, tomato sauce, and stock until fork-tender.', timerLabel: 'Beef braise', timerSeconds: 2700, cue: 'Keep a gentle bubble, lid slightly cracked.' },
      { title: 'Add carrots, potatoes & peppers', instruction: 'Simmer 12 mm carrots 5 minutes, return seared potatoes, then fold in crisp red bell peppers for the final 3 minutes.', timerLabel: 'Veg finish', timerSeconds: 480, cue: 'Stop while peppers still gleam bright red.' },
    ],
  },
  'tonjiru-miso-soup': {
    hook: 'Japan’s soulful cold-weather pork & root miso soup showcasing textbook Hangetsu half-moons and Ichōgiri ginkgo-leaf quarter-rounds.',
    storyHeadline: 'Two shapes, one perfect simmer.',
    storyBody:
      'Tonjiru is where Japanese home knife craft shines brightest: thin 5 mm daikon half-moons turn glassy-sweet right alongside petite 3–4 mm ginkgo-leaf carrots, all finished off-heat with fragrant miso.',
    flavors: [
      { label: 'Umami', level: 5, note: 'Pork belly fat meets dashi and fermented miso' },
      { label: 'Comforting', level: 5, note: 'Deeply warming weeknight staple' },
      { label: 'Clean', level: 4, note: 'Sweet root vegetables and crisp scallions' },
    ],
    ahaTitle: 'Why boiling miso dulls the whole pot',
    commonMistake: 'Boiling the soup hard after stirring in miso — drives off delicate aroma.',
    chefFix: 'Simmer your Hangetsu daikon and Ichōgiri carrots in dashi first, then drop heat to a whisper before whisking miso through a strainer.',
    scrapTip: 'Simmer daikon peels in a quick splash of soy, mirin, and sesame oil for crunchy kinpira.',
    saveDinnerTip: 'Broth tastes flat? A tiny splash of toasted sesame oil or grated ginger wakes it right up.',
    weeknightSwap: 'Instant dashi granules work seamlessly when you’re short on time.',
    stovetopSteps: [
      { title: 'Render pork & coat roots', instruction: 'Sauté thin pork slices briefly in sesame oil, then tumble in Hangetsu daikon and Ichōgiri carrots.', timerLabel: 'Coat roots', timerSeconds: 120, cue: 'Glossy sheen locks in root flavor.' },
      { title: 'Simmer in dashi', instruction: 'Pour in dashi, skim foam, and simmer gently until daikon turns translucent.', timerLabel: 'Root simmer', timerSeconds: 720, cue: 'Test carrot with a chopstick.' },
      { title: 'Dissolve miso off-heat', instruction: 'Kill the flame, melt miso through a ladle, and top with fresh diagonal scallions.', cue: 'Never boil after miso enters.' },
    ],
  },
  'daikon-carrot-sunomono': {
    hook: 'Chilled Japanese sweet-vinegar salad built around uniform 3 mm Tanzaku rectangular wish-strips that pickle crisp in 15 minutes.',
    storyHeadline: 'Precision makes quick pickles sing.',
    storyBody:
      'Thin rectangular wish-strips expose maximum surface area to salt and rice vinegar while staying flat and neat on chopsticks — turning raw roots into a bright palate cleanser in minutes.',
    flavors: [
      { label: 'Tangy', level: 5, note: 'Clean rice vinegar balanced with gentle sweetness' },
      { label: 'Crisp', level: 5, note: 'Salted-and-squeezed 3 mm tiles snap cleanly' },
      { label: 'Refreshing', level: 5, note: 'Zero stove required' },
    ],
    ahaTitle: 'Why watery sunomono loses its punch',
    commonMistake: 'Pouring vinegar straight onto unsalted raw daikon — water bleeds out and dilutes the dressing.',
    chefFix: 'Toss cut Tanzaku strips with a pinch of salt for 10 minutes, then squeeze firmly dry before dressing.',
    scrapTip: 'Save squared daikon edges for miso soup.',
    saveDinnerTip: 'Too sharp? Stir in half a teaspoon of mirin or honey.',
    weeknightSwap: 'Add thinly sliced cucumber wish-strips for cool green contrast.',
    stovetopSteps: [
      { title: 'Salt-cure Tanzaku strips', instruction: 'Toss daikon and carrot wish-strips with ½ tsp salt and let rest 10 minutes.', timerLabel: 'Salt cure', timerSeconds: 600, cue: 'Strips turn flexible without snapping.' },
      { title: 'Squeeze dry & dress', instruction: 'Press out excess liquid firmly, then toss in rice vinegar, sugar, and toasted sesame.', cue: 'Serve chilled right away.' },
    ],
  },
  'sashimi-daikon-tsuma': {
    hook: 'The classic Japanese apprentice benchmark: rotary-peel a cylinder of daikon into one continuous translucent Katsuramuki sheet, then cut wispy ice-crisp threads.',
    storyHeadline: 'Patience in every millimeter.',
    storyBody:
      'Katsuramuki turns a humble radish into gossamer silk. Even a short 10 cm continuous ribbon yields springy, ice-cold sashimi threads that taste impossibly crisp compared to a box grater.',
    flavors: [
      { label: 'Crisp', level: 5, note: 'Ice-shocked 1 mm threads curl like glass' },
      { label: 'Clean', level: 5, note: 'Neutral palate cleanser for rich fish' },
      { label: 'Precision', level: 5, note: 'Pure blade discipline' },
    ],
    ahaTitle: 'Why hand-cut tsuma beats a mandoline or grater',
    commonMistake: 'Grating daikon rips cell walls open, leaving soggy, overly pungent shreds.',
    chefFix: 'Rotary-peeling along the grain with a razor edge keeps cells sealed so threads stay sweet and bouncy.',
    scrapTip: 'Dice the leftover central daikon core into miso soup or quick pickles.',
    saveDinnerTip: 'Sheet broke early? No stress — stack shorter translucent pieces and slice them cleanly into Sengiri threads anyway.',
    weeknightSwap: 'Practice on a wide 5 cm drum first — shorter cylinders are far easier to rotate evenly.',
    stovetopSteps: [
      { title: 'Ice-bath shock', instruction: 'Submerge sliced 1 mm daikon threads in a bowl of ice water for 5 minutes.', timerLabel: 'Ice crisp', timerSeconds: 300, cue: 'Threads spring into crisp curls.' },
      { title: 'Drain bone-dry & mound', instruction: 'Spin or press gently in a clean towel so zero water pools beneath sashimi.', cue: 'Light, airy, cloud-like height.' },
    ],
  },
  'pai-huang-gua': {
    hook: 'Sichuan’s iconic chilled smashed cucumber salad — proving a controlled cleaver smash traps 3× more garlic-chili vinegar than clean knife slices.',
    storyHeadline: 'Break the rules on purpose.',
    storyBody:
      'Clean knife slices leave slick walls that chili oil slides straight off. One confident palm-press with the flat of your blade cracks open craggy ridges that drink up Chinkiang black vinegar, minced garlic, and roasted chili crisp.',
    flavors: [
      { label: 'Tangy', level: 5, note: 'Aged Chinkiang black vinegar brightness' },
      { label: 'Garlicky', level: 5, note: 'Smashed raw garlic steeped in vinegar' },
      { label: 'Crisp', level: 5, note: 'Ice-cold fractured cucumber crunch' },
    ],
    ahaTitle: 'Why sliced cucumber salads go watery and bland',
    commonMistake: 'Cutting smooth neat rounds and skipping the 10-minute salt drain.',
    chefFix: 'Smash to create craggy pockets, salt-drain 10 minutes over a colander, then toss right before serving.',
    scrapTip: 'Drizzle leftover garlic-chili vinegar from the bowl over steamed rice or dumplings.',
    saveDinnerTip: 'No black vinegar? Combine rice vinegar with a few drops of dark soy or balsamic.',
    weeknightSwap: 'Zero stove needed — chills while your main dish cooks.',
    stovetopSteps: [
      { title: 'Salt-drain smashed chunks', instruction: 'Toss craggy cucumber pieces with ½ tsp salt and sugar in a strainer for 10 minutes.', timerLabel: 'Drain water', timerSeconds: 600, cue: 'Draws out watery dilution.' },
      { title: 'Steep garlic & toss', instruction: 'Shake cucumbers dry, pour over garlic-vinegar-chili oil dressing, and fold in fresh cilantro bias sprigs.', cue: 'Serve immediately while ice-crisp.' },
    ],
  },
  'kung-pao-stir-fry': {
    hook: 'High-heat Sichuan wok geometry: 14 mm diamond bell-pepper lozenges, cross-fiber ginger matchsticks, and bold scallion batons.',
    storyHeadline: 'Cut for the wok, cook in three minutes.',
    storyBody:
      'A blazing wok leaves zero time to chop mid-cook. Prepping crisp diamond bell-pepper lozenges, cross-fiber ginger julienne, and separated white/green scallion batons turns dinner into a 3-minute choreography.',
    flavors: [
      { label: 'Savory-Tangy', level: 5, note: 'Classic Gong Bao sweet-sour soy glaze' },
      { label: 'Aromatic', level: 5, note: 'Ginger threads and blistered scallion whites' },
      { label: 'Crisp', level: 4, note: 'Flash-seared diamond peppers and roasted peanuts' },
    ],
    ahaTitle: 'Why wok ginger tastes stringy if cut wrong',
    commonMistake: 'Slicing ginger lengthwise along the knob — leaves tough woody threads.',
    chefFix: 'Slice crosswise into thin 2 mm coins FIRST to sever fibers, then shingle and cut fine julienne.',
    scrapTip: 'Steep trimmed scallion roots and ginger peel in hot water for quick aromatic tea or broth.',
    saveDinnerTip: 'Wok crowding and steaming? Sear peppers in a hot skillet first, pull out, then toss back in with sauce.',
    weeknightSwap: 'Works identically with diced chicken thigh, firm tofu, or mushrooms.',
    stovetopSteps: [
      { title: 'Bloom ginger & scallion whites', instruction: 'Flash-fry ginger julienne, dried chilies, and white scallion batons in smoking oil 20 seconds.', timerLabel: 'Bloom wok', timerSeconds: 20, cue: 'Fragrant, never blackened.' },
      { title: 'Blister diamond peppers', instruction: 'Toss 14 mm bell-pepper lozenges over high heat until edges blister slightly.', timerLabel: 'Sear peppers', timerSeconds: 90, cue: 'Crisp-tender snap.' },
      { title: 'Glaze & finish greens', instruction: 'Splash in Gong Bao sauce, toss until glossy, then kill heat and fold in scallion greens and peanuts.', cue: 'Serve immediately over hot rice.' },
    ],
  },
  'sicilian-citrus-salad': {
    hook: 'Sunlit Sicilian Insalata di Arance — pitting pure membrane-free Citrus Suprême segments against paper-thin pole-to-pole red onion and creamy avocado.',
    storyHeadline: 'Zero pith, pure sunshine.',
    storyBody:
      'When you strip away bitter white pith and chewy segment membranes, an everyday orange transforms into luminous, sweet jewels that turn good olive oil and flaky salt into an unforgettable plated salad.',
    flavors: [
      { label: 'Bright', level: 5, note: 'Bursting sweet-tart citrus segments' },
      { label: 'Rich', level: 4, note: 'Velvety avocado cubes and peppery olive oil' },
      { label: 'Crisp', level: 4, note: 'Sweet paper-thin pole-to-pole red onion' },
    ],
    ahaTitle: 'Why raw red onion feels harsh in salads',
    commonMistake: 'Cutting thick crosswise rings that rupture sulfur cells.',
    chefFix: 'Slice paper-thin 1.5 mm pole-to-pole with the grain and give them a 5-minute cold-water rinse.',
    scrapTip: 'Zest the orange cleanly with a microplane BEFORE peeling for pastry or vinaigrettes.',
    saveDinnerTip: 'Avocado slightly firm? Slice into thin fans instead of cubes so every bite stays tender.',
    weeknightSwap: 'Add shaved fennel bulb or toasted pistachios for restaurant crunch.',
    stovetopSteps: [
      { title: 'Chill red onion plumes', instruction: 'Soak 1.5 mm pole-to-pole red onion slices in cold water 5 minutes, then drain dry.', timerLabel: 'Crisp onion', timerSeconds: 300, cue: 'Sweet crunch with zero sting.' },
      { title: 'Compose & dress', instruction: 'Arrange orange suprêmes, avocado cubes, and red onion; whisk squeezed orange-core juice with olive oil and drizzle.', cue: 'Finish with flaky sea salt.' },
    ],
  },
  'bistro-pommes-pont-neuf': {
    hook: 'Escoffier’s classic baton duo: thick 20 mm Pommes Pont-Neuf steak fries paired with crisp 6 mm carrot and celery Bâtonnet crudités.',
    storyHeadline: 'Two batons, total control.',
    storyBody:
      'Squaring off a curved root into clean geometric bricks is the single habit that separates chaotic home chopping from effortless French kitchen rhythm.',
    flavors: [
      { label: 'Crisp', level: 5, note: 'Double-fried golden crust with fluffy core' },
      { label: 'Fresh', level: 4, note: 'Ice-chilled carrot & celery bâtonnets' },
      { label: 'Savory', level: 4, note: 'Flaky salt and herb aioli dip' },
    ],
    ahaTitle: 'Why homemade fries turn limp two minutes out of the pan',
    commonMistake: 'Single-frying unsoaked wet batons at one temperature.',
    chefFix: 'Rinse cut 20 mm batons in cold water to wash off starch, pat bone-dry, fry once gently to cook through, then flash-fry hot to crisp.',
    scrapTip: 'Boil squared potato trimmings 10 minutes and mash with butter — zero waste.',
    saveDinnerTip: 'No deep-fryer? Parboil 20 mm batons 5 minutes in salted water, rough up in olive oil, and roast at 220°C.',
    weeknightSwap: 'Serve crudités with quick lemon-garlic yogurt dip while potatoes crisp.',
    stovetopSteps: [
      { title: 'Rinse & dry batons', instruction: 'Soak 20 mm Pont-Neuf batons in cold water 10 minutes, drain, and towel bone-dry.', timerLabel: 'Starch soak', timerSeconds: 600, cue: 'Dry surface = blistered crunch.' },
      { title: 'First cook (gentle)', instruction: 'Cook batons at 140°C (or parboil) until tender without browning, then cool 5 min.', timerLabel: 'First fry', timerSeconds: 360, cue: 'Yields gently to a skewer.' },
      { title: 'Crisp finish', instruction: 'Crisp at 190°C (or hot oven) until deeply golden; salt immediately and plate with chilled bâtonnets.', timerLabel: 'Crisp fry', timerSeconds: 180, cue: 'Audible crunch.' },
    ],
  },
  'garlic-hasselback-potatoes': {
    hook: 'Chopstick-guarded 3 mm accordion potatoes roasted lace-crisp with 1.5 mm Fine Brunoise shallot-garlic butter tucked into every fan.',
    storyHeadline: 'Two chopsticks change everything.',
    storyBody:
      'Laying two wooden chopsticks beside a potato turns an intimidating restaurant cut into foolproof fun — giving you 25 crispy golden fins anchored to a creamy roasted heart.',
    flavors: [
      { label: 'Crisp', level: 5, note: '25 butter-basted lace edges per potato' },
      { label: 'Rich', level: 5, note: 'Melted fine-brunoise shallot herb butter' },
      { label: 'Comforting', level: 5, note: 'Creamy baked interior' },
    ],
    ahaTitle: 'Why raw garlic burns bitter on top of Hasselbacks',
    commonMistake: 'Brushing minced garlic on at minute zero of a 50-minute high-heat roast.',
    chefFix: 'Roast first with plain oil/butter until fins fan open, then brush Fine Brunoise shallot-garlic butter in for the final 10 minutes.',
    scrapTip: 'Roast the trimmed bottom potato slivers right beside the potatoes as chef snacks.',
    saveDinnerTip: 'Potato taking long? Cover loosely with foil for 15 minutes to steam core, then uncover to crisp.',
    weeknightSwap: 'Use baby Yukon potatoes for a 30-minute weeknight version.',
    stovetopSteps: [
      { title: 'Initial roast to fan fins', instruction: 'Brush sliced potatoes with olive oil and salt; roast at 210°C until slices begin separating.', timerLabel: 'Initial roast', timerSeconds: 2100, cue: 'Fins visibly fan apart.' },
      { title: 'Baste shallot-garlic butter', instruction: 'Brush warm Fine Brunoise shallot & garlic butter generously between open fins and roast to deep gold.', timerLabel: 'Crisp finish', timerSeconds: 720, cue: 'Lacy brown edges, tender center.' },
    ],
  },
  'glazed-carrots-tourne': {
    hook: 'Auguste Escoffier’s classic 7-sided turned carrots simmered to a mirror shine in butter emulsion with imperceptible Fine Brunoise shallot.',
    storyHeadline: 'No sharp corners left behind.',
    storyBody:
      'Turning vegetables into 7-sided barrels isn’t just kitchen theater: removing fragile 90° edges prevents breakage in bubbling butter-glaze and teaches effortless paring-knife control.',
    flavors: [
      { label: 'Sweet', level: 5, note: 'Concentrated natural carrot sugars' },
      { label: 'Rich', level: 4, note: 'Emulsified glossy butter glaze' },
      { label: 'Refined', level: 5, note: 'Classic French bistro elegance' },
    ],
    ahaTitle: 'Why butter-glazed carrots break or look greasy',
    commonMistake: 'Boiling vigorously with too much water — water never emulsifies with butter.',
    chefFix: 'Cover turned barrels barely halfway with water, butter, and a pinch of sugar; reduce gently until liquid turns syrupy and clings like lacquer.',
    scrapTip: 'Save every curved carrot shaving for golden mirepoix stock or carrot-ginger soup.',
    saveDinnerTip: 'Pan dries out before carrots are tender? Splash in 2 tbsp hot water and keep rolling gently.',
    weeknightSwap: 'Practice turning just 4–6 showpiece barrels for garnish while slicing the rest on a quick bias.',
    stovetopSteps: [
      { title: 'Sweat fine-brunoise shallot', instruction: 'Melt butter gently with 1.5 mm shallot micro-dice until translucent with zero color.', timerLabel: 'Sweat shallot', timerSeconds: 90, cue: 'Sweet perfume, no browning.' },
      { title: 'Glacer à blanc', instruction: 'Nestle turned carrots in a single layer with water halfway up, pinch of sugar & salt, and simmer until syrupy.', timerLabel: 'Butter glaze', timerSeconds: 780, cue: 'Roll pan gently until carrots gleam.' },
    ],
  },
};
