import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Flame, Lightbulb, Timer, TriangleAlert, Sparkles } from 'lucide-react';
import type { CuisineId, Dish, LearnerMode } from '../types';
import { CUISINES, DISHES, STAGE_LABELS, getCuisineMeta } from '../data/kutsinaData';
import { GuidedCut } from './GuidedCut';
import { CuttingBoardSVG } from './CuttingBoardSVG';

const STAGE_ORDER = { aromatics: 0, hearty: 1, delicate: 2 } as const;

export function sortedIngredients(dish: Dish) {
  return [...dish.ingredients].sort((a, b) => STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage]);
}

interface DishStudioProps {
  dishId: string | null;
  ingredientId: string | null;
  checked: Set<string>;
  learnerMode: LearnerMode;
  globalQuery: string;
  cuisineFilter: CuisineId | 'all';
  onChangeCuisine: (cuisine: CuisineId | 'all') => void;
  onSelectDish: (dishId: string | null) => void;
  onSelectIngredient: (ingredientId: string) => void;
  onToggleChecked: (ingredientId: string) => void;
  onAddTimer: (label: string, seconds: number, dishId?: string, dishName?: string) => void;
}

export function DishStudio(props: DishStudioProps) {
  const dish = props.dishId ? DISHES.find((d) => d.id === props.dishId) : undefined;
  return dish ? (
    <DishWorkspace dish={dish} {...props} />
  ) : (
    <DishBrowser
      onSelectDish={props.onSelectDish}
      checked={props.checked}
      query={props.globalQuery}
      cuisine={props.cuisineFilter}
      onChangeCuisine={props.onChangeCuisine}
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
}: {
  onSelectDish: (id: string) => void;
  checked: Set<string>;
  query: string;
  cuisine: CuisineId | 'all';
  onChangeCuisine: (cuisine: CuisineId | 'all') => void;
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
          <p className="eyebrow">Cook by dish · {results.length} {results.length === 1 ? 'dish' : 'dishes'}</p>
          <h1 className="cook-title-compact">
            What are you <em>cooking</em> tonight?
          </h1>
        </div>
        <p className="cook-sub-compact">
          Pick a dish for guided cuts, prep order, and floating Bubblehead timers.
        </p>
      </header>

      <div className="pill-strip pill-strip-fade" role="toolbar" aria-label="Filter by cuisine">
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
            const skills = [...new Set(d.ingredients.map((i) => i.cutLabel))].slice(0, 3);
            return (
              <li key={d.id}>
                <button className="dish-card" onClick={() => onSelectDish(d.id)}>
                  <div className="dish-card-board">
                    <CuttingBoardSVG compact shapeKey={hero.shapeKey} patternKey={hero.patternKey} step={3} targetMm={hero.targetMm} label={`${hero.name} preview`} />
                    <span className={`cuisine-badge badge-${d.cuisine}`}>{getCuisineMeta(d.cuisine).name}</span>
                  </div>
                  <div className="dish-card-body">
                    <h2 className="dish-card-title">{d.name}</h2>
                    <p className="dish-card-sub">{d.localSubtitle}</p>
                    <ul className="skill-tags">
                      {skills.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <div className="dish-card-meta">
                      <span>{d.ingredients.length} cuts</span>
                      <span><Clock size={13} aria-hidden="true" /> {d.prepMinutes} min</span>
                      <span className={`diff diff-${d.difficulty.toLowerCase()}`}>{d.difficulty}</span>
                      {done > 0 && <span className="progress-chip">{done}/{d.ingredients.length} done</span>}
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

function DishWorkspace({ dish, ingredientId, checked, learnerMode, onSelectDish, onSelectIngredient, onToggleChecked, onAddTimer }: DishStudioProps & { dish: Dish }) {
  const ordered = sortedIngredients(dish);
  const ing = ordered.find((i) => i.id === ingredientId) ?? ordered[0];
  const doneCount = ordered.filter((i) => checked.has(i.id)).length;
  const meta = getCuisineMeta(dish.cuisine);
  const nextUnchecked = ordered.find((i) => !checked.has(i.id) && i.id !== ing.id);

  // Pilot customer-first intro flow on Sinigang na Baboy only
  const isPilotIntro = dish.id === 'sinigang-na-baboy';
  const [started, setStarted] = useState(!isPilotIntro);

  const handleStartCooking = (targetIngId?: string) => {
    if (targetIngId) onSelectIngredient(targetIngId);
    else onSelectIngredient(ordered[0].id);
    setStarted(true);
  };

  if (isPilotIntro && !started) {
    return (
      <SinigangIntroView
        dish={dish}
        ordered={ordered}
        metaName={meta.name}
        onBack={() => onSelectDish(null)}
        onStart={handleStartCooking}
      />
    );
  }

  return (
    <div className={`view workspace stage-enter${isPilotIntro ? ' workspace-pilot' : ''}`}>
      {isPilotIntro ? (
        <header className="prep-compact-bar">
          <div className="prep-compact-left">
            <button className="back-btn intro-back-btn" onClick={() => setStarted(false)}>
              <ArrowLeft size={15} /> Dish intro
            </button>
            <div className="prep-compact-title">
              <span className="mono eyebrow-inline">
                <span className={`dot dot-${dish.cuisine}`} aria-hidden="true" /> {meta.name} · Prep Mode
              </span>
              <h1>{dish.name}</h1>
            </div>
          </div>
          <div className="prep-compact-progress">
            <span className="mono">
              {doneCount === ordered.length ? 'All prepped!' : `${doneCount} of ${ordered.length} cut`}
            </span>
            <div className="meter meter-compact" aria-hidden="true">
              <span style={{ transform: `scaleX(${ordered.length ? doneCount / ordered.length : 0})` }} />
            </div>
          </div>
        </header>
      ) : (
        <>
          <button className="back-btn" onClick={() => onSelectDish(null)}>
            <ArrowLeft size={16} /> All dishes
          </button>

          <section className="dish-banner">
            <div>
              <p className="eyebrow">
                <span className={`dot dot-${dish.cuisine}`} aria-hidden="true" /> {meta.name} · {dish.difficulty} · {dish.prepMinutes} min prep
              </p>
              <h1 className="dish-title">{dish.name}</h1>
              <p className="dish-sub">{dish.localSubtitle}</p>
              <p className="dish-summary">{dish.summary}</p>
            </div>
            <dl className="banner-facts">
              <div>
                <dt><Flame size={14} aria-hidden="true" /> Heat</dt>
                <dd>{dish.heatMethod}</dd>
              </div>
              <div>
                <dt><Sparkles size={14} aria-hidden="true" /> Texture goal</dt>
                <dd>{dish.textureGoal}</dd>
              </div>
              <div>
                <dt>Knives</dt>
                <dd>{dish.recommendedKnives.join(' · ')}</dd>
              </div>
            </dl>
          </section>
        </>
      )}

      <div className="workspace-grid">
        <aside className="prep-panel" aria-label="Prep order">
          <div className="prep-panel-head">
            <h2>Prep order</h2>
            <span className="mono">{doneCount}/{ordered.length}</span>
          </div>
          <div className="meter" aria-hidden="true">
            <span style={{ transform: `scaleX(${ordered.length ? doneCount / ordered.length : 0})` }} />
          </div>
          <ol className="prep-list">
            {ordered.map((i, idx) => {
              const isDone = checked.has(i.id);
              const showStage = idx === 0 || ordered[idx - 1].stage !== i.stage;
              return (
                <li key={i.id} className={showStage ? 'has-stage' : undefined}>
                  {showStage && (
                    <p className="stage-label">
                      <span className="mono">{STAGE_LABELS[i.stage].order}</span> {STAGE_LABELS[i.stage].title}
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
            eyebrow={`${ing.name} · ${ing.quantityNote}`}
            title={ing.cutLabel}
            shapeKey={ing.shapeKey}
            patternKey={ing.patternKey}
            steps={ing.steps}
            targetMm={ing.targetMm}
            bladeAngleDeg={ing.bladeAngleDeg}
            knife={ing.knife}
            motion={ing.motion}
            learnerMode={learnerMode}
          />

          {isPilotIntro && (
            <div className="stage-timers-bar" aria-label="Pin waiting timers to bubblehead">
              <span className="eyebrow">
                <Timer size={13} aria-hidden="true" /> Bubblehead timers
              </span>
              <div className="stage-timers-row">
                {SINIGANG_TIMERS.map((t) => (
                  <button
                    key={t.label}
                    className={`stage-timer-chip${t.isDemo ? ' is-demo' : ''}`}
                    onClick={() => onAddTimer(t.label, t.seconds, dish.id, dish.name)}
                  >
                    <span>{t.label}</span>
                    <span className="mono">{t.display}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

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

          <div className="workspace-footer">
            <div className="workspace-footer-actions">
              <button className={`primary-btn${checked.has(ing.id) ? ' is-done' : ''}`} onClick={() => onToggleChecked(ing.id)}>
                <Check size={16} />{' '}
                {checked.has(ing.id)
                  ? `Clean cut — ${ing.name} ready!`
                  : `Mark ${ing.name} as cut`}
              </button>
              {nextUnchecked && (
                <button className="ghost-btn" onClick={() => onSelectIngredient(nextUnchecked.id)}>
                  Next: {nextUnchecked.name} →
                </button>
              )}
            </div>
            {isPilotIntro && (
              <p className="prep-reassure">
                {doneCount === ordered.length
                  ? 'All prepped! Slide everything into the pot in stages — you’ve got this.'
                  : 'Even or rustic, it cooks down just right. Tap any item in Prep Order to go at your own pace.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const SINIGANG_TIMERS = [
  { label: 'Try 5s alert', seconds: 5, display: '5s', isDemo: true },
  { label: 'Sauté aromatics', seconds: 180, display: '3m', isDemo: false },
  { label: 'Labanos tender', seconds: 360, display: '6m', isDemo: false },
  { label: 'Sitaw crisp', seconds: 180, display: '3m', isDemo: false },
  { label: 'Pork simmer', seconds: 2100, display: '35m', isDemo: false },
] as const;

const SINIGANG_FLAVORS = [
  { label: 'Sour', level: 5, note: 'Bright sampaloc (tamarind) tang that wakes up every bite' },
  { label: 'Comforting', level: 5, note: 'Soul-warming, rice-ready balance for rainy days or late cravings' },
  { label: 'Savory', level: 4, note: 'Rich, slow-simmered pork broth with clean depth' },
  { label: 'Umami', level: 4, note: 'Deep patis, wilted tomato, and broth body' },
  { label: 'Aromatic', level: 3, note: 'Steaming red onion, tomato, and fresh green snap' },
] as const;

function SinigangIntroView({
  dish,
  ordered,
  metaName,
  onBack,
  onStart,
}: {
  dish: Dish;
  ordered: Dish['ingredients'];
  metaName: string;
  onBack: () => void;
  onStart: (targetIngId?: string) => void;
}) {
  return (
    <div className="view dish-intro stage-enter">
      <div className="intro-top-bar">
        <button className="back-btn intro-back-btn" onClick={onBack}>
          <ArrowLeft size={15} /> All dishes
        </button>
      </div>

      <header className="intro-hero">
        <div className="intro-hero-copy">
          <p className="eyebrow">
            <span className={`dot dot-${dish.cuisine}`} aria-hidden="true" /> {metaName} · {dish.difficulty} · {dish.prepMinutes} min prep
          </p>
          <h1 className="dish-title intro-title">{dish.name}</h1>
          <p className="dish-sub">{dish.localSubtitle}</p>
          <p className="intro-hero-desc">
            The Philippines’ signature sour-savory comfort soup — bright tamarind (<em>sampaloc</em>) broth, tender pork, and crisp veggies made for steaming rice and rainy days.
          </p>
        </div>
        <button className="primary-btn intro-hero-cta" onClick={() => onStart(ordered[0].id)}>
          <Sparkles size={16} aria-hidden="true" /> Let’s Get Cooking!
        </button>
      </header>

      <div className="intro-split">
        {/* 1. Ingredients FIRST */}
        <section className="intro-section intro-col-left" aria-labelledby="intro-ing-heading">
          <div className="intro-section-head">
            <h2 id="intro-ing-heading">1. What you’ll be cutting</h2>
            <span className="mono muted">{ordered.length} ingredients · tap any to jump in</span>
          </div>
          <ul className="intro-ing-grid">
            {ordered.map((i, idx) => (
              <li key={i.id}>
                <button className="intro-ing-card" onClick={() => onStart(i.id)}>
                  <div className="intro-ing-board">
                    <CuttingBoardSVG
                      compact
                      shapeKey={i.shapeKey}
                      patternKey={i.patternKey}
                      step={3}
                      targetMm={i.targetMm}
                      label={`${i.name} preview`}
                    />
                    <span className="intro-ing-step mono">0{idx + 1}</span>
                  </div>
                  <div className="intro-ing-meta">
                    <strong>{i.name}</strong>
                    <span className="intro-ing-cut">{i.cutLabel}</span>
                    <span className="intro-ing-qty">{i.quantityNote}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <div className="intro-col-right">
          {/* 2. Flavor Profile */}
          <section className="intro-section" aria-labelledby="intro-flavor-heading">
            <div className="intro-section-head">
              <h2 id="intro-flavor-heading">2. Flavor profile</h2>
              <span className="mono muted">Aslom · savory · bright</span>
            </div>
            <ul className="flavor-list">
              {SINIGANG_FLAVORS.map((f) => (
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

          {/* 3. Local Description & Why People Love It */}
          <section className="intro-section intro-story" aria-labelledby="intro-story-heading">
            <p className="eyebrow">3. Why Filipinos love it</p>
            <h2 id="intro-story-heading">Bahay in a bowl.</h2>
            <p>
              Nothing hits quite like <strong>Sinigang na Baboy</strong> when the skies turn gray or your appetite needs a reset — that first spoonful of bright <em>aslom</em> broth cuts straight through the day’s fatigue before the tender pork even melts. Piled with labanos, sitaw, and collapsed tomatoes beside a mound of steaming rice, it feels less like a recipe and more like home.
            </p>
          </section>

          {/* 4. Aha Moment — Curiosity → "Oh, I've been doing it wrong!" */}
          <section className="intro-section intro-aha" aria-labelledby="intro-aha-heading">
            <p className="eyebrow">4. The aha moment · most cooks miss this</p>
            <h2 id="intro-aha-heading">Why labanos turns mushy (and how to fix it)</h2>
            <div className="aha-compare">
              <div className="aha-wrong">
                <span className="mono aha-tag">Common mistake</span>
                <p>Slicing radish into thin flat coins and trimming the whole onion root — everything shreds or disintegrates in a rolling boil.</p>
              </div>
              <div className="aha-right">
                <span className="mono aha-tag">Chef fix</span>
                <p>Keep a sliver of onion root intact and cut labanos at a thick 45° oblique bias — ~40% more surface area for sour broth, zero mush.</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 5. Encouraging CTA */}
      <div className="intro-cta-bar">
        <div className="intro-cta-copy">
          <strong>Your first bowl is closer than it looks.</strong>
          <p>One pot, clear step-by-step cuts starting with {ordered[0].name}, and steamy rice waiting at the finish line.</p>
        </div>
        <button className="primary-btn intro-cta-btn" onClick={() => onStart(ordered[0].id)}>
          <Sparkles size={16} aria-hidden="true" /> Let’s Get Cooking!
        </button>
      </div>
    </div>
  );
}
