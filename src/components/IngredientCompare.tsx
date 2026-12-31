import { useState } from 'react';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import type { ProduceCategory } from '../types';
import { KNIFE_CUTS, PRODUCE_PROFILES, getCuisineMeta } from '../data/kutsinaData';
import { CuttingBoardSVG, produceImageSrc } from './CuttingBoardSVG';

const CATEGORIES: { id: ProduceCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'aromatics', label: 'Aromatics' },
  { id: 'herbs', label: 'Herbs' },
];

interface Props {
  leftHanded?: boolean;
  onOpenDish: (dishId: string, ingredientId: string) => void;
  onOpenCut: (cutId: string) => void;
  onOpenBasics: () => void;
}

export function IngredientCompare({
  leftHanded = false,
  onOpenDish,
  onOpenCut,
  onOpenBasics,
}: Props) {
  const [category, setCategory] = useState<ProduceCategory | 'all'>('all');
  const [produceId, setProduceId] = useState(PRODUCE_PROFILES[0].id);

  const list = PRODUCE_PROFILES.filter((p) => category === 'all' || p.category === category);
  const produce = PRODUCE_PROFILES.find((p) => p.id === produceId) ?? PRODUCE_PROFILES[0];

  const findCutId = (patternKey: string) =>
    KNIFE_CUTS.find((k) => k.patternKey === patternKey)?.id;

  return (
    <div className="view stage-enter">
      <section className="hero hero-tight">
        <p className="eyebrow">Same ingredient, different dish</p>
        <h1 className="hero-title">
          One <em>{produce.name.toLowerCase()}</em>, {produce.comparisons.length} ways to cut it.
        </h1>
        <p className="hero-lede">
          Same produce, different geometry — tap any cut to start.
        </p>
      </section>

      <div className="pill-strip pill-strip-fade" role="toolbar" aria-label="Filter by category">
        <button className="pill pill-safety" onClick={onOpenBasics}>
          <ShieldCheck size={14} aria-hidden="true" /> Safe Grip Setup
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className="pill" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="produce-strip pill-strip-fade" role="listbox" aria-label="Choose an ingredient">
        {list.map((p) => (
          <button
            key={p.id}
            role="option"
            aria-selected={p.id === produce.id}
            className="produce-chip"
            onClick={() => setProduceId(p.id)}
          >
            <img
              className="produce-chip-thumb"
              src={produceImageSrc(p.shapeKey)}
              alt=""
              width={20}
              height={20}
              loading="lazy"
              decoding="async"
            />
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
        {produce.comparisons.map((c) => {
          const matchingCutId = findCutId(c.patternKey);
          const handleOpen = () => onOpenDish(c.dishId, c.ingredientId);
          return (
            <li
              key={c.ingredientId}
              className="compare-card is-clickable"
              role="button"
              tabIndex={0}
              aria-label={`${c.cutLabel} for ${c.dishName} — open dish cut`}
              onClick={handleOpen}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpen();
                }
              }}
            >
              <div className="compare-board">
                <CuttingBoardSVG
                  compact
                  shapeKey={produce.shapeKey}
                  patternKey={c.patternKey}
                  step={3}
                  targetMm={c.targetMm}
                  leftHanded={leftHanded}
                  label={`${c.cutLabel} preview`}
                />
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
                <div className="compare-actions">
                  <button
                    type="button"
                    className="link-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpen();
                    }}
                  >
                    Open dish cut <ArrowRight size={15} />
                  </button>
                  {matchingCutId && (
                    <button
                      type="button"
                      className="compare-sub-link mono"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCut(matchingCutId);
                      }}
                    >
                      <BookOpen size={13} aria-hidden="true" /> Technique
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
