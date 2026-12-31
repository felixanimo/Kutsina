import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Carrot,
  ChefHat,
  ClipboardCheck,
  GraduationCap,
  HeartHandshake,
  RotateCcw,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import type { AppMode, CuisineId, CutPatternKey, IngredientShapeKey, LearnerMode } from '../types';
import { CUISINES, DISHES, KNIFE_CUTS } from '../data/kutsinaData';
import { CuttingBoardSVG } from './CuttingBoardSVG';
import { sortedIngredients } from './DishStudio';

const ProduceCut3D = lazy(() => import('./cut3d/ProduceCut3D'));
import { PRODUCE_3D_SPECS, TOTAL_STAGES, type Produce3DKind } from './cut3d/types';

const INTRO_STORAGE_KEY = 'kutsina.introDone.v1';

interface HomeShowcaseProps {
  learnerMode: LearnerMode;
  onNavigate: (mode: AppMode) => void;
  onOpenDish: (dishId: string) => void;
  onOpenCuisine: (cuisine: CuisineId) => void;
  onOpenCut: (cutId: string) => void;
  onSelectLens: (lens: LearnerMode) => void;
  onOpenBasics: () => void;
  onTriggerDemoTimer: () => void;
}

interface IceSample {
  id: Produce3DKind;
  label: string;
  shapeKey: IngredientShapeKey;
  patternKey: CutPatternKey;
  targetMm: string;
  knife: string;
  beforeCue: string;
  afterCue: string;
}

const ICE_SAMPLES: IceSample[] = [
  {
    id: 'tomato',
    label: 'Tomato',
    shapeKey: 'tomato',
    patternKey: 'wedges',
    targetMm: '14–16 mm',
    knife: 'Serrated Utility',
    beforeCue: 'Full 8-step prep: board to tray',
    afterCue: 'Board clear, scraps bowled, 6 wedges organized in prep tray.',
  },
  {
    id: 'onion',
    label: 'Red Onion',
    shapeKey: 'onion',
    patternKey: 'wedges',
    targetMm: '22–26 mm',
    knife: '8" Chef’s',
    beforeCue: 'Step through root-intact wedging',
    afterCue: 'Board clear, peel bowled, root-intact wedges organized in tray.',
  },
  {
    id: 'carrot',
    label: 'Carrot',
    shapeKey: 'carrot',
    patternKey: 'bias',
    targetMm: '18–22 mm',
    knife: '8" Chef’s',
    beforeCue: 'Shave flat base first — then 45° bias',
    afterCue: 'Board clear, shave plank bowled, 6 bias chunks shingled in tray.',
  },
  {
    id: 'daikon',
    label: 'Daikon',
    shapeKey: 'daikon',
    patternKey: 'bias',
    targetMm: '8–10 mm',
    knife: 'Tsuchime Nakiri',
    beforeCue: 'Split lengthwise flat-down, then half-moons',
    afterCue: 'Board clear, reserve tucked, 6 half-moons organized in tray.',
  },
  {
    id: 'potato',
    label: 'Potato',
    shapeKey: 'potato',
    patternKey: 'wedges',
    targetMm: '26–30 mm',
    knife: '8" Chef’s Gyuto',
    beforeCue: 'Trim eye, lay flat, wedge for braise or roast',
    afterCue: 'Board clear, eye bowled, 6 golden Yukon wedges organized in tray.',
  },
  {
    id: 'cucumber',
    label: 'Cucumber',
    shapeKey: 'cucumber',
    patternKey: 'bias',
    targetMm: '8–10 mm',
    knife: 'Tsuchime Nakiri',
    beforeCue: 'Trim bitter ends, lay flat, slice crisp half-moons',
    afterCue: 'Board clear, ends bowled, 6 fluted jade half-moons plated in tray.',
  },
  {
    id: 'mango',
    label: 'Mango',
    shapeKey: 'mango',
    patternKey: 'cheek-cube',
    targetMm: '12–15 mm',
    knife: '8" Chef’s Gyuto',
    beforeCue: 'Slice cheeks cleanly off the flat central pit',
    afterCue: 'Board clear, stem bowled, 6 golden saffron mango slices staged.',
  },
  {
    id: 'bell-pepper',
    label: 'Bell Pepper',
    shapeKey: 'bell-pepper',
    patternKey: 'lozenge',
    targetMm: '14–16 mm',
    knife: '8" Chef’s Gyuto',
    beforeCue: 'Pop green stem, halve, cut glossy lobes flesh-side up',
    afterCue: 'Board seed-free, stem bowled, 6 ruby lobes ready for wok.',
  },
  {
    id: 'orange',
    label: 'Orange',
    shapeKey: 'orange',
    patternKey: 'supreme',
    targetMm: '12–15 mm',
    knife: 'Serrated Utility',
    beforeCue: 'Trim pole flat, halve, segment clean citrus crescents',
    afterCue: 'Board wiped dry, peel bowled, 6 bright segments plated.',
  },
  {
    id: 'lemon',
    label: 'Lemon',
    shapeKey: 'lemon',
    patternKey: 'wedges',
    targetMm: '14–16 mm',
    knife: 'Serrated Utility',
    beforeCue: 'Nick stem nipple, halve pole-to-pole, wedge clean',
    afterCue: 'Board clean, ends bowled, 6 sunlit bar wedges organized.',
  },
  {
    id: 'zucchini',
    label: 'Zucchini',
    shapeKey: 'zucchini',
    patternKey: 'hangetsu',
    targetMm: '8–10 mm',
    knife: 'Tsuchime Nakiri',
    beforeCue: 'Square ends, split lengthwise, slice crisp half-moons',
    afterCue: 'Board spotless, ends bowled, 6 emerald half-moons staged.',
  },
  {
    id: 'eggplant',
    label: 'Eggplant',
    shapeKey: 'eggplant',
    patternKey: 'hangetsu',
    targetMm: '10–12 mm',
    knife: 'Tsuchime Nakiri',
    beforeCue: 'Trim purple calyx, split flat, push-cut velvety slabs',
    afterCue: 'Board clear, calyx bowled, 6 glossy aubergine slabs plated.',
  },
];

const STUDIO_NOTES = [
  {
    num: '01',
    id: 'home' as const,
    tabLabel: 'Everyday',
    eyebrow: 'Home kitchens · calm cadence',
    headline: 'Cook without second-guessing.',
    body: 'Clear produce visuals and quiet prep order so weeknight knife work feels steady from the first cut.',
    cta: 'Use Everyday Mode',
    icon: Utensils,
  },
  {
    num: '02',
    id: 'student' as const,
    tabLabel: 'Student',
    eyebrow: 'Millimeter grid · bevel discipline',
    headline: 'Dial in classical uniformity.',
    body: 'Locks the mm reference grid, brisk step cadence, and ±2 mm angle bands across all 26 cuts.',
    cta: 'Use Student Mode',
    icon: GraduationCap,
  },
  {
    num: '03',
    id: 'comfort' as const,
    tabLabel: 'Comfort 55+',
    eyebrow: 'High contrast · zero rush',
    headline: 'Unhurried reading, zero layout jump.',
    body: 'Deeper ink contrast, generous step copy, and a relaxed 4.2-second pace while keeping navigation rock-steady.',
    cta: 'Use Comfort Mode',
    icon: HeartHandshake,
  },
  {
    num: '04',
    id: 'bubble' as const,
    tabLabel: 'Bubblehead',
    eyebrow: 'Floating timer companion',
    headline: 'Hands on the board, eyes off the clock.',
    body: 'Pin any simmer or rest stage into the draggable corner bubble. It chimes and pops beside your thumb when ready.',
    cta: 'Test 5s Chime',
    icon: Bell,
  },
] as const;

function loadIntroDone(): boolean {
  try {
    return localStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveIntroDone(done: boolean) {
  try {
    if (done) localStorage.setItem(INTRO_STORAGE_KEY, '1');
    else localStorage.removeItem(INTRO_STORAGE_KEY);
  } catch {
    /* session-only */
  }
}

export function HomeShowcase({
  learnerMode,
  onNavigate,
  onOpenDish,
  onOpenCuisine,
  onOpenCut,
  onSelectLens,
  onOpenBasics,
  onTriggerDemoTimer,
}: HomeShowcaseProps) {
  const [introDone, setIntroDone] = useState<boolean>(loadIntroDone);
  const [iceSampleIdx, setIceSampleIdx] = useState(0);
  const [iceStep, setIceStep] = useState<number>(0);
  const [iceAutoPlay, setIceAutoPlay] = useState(false);
  const [iceNonce, setIceNonce] = useState(0);
  const [benchMode, setBenchMode] = useState<'cuisine' | 'cut'>('cuisine');
  const [cuisineIdx, setCuisineIdx] = useState(0);
  const [cutIdx, setCutIdx] = useState(0);
  const [noteIdx, setNoteIdx] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const sliceTimerRef = useRef<number | null>(null);

  const featuredDish = useMemo(
    () => DISHES.find((d) => d.id === 'sinigang-na-baboy') ?? DISHES[0],
    []
  );

  const arsenalCuts = useMemo(() => KNIFE_CUTS.slice(0, 7), []);
  const activeSample = ICE_SAMPLES[iceSampleIdx];
  const activeCuisine = CUISINES[cuisineIdx];
  const activeCut = arsenalCuts[cutIdx];
  const activeNote = STUDIO_NOTES[noteIdx];

  const activeCuisineDishes = useMemo(
    () => DISHES.filter((d) => d.cuisine === activeCuisine.id),
    [activeCuisine.id]
  );
  const activeCuisineSample = activeCuisineDishes[0] ?? DISHES[0];
  const activeCuisineHero = useMemo(
    () => sortedIngredients(activeCuisineSample)[1] ?? sortedIngredients(activeCuisineSample)[0],
    [activeCuisineSample]
  );
  const siblingCuisineDishes = useMemo(
    () => activeCuisineDishes.slice(1, 4),
    [activeCuisineDishes]
  );

  // Clean up any pending mid-slice timer on unmount
  useEffect(() => {
    return () => {
      if (sliceTimerRef.current !== null) window.clearTimeout(sliceTimerRef.current);
    };
  }, []);

  // Quiet topbar brass scroll progress hairline (replaces floating left dot rail)
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setScrollProgress(next);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const dismissIntro = (scrollToBench = false) => {
    saveIntroDone(true);
    setIntroDone(true);
    if (scrollToBench) {
      window.requestAnimationFrame(() => {
        document.getElementById('home-bench')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const active3DSpec = PRODUCE_3D_SPECS[activeSample.id];
  const activeStageSpec = active3DSpec.stages[iceStep];

  const stopAutoPlay = () => {
    setIceAutoPlay(false);
    if (sliceTimerRef.current !== null) {
      window.clearTimeout(sliceTimerRef.current);
      sliceTimerRef.current = null;
    }
  };

  const replayIntro = () => {
    stopAutoPlay();
    saveIntroDone(false);
    setIceStep(0);
    setIntroDone(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectIceStage = (stageIdx: number) => {
    stopAutoPlay();
    setIceStep(Math.max(0, Math.min(TOTAL_STAGES - 1, stageIdx)));
    setIceNonce((n) => n + 1);
  };

  // Sequential single-step advance (ZERO jump-skipping: 0 -> 1 -> 2 -> 3 -> 4 -> 5!)
  const handleIceNext = () => {
    stopAutoPlay();
    if (iceStep >= TOTAL_STAGES - 1) {
      setIceStep(0);
    } else {
      setIceStep((s) => Math.min(TOTAL_STAGES - 1, s + 1));
    }
    setIceNonce((n) => n + 1);
  };

  const toggleIceAutoPlay = () => {
    if (iceAutoPlay) {
      stopAutoPlay();
      return;
    }
    if (iceStep >= TOTAL_STAGES - 1) setIceStep(0);
    setIceNonce((n) => n + 1);
    setIceAutoPlay(true);
  };

  // Calm auto-play timer walks every single stage sequentially (0 -> 1 -> 2 -> 3 -> 4 -> 5)
  useEffect(() => {
    if (!iceAutoPlay) return;
    if (iceStep >= TOTAL_STAGES - 1) {
      setIceAutoPlay(false);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const waitMs = reduced ? 900 : Math.max(2100, active3DSpec.stages[iceStep].durationMs + 350);
    sliceTimerRef.current = window.setTimeout(() => {
      setIceStep((s) => Math.min(TOTAL_STAGES - 1, s + 1));
      setIceNonce((n) => n + 1);
    }, waitMs);
    return () => {
      if (sliceTimerRef.current !== null) {
        window.clearTimeout(sliceTimerRef.current);
        sliceTimerRef.current = null;
      }
    };
  }, [iceAutoPlay, iceStep, active3DSpec]);

  const pickIceSample = (idx: number) => {
    stopAutoPlay();
    setIceSampleIdx(idx);
    setIceStep(0);
    setIceNonce((n) => n + 1);
  };

  return (
    <div className="home-jazz-shell">
      {/* Whisper-quiet 2px antique brass scroll hairline pinned under topbar */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="home-scroll-hairline" aria-hidden="true">
            <span
              className="home-scroll-hairline-fill"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>,
          document.body
        )}

      {/* BAND 01 — Quiet Jazz Opening Stage (Interactive Icebreaker on First Visit) */}
      <section id="home-hero" className="jazz-band jazz-opening" data-scroll-zoom="hero">
        <div className="jazz-container sz-stage">
          {!introDone ? (
            <div className="ice-stage">
              <div className="ice-copy">
                <p className="jazz-eyebrow mono">Kutsina · Knife Studio</p>
                <h1 className="jazz-title">
                  <span className="jazz-script">Hold the blade.</span>
                  <strong>Feel the cut.</strong>
                </h1>
                <div className="jazz-rule" aria-hidden="true" />
                <p className="ice-prompt">
                  {iceStep === TOTAL_STAGES - 1
                    ? activeSample.afterCue
                    : `${iceStep + 1}/${TOTAL_STAGES} · ${activeStageSpec.label} — ${activeStageSpec.cue}`}
                </p>

                <div className="ice-paths" role="group" aria-label="Choose your starting point">
                  <button
                    className={`ice-path-row${iceStep === TOTAL_STAGES - 1 ? ' is-ready' : ''}`}
                    onClick={() => {
                      saveIntroDone(true);
                      setIntroDone(true);
                      onOpenBasics();
                    }}
                  >
                    <span className="ice-path-main">
                      <strong>Safe grip first</strong>
                      <span className="mono">Module 0 · 2 min</span>
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>

                  <button
                    className={`ice-path-row${iceStep === TOTAL_STAGES - 1 ? ' is-ready' : ''}`}
                    onClick={() => {
                      saveIntroDone(true);
                      setIntroDone(true);
                      onOpenDish(featuredDish.id);
                    }}
                  >
                    <span className="ice-path-main">
                      <strong>Cook tonight</strong>
                      <span className="mono">{featuredDish.name} · {featuredDish.ingredients.length} cuts</span>
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>

                  <button
                    className={`ice-path-row${iceStep === TOTAL_STAGES - 1 ? ' is-ready' : ''}`}
                    onClick={() => dismissIntro(true)}
                  >
                    <span className="ice-path-main">
                      <strong>Explore the bench</strong>
                      <span className="mono">{DISHES.length} dishes · {KNIFE_CUTS.length} cuts</span>
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>

                <div className="ice-foot">
                  <button className="jazz-text-link mono" onClick={() => dismissIntro(false)}>
                    Skip intro
                  </button>
                </div>
              </div>

              <div className="ice-board-col">
                <div className="ice-3d-frame">
                  <Suspense fallback={<div className="tomato-3d-loading mono">Loading 3D studio…</div>}>
                    <ProduceCut3D
                      kind={activeSample.id}
                      step={iceStep}
                      totalSteps={TOTAL_STAGES}
                      speed="normal"
                      showZones
                      showStageBar
                      animNonce={iceNonce}
                      onStageChange={selectIceStage}
                      onCanvasClick={handleIceNext}
                    />
                  </Suspense>
                  <div className="ice-3d-controls">
                    <span className="ice-board-cue mono" style={{ marginTop: 0 }}>
                      <span className={`ice-cue-dot${iceStep === TOTAL_STAGES - 1 ? ' is-done' : ''}`} aria-hidden="true" />
                      <span>
                        {iceStep + 1}/{TOTAL_STAGES} · {activeStageSpec.label}
                      </span>
                    </span>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="toggle-btn"
                        style={{ padding: '6px 11px', fontSize: '0.74rem' }}
                        onClick={toggleIceAutoPlay}
                      >
                        {iceAutoPlay ? 'Pause' : iceStep >= TOTAL_STAGES - 1 ? 'Replay all' : 'Auto-play'}
                      </button>
                      <button
                        type="button"
                        className="home-cta-primary"
                        style={{ padding: '7px 14px', fontSize: '0.78rem' }}
                        onClick={handleIceNext}
                      >
                        {iceStep >= TOTAL_STAGES - 1 ? 'Reset' : `${iceStep === 0 ? 'Start prep' : iceStep === TOTAL_STAGES - 2 ? 'Finish & reset' : `Next (${iceStep + 2}/${TOTAL_STAGES})`}`}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="ice-sample-tabs" role="tablist" aria-label="Try another ingredient">
                  {ICE_SAMPLES.map((s, i) => (
                    <button
                      key={s.id}
                      role="tab"
                      aria-selected={iceSampleIdx === i}
                      className={`ice-sample-tab mono${iceSampleIdx === i ? ' is-active' : ''}`}
                      onClick={() => pickIceSample(i)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="jazz-hero-returning">
              <div className="jazz-hero-copy">
                <p className="jazz-eyebrow mono">Knife-first cooking</p>
                <h1 className="jazz-title">
                  <span className="jazz-script">Master the blade</span>
                  <strong>KUTSINA</strong>
                </h1>
                <div className="jazz-rule" aria-hidden="true" />
                <p className="jazz-hero-lead">
                  Calm grip mechanics paired with {DISHES.length} dishes built around real cuts.
                </p>

                <div className="jazz-hero-actions">
                  <button className="home-cta-primary" onClick={() => onNavigate('cook')}>
                    <ChefHat size={17} aria-hidden="true" /> Practice by Cooking
                  </button>
                  <button className="home-cta-secondary" onClick={onOpenBasics}>
                    <ShieldCheck size={16} aria-hidden="true" /> Safe Grip
                  </button>
                </div>

                <div className="jazz-hero-meta mono">
                  <span>{DISHES.length} dishes</span>
                  <span>·</span>
                  <span>{KNIFE_CUTS.length} cuts</span>
                  <span>·</span>
                  <span>{CUISINES.length} cuisines</span>
                  <span>·</span>
                  <button className="jazz-text-link mono" onClick={replayIntro}>
                    <RotateCcw size={12} aria-hidden="true" /> Replay intro
                  </button>
                </div>
              </div>

              <div className="ice-3d-frame">
                <Suspense fallback={<div className="tomato-3d-loading mono">Loading 3D studio…</div>}>
                  <ProduceCut3D
                    kind={activeSample.id}
                    step={iceStep}
                    totalSteps={TOTAL_STAGES}
                    speed="normal"
                    showZones
                    showStageBar
                    animNonce={iceNonce}
                    onStageChange={selectIceStage}
                    onCanvasClick={handleIceNext}
                  />
                </Suspense>
                <div className="ice-3d-controls">
                  <div>
                    <p className="mono" style={{ margin: 0, fontSize: '0.68rem', color: 'rgba(244,211,140,0.88)', letterSpacing: '0.09em', textTransform: 'uppercase' }}>
                      {iceStep + 1}/{TOTAL_STAGES} · {activeStageSpec.label}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="toggle-btn"
                      style={{ padding: '6px 10px', fontSize: '0.72rem' }}
                      onClick={toggleIceAutoPlay}
                    >
                      {iceAutoPlay ? 'Pause' : 'Play all'}
                    </button>
                    <button
                      type="button"
                      className="toggle-btn"
                      style={{ padding: '6px 10px', fontSize: '0.72rem' }}
                      onClick={handleIceNext}
                    >
                      {iceStep >= TOTAL_STAGES - 1 ? 'Restart' : iceStep === 0 ? 'Start' : 'Next'}
                    </button>
                    <button
                      type="button"
                      className="home-cta-primary"
                      style={{ padding: '6px 12px', fontSize: '0.74rem' }}
                      onClick={() => onOpenDish(featuredDish.id)}
                    >
                      Cook <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* BAND 02 — Tonight's Bench (Unified Cuisine Journey + Knife Cut Switcher) */}
      <section id="home-bench" className="jazz-band jazz-bench" data-scroll-zoom="band">
        <div className="jazz-container sz-stage">
          <header className="jazz-bench-head">
            <div>
              <p className="jazz-eyebrow mono">Tonight&apos;s Bench</p>
              <h2 className="jazz-section-title">
                {benchMode === 'cuisine' ? 'Seven knife traditions.' : 'Cut by cut, easy to exact.'}
              </h2>
            </div>

            <div className="jazz-bench-controls">
              <div className="jazz-seg" role="tablist" aria-label="Explore bench view">
                <button
                  role="tab"
                  aria-selected={benchMode === 'cuisine'}
                  className={`jazz-seg-btn${benchMode === 'cuisine' ? ' is-active' : ''}`}
                  onClick={() => setBenchMode('cuisine')}
                >
                  By Cuisine
                </button>
                <button
                  role="tab"
                  aria-selected={benchMode === 'cut'}
                  className={`jazz-seg-btn${benchMode === 'cut' ? ' is-active' : ''}`}
                  onClick={() => setBenchMode('cut')}
                >
                  By Knife Cut
                </button>
              </div>
              <button
                className="jazz-text-link mono"
                onClick={() => onNavigate(benchMode === 'cuisine' ? 'cook' : 'library')}
              >
                {benchMode === 'cuisine' ? `All ${DISHES.length} dishes` : `All ${KNIFE_CUTS.length} cuts`}{' '}
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            </div>
          </header>

          {benchMode === 'cuisine' ? (
            <div className="jazz-bench-body" key={`c-${activeCuisine.id}`}>
              <div className="home-route-wrap jazz-route-wrap">
                <div className="home-route-line" aria-hidden="true" />
                <div className="home-route-nodes" role="tablist" aria-label="Select cuisine">
                  {CUISINES.map((c, i) => (
                    <button
                      key={c.id}
                      role="tab"
                      aria-selected={cuisineIdx === i}
                      className={`home-route-node${cuisineIdx === i ? ' is-active' : ''}`}
                      onClick={() => setCuisineIdx(i)}
                    >
                      <span className="home-route-dot-shell" aria-hidden="true">
                        <span className={`home-route-dot dot-${c.id}`} />
                      </span>
                      <span className="home-route-label">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="jazz-split-grid">
                <div className="jazz-editorial-panel">
                  <p className="jazz-eyebrow mono">
                    <span className={`dot dot-${activeCuisine.id}`} aria-hidden="true" />
                    {activeCuisine.signatureBlade}
                  </p>
                  <h3>{activeCuisine.name} Philosophy</h3>
                  <p className="jazz-panel-copy">{activeCuisine.knifePhilosophy}</p>

                  {siblingCuisineDishes.length > 0 && (
                    <ul className="jazz-dish-list" aria-label={`More ${activeCuisine.name} dishes`}>
                      {siblingCuisineDishes.map((d) => (
                        <li key={d.id}>
                          <button className="jazz-dish-row" onClick={() => onOpenDish(d.id)}>
                            <span>{d.name}</span>
                            <span className="mono">{d.prepMinutes}m · {d.ingredients.length} cuts</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <button className="home-cta-primary" onClick={() => onOpenCuisine(activeCuisine.id)}>
                    Explore {activeCuisineDishes.length} {activeCuisine.name}{' '}
                    {activeCuisineDishes.length === 1 ? 'dish' : 'dishes'} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>

                <button
                  className="home-cuisine-preview"
                  onClick={() => onOpenDish(activeCuisineSample.id)}
                  aria-label={`Open ${activeCuisineSample.name}`}
                >
                  <div className="home-cuisine-preview-board">
                    <CuttingBoardSVG
                      compact
                      shapeKey={activeCuisineHero.shapeKey}
                      patternKey={activeCuisineHero.patternKey}
                      step={3}
                      targetMm={activeCuisineHero.targetMm}
                      label={`${activeCuisineSample.name} cut preview`}
                    />
                    <span className={`cuisine-badge badge-${activeCuisine.id}`}>Signature</span>
                  </div>
                  <div className="home-cuisine-preview-body">
                    <p className="mono home-cuisine-preview-meta">
                      {activeCuisineSample.prepMinutes} min · {activeCuisineSample.ingredients.length} cuts · {activeCuisineSample.difficulty}
                    </p>
                    <h3>{activeCuisineSample.name}</h3>
                    <p>{activeCuisineSample.localSubtitle}</p>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="jazz-bench-body" key={`k-${activeCut.id}`}>
              <div className="jazz-cut-strip" role="tablist" aria-label="Select knife cut">
                {arsenalCuts.map((c, i) => (
                  <button
                    key={c.id}
                    role="tab"
                    aria-selected={cutIdx === i}
                    className={`jazz-cut-tile${cutIdx === i ? ' is-active' : ''}`}
                    onClick={() => setCutIdx(i)}
                  >
                    <span className="mono">{c.targetMm}</span>
                    <strong>{c.name}</strong>
                  </button>
                ))}
              </div>

              <div className="jazz-split-grid">
                <div className="jazz-editorial-panel">
                  <p className="jazz-eyebrow mono">
                    {activeCut.targetMm} · {activeCut.bladeAngleDeg}° bevel · {activeCut.motion}
                  </p>
                  <h3>{activeCut.name}</h3>
                  <p className="jazz-panel-copy">{activeCut.whyItMatters}</p>
                  <p className="jazz-blade-note mono">{activeCut.recommendedKnife}</p>
                  <button className="home-cta-primary" onClick={() => onOpenCut(activeCut.id)}>
                    Practice {activeCut.name} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>

                <div className="jazz-cut-stage">
                  <CuttingBoardSVG
                    compact
                    shapeKey={activeCut.demoShapeKey}
                    patternKey={activeCut.patternKey}
                    step={3}
                    targetMm={activeCut.targetMm}
                    bladeAngleDeg={activeCut.bladeAngleDeg}
                    label={`${activeCut.name} cut diagram`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* BAND 03 — Late-Night Studio Notes (Dark Walnut Jazz Band + Quiet Feature Rail) */}
      <section id="home-studio" className="jazz-band home-dark jazz-studio" data-scroll-zoom="band">
        <div className="jazz-container sz-stage">
          <div className="jazz-studio-grid">
            <div className="jazz-studio-copy" key={activeNote.id}>
              <p className="jazz-eyebrow mono">{activeNote.eyebrow}</p>
              <h2>{activeNote.headline}</h2>
              <p className="jazz-studio-body">{activeNote.body}</p>
              <div className="jazz-studio-actions">
                <button
                  className="home-cta-gold"
                  onClick={() => {
                    if (activeNote.id === 'bubble') onTriggerDemoTimer();
                    else onSelectLens(activeNote.id);
                  }}
                >
                  <activeNote.icon size={15} aria-hidden="true" />
                  {activeNote.id !== 'bubble' && learnerMode === activeNote.id
                    ? `${activeNote.tabLabel} Active`
                    : activeNote.cta}
                </button>
              </div>
            </div>

            <div className="jazz-note-tabs" role="tablist" aria-label="Studio modes">
              {STUDIO_NOTES.map((t, i) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={noteIdx === i}
                  className={`jazz-note-tab${noteIdx === i ? ' is-active' : ''}`}
                  onClick={() => setNoteIdx(i)}
                >
                  <span className="mono jazz-note-num">{t.num}</span>
                  <span>{t.tabLabel}</span>
                </button>
              ))}
            </div>
          </div>

          <nav className="jazz-studio-rail" aria-label="Quick studio access">
            <button onClick={() => onNavigate('cook')}>
              <ChefHat size={15} aria-hidden="true" />
              <span>Cook ({DISHES.length})</span>
            </button>
            <button onClick={() => onNavigate('ingredient')}>
              <Carrot size={15} aria-hidden="true" />
              <span>Ingredients Matrix</span>
            </button>
            <button onClick={() => onNavigate('library')}>
              <BookOpen size={15} aria-hidden="true" />
              <span>Techniques ({KNIFE_CUTS.length})</span>
            </button>
            <button onClick={() => onNavigate('prep')}>
              <ClipboardCheck size={15} aria-hidden="true" />
              <span>My Board &amp; Quiz</span>
            </button>
            <button onClick={onOpenBasics}>
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Module 0: Safety</span>
            </button>
            <button onClick={replayIntro}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
          </nav>
        </div>
      </section>
    </div>
  );
}
