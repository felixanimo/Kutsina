import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ProduceCategory } from '../types';
import { PRODUCE_PROFILES, getCuisineMeta } from '../data/kutsinaData';
import { CuttingBoardSVG, shapeFill } from './CuttingBoardSVG';

const CATEGORIES: { id: ProduceCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'aromatics', label: 'Aromatics' },
  { id: 'herbs', label: 'Herbs' },
];

interface Props {
  onOpenDish: (dishId: string, ingredientId: string) => void;
}

export function IngredientCompare({ onOpenDish }: Props) {
  const [category, setCategory] = useState<ProduceCategory | 'all'>('all');
  const [produceId, setProduceId] = useState(PRODUCE_PROFILES[0].id);

  const list = PRODUCE_PROFILES.filter((p) => category === 'all' || p.category === category);
  const produce = PRODUCE_PROFILES.find((p) => p.id === produceId) ?? PRODUCE_PROFILES[0];

  return (
    <div className="view">
      <section className="hero hero-tight">
        <p className="eyebrow">Same ingredient, different dish</p>
        <h1 className="hero-title">
          One <em>{produce.name.toLowerCase()}</em>, {produce.comparisons.length} ways to cut it.
        </h1>
      </section>

      <div className="pill-strip" role="toolbar" aria-label="Filter by category">
        {CATEGORIES.map((c) => (
          <button key={c.id} className="pill" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="produce-strip" role="listbox" aria-label="Choose an ingredient">
        {list.map((p) => (
          <button
            key={p.id}
            role="option"
            aria-selected={p.id === produce.id}
            className="produce-chip"
            onClick={() => setProduceId(p.id)}
          >
            <span className="produce-swatch" style={{ background: shapeFill(p.shapeKey) }} aria-hidden="true" />
            {p.name}
          </button>
        ))}
      </div>

      <section className="anatomy" aria-label={`${produce.name} anatomy`}>
        <div>
          <p className="eyebrow">Anatomy</p>
          <p>{produce.anatomyNote}</p>
        </div>
        <div>
          <p className="eyebrow">Grain rule</p>
          <p>{produce.grainTip}</p>
        </div>
      </section>

      <ul className="compare-grid" key={produce.id}>
        {produce.comparisons.map((c, i) => (
          <li key={c.ingredientId} className="compare-card" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="compare-board">
              <CuttingBoardSVG compact shapeKey={produce.shapeKey} patternKey={c.patternKey} step={3} targetMm={c.targetMm} label={`${c.cutLabel} preview`} />
            </div>
            <div className="compare-body">
              <p className="eyebrow">
                <span className={`dot dot-${c.cuisine}`} aria-hidden="true" /> {getCuisineMeta(c.cuisine).name} · {c.dishName}
              </p>
              <h2 className="compare-title">{c.cutLabel}</h2>
              <p className="compare-specs mono">
                {c.targetMm} · {c.bladeAngleDeg}°
              </p>
              <p className="compare-reason">{c.reason}</p>
              <button className="link-btn" onClick={() => onOpenDish(c.dishId, c.ingredientId)}>
                Open guided cut <ArrowRight size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
