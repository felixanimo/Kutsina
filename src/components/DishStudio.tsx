import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Flame, Lightbulb, Search, TriangleAlert, Sparkles } from 'lucide-react';
import type { CuisineId, Dish } from '../types';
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
  onSelectDish: (dishId: string | null) => void;
  onSelectIngredient: (ingredientId: string) => void;
  onToggleChecked: (ingredientId: string) => void;
}

export function DishStudio(props: DishStudioProps) {
  const dish = props.dishId ? DISHES.find((d) => d.id === props.dishId) : undefined;
  return dish ? <DishWorkspace dish={dish} {...props} /> : <DishBrowser onSelectDish={props.onSelectDish} checked={props.checked} />;
}

/* ------------------------------------------------------------------ */

function DishBrowser({ onSelectDish, checked }: { onSelectDish: (id: string) => void; checked: Set<string> }) {
  const [cuisine, setCuisine] = useState<CuisineId | 'all'>('all');
  const [query, setQuery] = useState('');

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
    <div className="view">
      <section className="hero">
        <p className="eyebrow">Knife skills, in context</p>
        <h1 className="hero-title">
          What are you <em>cooking</em> tonight?
        </h1>
        <p className="hero-lede">
          Pick a dish and Kutsina shows you exactly how to cut every ingredient — and why that cut matters for that cuisine.
        </p>
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Sinigang, onion soup, mango…"
            aria-label="Search dishes or ingredients"
          />
        </label>
      </section>

      <div className="pill-strip" role="toolbar" aria-label="Filter by cuisine">
        <button className="pill" aria-pressed={cuisine === 'all'} onClick={() => setCuisine('all')}>
          All cuisines
        </button>
        {CUISINES.map((c) => (
          <button key={c.id} className="pill" aria-pressed={cuisine === c.id} onClick={() => setCuisine(c.id)}>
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

function DishWorkspace({ dish, ingredientId, checked, onSelectDish, onSelectIngredient, onToggleChecked }: DishStudioProps & { dish: Dish }) {
  const ordered = sortedIngredients(dish);
  const ing = ordered.find((i) => i.id === ingredientId) ?? ordered[0];
  const doneCount = ordered.filter((i) => checked.has(i.id)).length;
  const meta = getCuisineMeta(dish.cuisine);
  const nextUnchecked = ordered.find((i) => !checked.has(i.id) && i.id !== ing.id);

  return (
    <div className="view workspace">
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
          />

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
            <button className={`primary-btn${checked.has(ing.id) ? ' is-done' : ''}`} onClick={() => onToggleChecked(ing.id)}>
              <Check size={16} /> {checked.has(ing.id) ? 'Cut — nice work' : `Mark ${ing.name} as cut`}
            </button>
            {nextUnchecked && (
              <button className="ghost-btn" onClick={() => onSelectIngredient(nextUnchecked.id)}>
                Next: {nextUnchecked.name} →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
