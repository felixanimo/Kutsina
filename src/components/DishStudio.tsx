import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Flame,
  Lightbulb,
  Printer,
  ShieldCheck,
  Sparkles,
  Sun,
  Timer,
  TriangleAlert,
  Utensils,
} from 'lucide-react';
import type { CuisineId, Dish, LearnerMode } from '../types';
import { CUISINES, DISHES, STAGE_LABELS, getCuisineMeta } from '../data/kutsinaData';
import { DISH_GUIDES, type DishGuide } from '../data/dishGuides';
import { GuidedCut } from './GuidedCut';
import { CuttingBoardSVG } from './CuttingBoardSVG';

const STAGE_ORDER = { aromatics: 0, hearty: 1, delicate: 2 } as const;

type WashTier = 'clean' | 'aromatics' | 'juicy';

const WASH_TIER_META: Record<WashTier, { order: string; title: string }> = {
  clean: { order: '01', title: 'Dry Herbs & Clean Veg' },
  aromatics: { order: '02', title: 'Pungent Alliums & Chiles' },
  juicy: { order: '03', title: 'Juicy & Acidic Last' },
};

const WASH_ORDER_NUM: Record<WashTier, number> = { clean: 0, aromatics: 1, juicy: 2 };

function washTierFor(shapeKey: string): WashTier {
  if (shapeKey === 'onion' || shapeKey === 'shallot' || shapeKey === 'garlic' || shapeKey === 'scallion' || shapeKey === 'ginger' || shapeKey === 'jalapeno') {
    return 'aromatics';
  }
  if (shapeKey === 'tomato' || shapeKey === 'lemon' || shapeKey === 'orange' || shapeKey === 'mango' || shapeKey === 'strawberry' || shapeKey === 'kiwi' || shapeKey === 'avocado') {
    return 'juicy';
  }
  return 'clean';
}

export function sortedIngredients(dish: Dish) {
  return [...dish.ingredients].sort((a, b) => STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage]);
}

function washOnceIngredients(dish: Dish) {
  return [...dish.ingredients].sort((a, b) => WASH_ORDER_NUM[washTierFor(a.shapeKey)] - WASH_ORDER_NUM[washTierFor(b.shapeKey)]);
}

function scaleQuantity(note: string, factor: number): string {
  if (factor === 1) return note;
  return note.replace(/\d+(\.\d+)?/g, (m) => {
    const val = parseFloat(m) * factor;
    if (Number.isInteger(val)) return String(val);
    return val.toFixed(1).replace(/\.0$/, '');
  });
}

interface DishStudioProps {
  dishId: string | null;
  ingredientId: string | null;
  checked: Set<string>;
  learnerMode: LearnerMode;
  leftHanded: boolean;
  globalQuery: string;
  cuisineFilter: CuisineId | 'all';
  onChangeCuisine: (cuisine: CuisineId | 'all') => void;
  onSelectDish: (dishId: string | null) => void;
  onSelectIngredient: (ingredientId: string) => void;
  onToggleChecked: (ingredientId: string) => void;
  onToggleLeftHanded: () => void;
  onOpenBasics: () => void;
  onAddTimer: (label: string, seconds: number, dishId?: string, dishName?: string) => void;
}

export function DishStudio(props: DishStudioProps) {
  const dish = props.dishId ? DISHES.find((d) => d.id === props.dishId) : undefined;
  return dish ? (
    <DishWorkspace key={dish.id} dish={dish} {...props} />
  ) : (
    <DishBrowser
      onSelectDish={props.onSelectDish}
      checked={props.checked}
      query={props.globalQuery}
      cuisine={props.cuisineFilter}
      onChangeCuisine={props.onChangeCuisine}
      onOpenBasics={props.onOpenBasics}
    />
  );
}

/* ------------------------------------------------------------------ */

function DishBrowser({
  onSelectDish,
  checked,
  query,
  cuisine,
  onChangeCuisine,
  onOpenBasics,
}: {
  onSelectDish: (id: string) => void;
  checked: Set<string>;
  query: string;
  cuisine: CuisineId | 'all';
  onChangeCuisine: (cuisine: CuisineId | 'all') => void;
  onOpenBasics: () => void;
}) {
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISHES.filter((d) => {
      if (cuisine !== 'all' && d.cuisine !== cuisine) return false;
      if (!q) return true;
      const hay = [d.name, d.localSubtitle, d.cuisine, ...d.ingredients.flatMap((i) => [i.name, i.produceId, i.cutLabel])]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [cuisine, query]);

  const activeMeta = cuisine === 'all' ? null : getCuisineMeta(cuisine);

  return (
    <div className="view cook-view-compact">
      <header className="cook-head-compact">
        <div>
          <p className="eyebrow">Practice knife skills by cooking · {results.length} {results.length === 1 ? 'dish' : 'dishes'}</p>
          <h1 className="cook-title-compact">
            What are you <em>cooking</em> tonight?
          </h1>
        </div>
        <p className="cook-sub-compact">
          Pick a dish — follow every cut from board to stove.
        </p>
      </header>

      <div className="pill-strip pill-strip-fade" role="toolbar" aria-label="Filter by cuisine">
        <button className="pill pill-safety" onClick={onOpenBasics}>
          <ShieldCheck size={14} aria-hidden="true" /> Safe Grip Setup
        </button>
        <button className="pill" aria-pressed={cuisine === 'all'} onClick={() => onChangeCuisine('all')}>
          All cuisines
        </button>
        {CUISINES.map((c) => (
          <button key={c.id} className="pill" aria-pressed={cuisine === c.id} onClick={() => onChangeCuisine(c.id)}>
            <span className={`dot dot-${c.id}`} aria-hidden="true" />
            {c.name}
          </button>
        ))}
      </div>

      {activeMeta && (
        <aside className="philosophy">
          <p className="eyebrow">{activeMeta.name} knife philosophy · {activeMeta.signatureBlade}</p>
          <p>{activeMeta.knifePhilosophy}</p>
        </aside>
      )}

      {results.length === 0 ? (
        <p className="empty">Nothing on the board for “{query}”. Try an ingredient like “carrot” or “basil”.</p>
      ) : (
        <ul className="dish-grid">
          {results.map((d) => {
            const done = d.ingredients.filter((i) => checked.has(i.id)).length;
            const hero = sortedIngredients(d)[d.ingredients.length > 1 ? 1 : 0];
            const pct = d.ingredients.length > 0 ? Math.round((done / d.ingredients.length) * 100) : 0;
            return (
              <li key={d.id}>
                <button className="dish-card" onClick={() => onSelectDish(d.id)}>
                  <div className="dish-card-board">
                    <CuttingBoardSVG compact shapeKey={hero.shapeKey} patternKey={hero.patternKey} step={3} targetMm={hero.targetMm} label={`${hero.name} preview`} />
                    <span className={`cuisine-badge badge-${d.cuisine}`}>{getCuisineMeta(d.cuisine).name}</span>
                    {done > 0 && (
                      <span className="dish-card-progress" aria-hidden="true">
                        <span style={{ width: `${pct}%` }} />
                      </span>
                    )}
                  </div>
                  <div className="dish-card-body">
                    <h2 className="dish-card-title">{d.name}</h2>
                    <p className="dish-card-sub">{d.localSubtitle}</p>
                    <div className="dish-card-meta mono">
                      <span><Clock size={12} aria-hidden="true" /> {d.prepMinutes}m</span>
                      <span>·</span>
                      <span>{d.ingredients.length} cuts</span>
                      <span>·</span>
                      <span className={`diff diff-${d.difficulty.toLowerCase()}`}>{d.difficulty}</span>
                      {done > 0 && <span className="progress-chip">{done}/{d.ingredients.length}</span>}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

type DishFlowStage = 'intro' | 'prep' | 'cook';

function DishWorkspace({
  dish,
  ingredientId,
  checked,
  learnerMode,
  leftHanded,
  onSelectDish,
  onSelectIngredient,
  onToggleChecked,
  onToggleLeftHanded,
  onOpenBasics,
  onAddTimer,
}: DishStudioProps & { dish: Dish }) {
  const ordered = sortedIngredients(dish);
  const ing = ordered.find((i) => i.id === ingredientId) ?? ordered[0];
  const doneCount = ordered.filter((i) => checked.has(i.id)).length;
  const meta = getCuisineMeta(dish.cuisine);
  const nextUnchecked = ordered.find((i) => !checked.has(i.id) && i.id !== ing.id);

  const guide: DishGuide = DISH_GUIDES[dish.id] ?? {
    hook: dish.summary,
    storyHeadline: dish.localSubtitle,
    storyBody: dish.summary,
    flavors: [
      { label: 'Knife Focus', level: 4, note: dish.textureGoal },
      { label: 'Heat Timing', level: 4, note: dish.heatMethod },
    ],
    ahaTitle: 'Why cut uniformity matters here',
    commonMistake: 'Rushing uneven chunks — smaller pieces soften early while thick chunks stay raw.',
    chefFix: 'Square rounded produce first and hold steady knuckle guidance across every slice.',
    scrapTip: 'Save clean trimmings and peels in a freezer bag for weeknight stock.',
    saveDinnerTip: 'Taste as you go and finish off heat with fresh herbs or a splash of acid to lift the dish.',
    weeknightSwap: 'Prep aromatics into one small bowl first so the stovetop stays stress-free.',
    stovetopSteps: [
      { title: 'Heat & bloom aromatics', instruction: 'Warm oil gently and soften prepared aromatics until fragrant.', timerLabel: 'Bloom aromatics', timerSeconds: 180, cue: 'Keep heat moderate so garlic and onion turn sweet, never bitter.' },
      { title: 'Cook main ingredients', instruction: dish.heatMethod, timerLabel: 'Main cook', timerSeconds: 600, cue: dish.textureGoal },
      { title: 'Finish & plate', instruction: 'Adjust seasoning, fold delicate herbs last, and serve immediately.', cue: 'Clean knife and towel-dry right after prep.' },
    ],
  };

  // Every single one of the 14 dishes now follows the full Intro -> Prep -> Stovetop Cook loop
  const [flow, setFlow] = useState<DishFlowStage>('intro');
  const [servings, setServings] = useState<2 | 4 | 6>(4);
  const [wakeOn, setWakeOn] = useState(false);
  const [prepOrderMode, setPrepOrderMode] = useState<'stove' | 'wash-once'>('stove');
  const [cookDone, setCookDone] = useState<Set<number>>(() => new Set());
  const wakeRef = useRef<{ release: () => Promise<void> } | null>(null);
  const displayOrder = useMemo(
    () => (prepOrderMode === 'wash-once' ? washOnceIngredients(dish) : ordered),
    [dish, ordered, prepOrderMode],
  );

  const scaleFactor = servings / 4;

  // Screen Wake Lock API so phone/iPad stays awake mid-chop
  useEffect(() => {
    const release = () => {
      void wakeRef.current?.release?.();
      wakeRef.current = null;
    };
    if (!wakeOn || flow === 'intro') {
      release();
      return;
    }
    const requestLock = async () => {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (!nav.wakeLock) return;
      try {
        wakeRef.current = await nav.wakeLock.request('screen');
      } catch {
        setWakeOn(false);
      }
    };
    void requestLock();
    const onVis = () => {
      if (document.visibilityState === 'visible' && wakeOn) void requestLock();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      release();
    };
  }, [wakeOn, flow]);

  const startPrep = (targetIngId?: string) => {
    onSelectIngredient(targetIngId ?? ordered[0].id);
    setFlow('prep');
  };

  const toggleCookStep = (idx: number) => {
    setCookDone((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  // Timer chips pulled directly from dish stovetop steps (+ 5s Bubblehead quick demo)
  const dishTimerChips = [
    { label: '5s test', seconds: 5, isDemo: true },
    ...guide.stovetopSteps
      .filter((s) => s.timerLabel && s.timerSeconds)
      .map((s) => ({ label: s.timerLabel!, seconds: s.timerSeconds!, isDemo: false })),
  ];

  /* ---------------------- STAGE 1: DISH INTRO ---------------------- */
  if (flow === 'intro') {
    return (
      <div className="view dish-intro stage-enter">
        <div className="intro-top-bar">
          <button className="back-btn intro-back-btn" onClick={() => onSelectDish(null)}>
            <ArrowLeft size={15} /> All dishes
          </button>
          <div className="intro-top-tools">
            <div className="scaler-group" role="group" aria-label="Scale servings">
              <span className="mono muted">Serves</span>
              {([2, 4, 6] as const).map((n) => (
                <button
                  key={n}
                  className={`scaler-btn mono${servings === n ? ' is-active' : ''}`}
                  aria-pressed={servings === n}
                  onClick={() => setServings(n)}
                >
                  {n}
                </button>
              ))}
            </div>
            <button className="back-btn intro-back-btn" onClick={onOpenBasics}>
              <ShieldCheck size={14} /> Safe Setup
            </button>
            <button className="back-btn intro-back-btn" onClick={() => window.print()} aria-label="Print dish card">
              <Printer size={14} /> Print
            </button>
          </div>
        </div>

        <header className="intro-hero">
          <div className="intro-hero-copy">
            <p className="eyebrow">
              <span className={`dot dot-${dish.cuisine}`} aria-hidden="true" /> {meta.name} · {dish.difficulty} · {dish.prepMinutes} min prep · Serves {servings}
            </p>
            <h1 className="dish-title intro-title">{dish.name}</h1>
            <p className="dish-sub">{dish.localSubtitle}</p>
            <p className="intro-hero-desc">{guide.hook}</p>
          </div>
          <div className="intro-hero-actions">
            <button className="primary-btn intro-hero-cta" onClick={() => startPrep(ordered[0].id)}>
              <Sparkles size={16} aria-hidden="true" /> Let’s Get Cooking!
            </button>
            <button className="intro-hero-ghost" onClick={() => setFlow('cook')}>
              <Flame size={15} aria-hidden="true" /> Jump to Stovetop Steps
            </button>
          </div>
        </header>

        <div className="intro-split">
          <section className="intro-section intro-col-left" aria-labelledby="intro-ing-heading">
            <div className="intro-section-head">
              <h2 id="intro-ing-heading">1. What you’ll be cutting</h2>
              <span className="mono muted">{ordered.length} cuts · scaled ×{scaleFactor}</span>
            </div>
            <ul className="intro-ing-grid">
              {ordered.map((i, idx) => (
                <li key={i.id}>
                  <button className="intro-ing-card" onClick={() => startPrep(i.id)}>
                    <div className="intro-ing-board">
                      <CuttingBoardSVG
                        compact
                        shapeKey={i.shapeKey}
                        patternKey={i.patternKey}
                        step={3}
                        targetMm={i.targetMm}
                        leftHanded={leftHanded}
                        label={`${i.name} preview`}
                      />
                      <span className="intro-ing-step mono">0{idx + 1}</span>
                    </div>
                    <div className="intro-ing-meta">
                      <strong>{i.name}</strong>
                      <span className="intro-ing-cut">{i.cutLabel}</span>
                      <span className="intro-ing-qty">{scaleQuantity(i.quantityNote, scaleFactor)}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
            <div className="intro-extra-tips">
              <p><strong>Scrap reuse:</strong> {guide.scrapTip}</p>
              <p><strong>Forgiving swap:</strong> {guide.weeknightSwap}</p>
            </div>
          </section>

          <div className="intro-col-right">
            <section className="intro-section" aria-labelledby="intro-flavor-heading">
              <div className="intro-section-head">
                <h2 id="intro-flavor-heading">2. Flavor profile</h2>
                <span className="mono muted">{meta.signatureBlade}</span>
              </div>
              <ul className="flavor-list">
                {guide.flavors.map((f) => (
                  <li key={f.label} className="flavor-row">
                    <div className="flavor-head">
                      <strong>{f.label}</strong>
                      <span className="mono muted">{f.level}/5</span>
                    </div>
                    <div className="flavor-meter" aria-hidden="true">
                      <span style={{ transform: `scaleX(${f.level / 5})` }} />
                    </div>
                    <p className="flavor-note">{f.note}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="intro-section intro-story" aria-labelledby="intro-story-heading">
              <p className="eyebrow">3. Why people love it</p>
              <h2 id="intro-story-heading">{guide.storyHeadline}</h2>
              <p>{guide.storyBody}</p>
            </section>

            <section className="intro-section intro-aha" aria-labelledby="intro-aha-heading">
              <p className="eyebrow">4. The aha moment · most cooks miss this</p>
              <h2 id="intro-aha-heading">{guide.ahaTitle}</h2>
              <div className="aha-compare">
                <div className="aha-wrong">
                  <span className="mono aha-tag">Common mistake</span>
                  <p>{guide.commonMistake}</p>
                </div>
                <div className="aha-right">
                  <span className="mono aha-tag">Chef fix</span>
                  <p>{guide.chefFix}</p>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="intro-cta-bar">
          <div className="intro-cta-copy">
            <strong>Your cutting board &amp; stove, one smooth flow.</strong>
            <p>Start with {ordered[0].name}, keep your screen awake hands-free, and finish with step-by-step stovetop timers.</p>
          </div>
          <button className="primary-btn intro-cta-btn" onClick={() => startPrep(ordered[0].id)}>
            <Sparkles size={16} aria-hidden="true" /> Start Knife Prep
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------- SHARED COMPACT HEADER ---------------------- */
  const compactHeader = (
    <header className="prep-compact-bar">
      <div className="prep-compact-left">
        <button className="back-btn intro-back-btn" onClick={() => setFlow('intro')}>
          <ArrowLeft size={15} /> Intro
        </button>
        <div className="prep-compact-title">
          <span className="mono eyebrow-inline">
            <span className={`dot dot-${dish.cuisine}`} aria-hidden="true" /> {meta.name} · Serves {servings}
          </span>
          <h1>{dish.name}</h1>
        </div>
      </div>

      <div className="flow-stepper" role="tablist" aria-label="Dish stages">
        <button role="tab" aria-selected={flow === 'prep'} className={`flow-pill${flow === 'prep' ? ' is-active' : ''}`} onClick={() => setFlow('prep')}>
          1 · Prep ({doneCount}/{ordered.length})
        </button>
        <button role="tab" aria-selected={flow === 'cook'} className={`flow-pill${flow === 'cook' ? ' is-active' : ''}`} onClick={() => setFlow('cook')}>
          <Flame size={13} aria-hidden="true" /> 2 · Cook ({cookDone.size}/{guide.stovetopSteps.length})
        </button>
      </div>

      <div className="prep-compact-tools">
        <button
          className={`prep-tool-btn${wakeOn ? ' is-on' : ''}`}
          aria-pressed={wakeOn}
          onClick={() => setWakeOn((v) => !v)}
          title="Keep screen awake while chopping"
        >
          <Sun size={14} aria-hidden="true" /> {wakeOn ? 'Awake On' : 'Keep On'}
        </button>
        <button className="prep-tool-btn" onClick={onOpenBasics} title="Module 0: Knife Safety & Setup">
          <ShieldCheck size={14} aria-hidden="true" /> Safety
        </button>
      </div>
    </header>
  );

  /* ---------------------- STAGE 3: STOVETOP COOK ---------------------- */
  if (flow === 'cook') {
    const allCooked = cookDone.size === guide.stovetopSteps.length;
    return (
      <div className="view workspace workspace-pilot stage-enter">
        {compactHeader}

        <section className="cook-stage-shell">
          <div className="cook-stage-head">
            <div>
              <p className="eyebrow"><Utensils size={13} aria-hidden="true" /> Post-Prep Stovetop Finish</p>
              <h2>Bring it to the pot &amp; plate.</h2>
              <p className="muted">{dish.heatMethod} — tap any timer chip to pin it straight to your Bubblehead.</p>
            </div>
            <button className="ghost-btn" onClick={() => window.print()}>
              <Printer size={15} /> Print Dish Card
            </button>
          </div>

          <ol className="stovetop-list">
            {guide.stovetopSteps.map((st, idx) => {
              const isDone = cookDone.has(idx);
              return (
                <li key={st.title} className={`stovetop-card${isDone ? ' is-done' : ''}`}>
                  <button className="stovetop-check" onClick={() => toggleCookStep(idx)} aria-pressed={isDone}>
                    {isDone ? <Check size={16} strokeWidth={3} /> : <span className="mono">0{idx + 1}</span>}
                  </button>
                  <div className="stovetop-body">
                    <h3>{st.title}</h3>
                    <p>{st.instruction}</p>
                    <p className="stovetop-cue"><Lightbulb size={14} aria-hidden="true" /> {st.cue}</p>
                    {st.timerLabel && st.timerSeconds && (
                      <button
                        className="stage-timer-chip"
                        onClick={() => onAddTimer(st.timerLabel!, st.timerSeconds!, dish.id, dish.name)}
                      >
                        <Timer size={13} aria-hidden="true" />
                        <span>Pin {st.timerLabel}</span>
                        <span className="mono">
                          {st.timerSeconds < 60 ? `${st.timerSeconds}s` : `${Math.round(st.timerSeconds / 60)}m`}
                        </span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <aside className="save-dinner-card">
            <p className="eyebrow"><TriangleAlert size={13} aria-hidden="true" /> Save Dinner Rescue Tip</p>
            <p>{guide.saveDinnerTip}</p>
          </aside>

          <div className="cook-stage-foot">
            <button className="ghost-btn" onClick={() => setFlow('prep')}>
              <ArrowLeft size={16} /> Back to Knife Prep
            </button>
            <button className="primary-btn" onClick={() => onSelectDish(null)}>
              <Check size={16} /> {allCooked ? 'Dish Complete — Pick Next!' : 'All Dishes'}
            </button>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------------- STAGE 2: PREP MODE ---------------------- */
  return (
    <div className="view workspace workspace-pilot stage-enter">
      {compactHeader}

      <div className="workspace-grid">
        <aside className="prep-panel" aria-label="Prep order">
          <div className="prep-panel-head">
            <h2>Prep order</h2>
            <span className="mono">{doneCount}/{displayOrder.length}</span>
          </div>
          <div className="prep-order-toggle" role="group" aria-label="Board sequence">
            <button
              type="button"
              className={`prep-order-btn${prepOrderMode === 'stove' ? ' is-active' : ''}`}
              aria-pressed={prepOrderMode === 'stove'}
              onClick={() => setPrepOrderMode('stove')}
            >
              By stove
            </button>
            <button
              type="button"
              className={`prep-order-btn${prepOrderMode === 'wash-once' ? ' is-active' : ''}`}
              aria-pressed={prepOrderMode === 'wash-once'}
              onClick={() => setPrepOrderMode('wash-once')}
              title="Cleanest dry produce first, juicy/acidic last so you only wash the board once"
            >
              Wash once
            </button>
          </div>
          {prepOrderMode === 'wash-once' && (
            <p className="prep-wash-note">Dry veg first → alliums → juicy last. One board wash.</p>
          )}
          <div className="meter" aria-hidden="true">
            <span style={{ transform: `scaleX(${displayOrder.length ? doneCount / displayOrder.length : 0})` }} />
          </div>
          <ol className="prep-list">
            {displayOrder.map((i, idx) => {
              const isDone = checked.has(i.id);
              const curKey = prepOrderMode === 'wash-once' ? washTierFor(i.shapeKey) : i.stage;
              const prevKey =
                idx === 0
                  ? null
                  : prepOrderMode === 'wash-once'
                    ? washTierFor(displayOrder[idx - 1].shapeKey)
                    : displayOrder[idx - 1].stage;
              const showStage = idx === 0 || prevKey !== curKey;
              const stageInfo =
                prepOrderMode === 'wash-once'
                  ? WASH_TIER_META[curKey as WashTier]
                  : STAGE_LABELS[curKey as keyof typeof STAGE_LABELS];
              return (
                <li key={i.id} className={showStage ? 'has-stage' : undefined}>
                  {showStage && (
                    <p className="stage-label">
                      <span className="mono">{stageInfo.order}</span> {stageInfo.title}
                    </p>
                  )}
                  <div className={`prep-item${i.id === ing.id ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}>
                    <button
                      className="check"
                      role="checkbox"
                      aria-checked={isDone}
                      aria-label={`Mark ${i.name} as cut`}
                      onClick={() => onToggleChecked(i.id)}
                    >
                      <Check size={14} strokeWidth={3} />
                    </button>
                    <button className="prep-item-main" onClick={() => onSelectIngredient(i.id)} aria-current={i.id === ing.id ? 'true' : undefined}>
                      <span className="prep-item-name">{i.name}</span>
                      <span className="prep-item-cut">{i.cutLabel}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </aside>

        <div className="workspace-main">
          <GuidedCut
            key={ing.id}
            eyebrow={`${ing.name} · ${scaleQuantity(ing.quantityNote, scaleFactor)}`}
            title={ing.cutLabel}
            shapeKey={ing.shapeKey}
            patternKey={ing.patternKey}
            steps={ing.steps}
            targetMm={ing.targetMm}
            bladeAngleDeg={ing.bladeAngleDeg}
            knife={ing.knife}
            motion={ing.motion}
            learnerMode={learnerMode}
            leftHanded={leftHanded}
            onToggleLeftHanded={onToggleLeftHanded}
          />

          <div className="stage-timers-bar" aria-label="Pin waiting timers to bubblehead">
            <span className="eyebrow">
              <Timer size={13} aria-hidden="true" /> Bubblehead timers
            </span>
            <div className="stage-timers-row">
              {dishTimerChips.map((t) => (
                <button
                  key={t.label}
                  className={`stage-timer-chip${t.isDemo ? ' is-demo' : ''}`}
                  onClick={() => onAddTimer(t.label, t.seconds, dish.id, dish.name)}
                >
                  <span>{t.label}</span>
                  <span className="mono">{t.seconds < 60 ? `${t.seconds}s` : `${Math.round(t.seconds / 60)}m`}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="insight-grid">
            <article className="insight insight-why">
              <h4><Lightbulb size={16} aria-hidden="true" /> Why this cut?</h4>
              <p>{ing.whyThisCut}</p>
            </article>
            <article className="insight insight-avoid">
              <h4><TriangleAlert size={16} aria-hidden="true" /> Avoid this</h4>
              <p>{ing.avoidMistake}</p>
            </article>
            <article className="insight insight-cue">
              <h4><Check size={16} aria-hidden="true" /> Chef cue</h4>
              <p>{ing.chefCue}</p>
            </article>
          </div>

          <div className="workspace-footer elbow-bar">
            <div className="workspace-footer-actions">
              <button className={`primary-btn elbow-btn${checked.has(ing.id) ? ' is-done' : ''}`} onClick={() => onToggleChecked(ing.id)}>
                <Check size={17} />{' '}
                {checked.has(ing.id) ? `Clean cut — ${ing.name} ready!` : `Mark ${ing.name} as cut`}
              </button>
              {nextUnchecked ? (
                <button className="ghost-btn elbow-btn" onClick={() => onSelectIngredient(nextUnchecked.id)}>
                  Next: {nextUnchecked.name} <ArrowRight size={16} />
                </button>
              ) : (
                <button className="primary-btn elbow-btn btn-cook-handoff" onClick={() => setFlow('cook')}>
                  <Flame size={17} /> Start Cooking ({guide.stovetopSteps.length} steps) <ArrowRight size={16} />
                </button>
              )}
            </div>
            <p className="prep-reassure">
              {doneCount === ordered.length
                ? 'All ingredients cut! Tap Start Cooking to finish on the stove with Bubblehead timers.'
                : 'Even or rustic, it cooks down just right. Park your knife flat across the board before reaching for your phone.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
