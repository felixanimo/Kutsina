import React, { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface KnifeRollMasteryProps {
  checked: Set<string>;
  drillScores: Record<string, number>;
  onOpenCut: (cutId: string) => void;
}

type KnifeShape = 'santoku' | 'gyuto' | 'cleaver' | 'paring';

interface RollFamily {
  id: string;
  name: string;
  subtitle: string;
  bladeName: string;
  knifeShape: KnifeShape;
  signatureCutId: string;
  signatureCutLabel: string;
  ingredientIds: string[];
  drillIds: string[];
}

const FAMILIES: RollFamily[] = [
  {
    id: 'japanese-precision',
    name: 'Japanese Precision',
    subtitle: 'Clean push cuts, roll-cuts & whisper-thin shreds',
    bladeName: 'Santoku · Nakiri',
    knifeShape: 'santoku',
    signatureCutId: 'rangiri',
    signatureCutLabel: 'Rangiri Roll-Cut',
    ingredientIds: [
      'tonkatsu-cabbage',
      'nikujaga-carrot',
      'nikujaga-potato',
      'nikujaga-onion',
      'tonjiru-daikon',
      'tonjiru-carrot',
      'sunomono-daikon',
      'tsuma-daikon-sheet',
      'tsuma-daikon-shred',
    ],
    drillIds: ['nikujaga-carrot'],
  },
  {
    id: 'french-classic',
    name: 'French Classic Dice',
    subtitle: 'Uniform geometry for slow caramelization & confit',
    bladeName: "Chef's Gyuto",
    knifeShape: 'gyuto',
    signatureCutId: 'brunoise',
    signatureCutLabel: 'Classic Brunoise',
    ingredientIds: [
      'fos-onion',
      'fos-garlic',
      'ratatouille-pepper',
      'ratatouille-zucchini',
      'ratatouille-tomato',
      'ragu-onion',
      'ragu-carrot',
      'ragu-celery',
      'pont-neuf-potato',
      'hassel-potato',
      'tourne-carrot',
    ],
    drillIds: ['french-onion', 'pico-onion'],
  },
  {
    id: 'wok-aromatics',
    name: 'Wok & Aromatics',
    subtitle: 'High-heat bias, lozenges & bruised garlic',
    bladeName: 'Chinese Cleaver',
    knifeShape: 'cleaver',
    signatureCutId: 'bias',
    signatureCutLabel: 'Diagonal Bias',
    ingredientIds: [
      'sinigang-sitaw',
      'adobo-garlic',
      'adobo-scallion',
      'lumpia-carrot',
      'padthai-shallot',
      'padthai-chives',
      'somtum-papaya',
      'pai-cucumber',
      'kp-pepper',
      'kp-ginger',
      'kp-scallion',
    ],
    drillIds: ['sinigang-sitaw', 'kung-pao-pepper'],
  },
  {
    id: 'citrus-fruit',
    name: 'Citrus & Fruit',
    subtitle: 'Membrane-free segments & intact seed pockets',
    bladeName: 'Petty · Paring',
    knifeShape: 'paring',
    signatureCutId: 'supreme',
    signatureCutLabel: 'Citrus Suprême',
    ingredientIds: [
      'tonkatsu-lemon',
      'sando-strawberry',
      'sando-kiwi',
      'ceviche-mango',
      'ceviche-avocado',
      'caprese-tomato',
      'sicilian-orange',
      'sicilian-avocado',
    ],
    drillIds: ['caprese-tomato'],
  },
];

function masteryTier(ratio: number): string {
  if (ratio >= 0.85) return 'Chef de Partie';
  if (ratio >= 0.5) return 'Station Ready';
  if (ratio > 0) return 'Line Prep';
  return 'Unrolled';
}

const KnifeSilhouette: React.FC<{ shape: KnifeShape; fillRatio: number; uid: string }> = ({
  shape,
  fillRatio,
  uid,
}) => {
  const pct = Math.round(Math.max(0, Math.min(1, fillRatio)) * 100);
  const gradId = `kroll-steel-${uid}`;

  return (
    <svg
      className="kroll-knife-svg"
      viewBox="0 0 120 34"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f4d38c" />
          <stop offset={`${pct}%`} stopColor="#d9aa52" />
          <stop offset={`${pct}%`} stopColor="rgba(226, 213, 194, 0.28)" />
          <stop offset="100%" stopColor="rgba(226, 213, 194, 0.18)" />
        </linearGradient>
      </defs>

      {shape === 'santoku' ? (
        <g>
          {/* Blade */}
          <path
            d="M36 9 L106 9 C112 9 115 15 115 22 L38 22 C36 22 35 19 35 16 Z"
            fill={`url(#${gradId})`}
            stroke="rgba(244, 211, 140, 0.58)"
            strokeWidth="1"
          />
          {/* Octagonal wa-handle */}
          <rect x="6" y="11" width="27" height="8" rx="2" fill="#3a291f" stroke="rgba(244,211,140,0.45)" strokeWidth="0.9" />
          <rect x="28" y="11" width="6" height="8" rx="1" fill="#b9821e" />
        </g>
      ) : null}

      {shape === 'gyuto' ? (
        <g>
          {/* Tapered chef blade */}
          <path
            d="M38 11 L115 11 C106 20 82 24 39 24 L37 16 Z"
            fill={`url(#${gradId})`}
            stroke="rgba(244, 211, 140, 0.58)"
            strokeWidth="1"
          />
          {/* Western riveted handle */}
          <path
            d="M7 12 C7 10 10 10 34 11 L34 18 C14 19 7 18 7 16 Z"
            fill="#2b1f18"
            stroke="rgba(244,211,140,0.42)"
            strokeWidth="0.9"
          />
          <circle cx="14" cy="14.5" r="1.2" fill="#f4d38c" />
          <circle cx="22" cy="14.5" r="1.2" fill="#f4d38c" />
          <rect x="33" y="10.5" width="4" height="8.5" rx="1" fill="#d9aa52" />
        </g>
      ) : null}

      {shape === 'cleaver' ? (
        <g>
          {/* Rectangular Chinese cai dao */}
          <path
            d="M36 5 L112 5 L112 27 L38 27 C36 27 36 24 36 20 Z"
            fill={`url(#${gradId})`}
            stroke="rgba(244, 211, 140, 0.58)"
            strokeWidth="1"
          />
          <circle cx="105" cy="10" r="1.8" fill="#1e1713" stroke="rgba(244,211,140,0.55)" strokeWidth="0.8" />
          <rect x="7" y="12" width="27" height="8" rx="3" fill="#463123" stroke="rgba(244,211,140,0.42)" strokeWidth="0.9" />
          <rect x="31" y="11.5" width="4" height="9" rx="1" fill="#b9821e" />
        </g>
      ) : null}

      {shape === 'paring' ? (
        <g>
          {/* Agile petite blade */}
          <path
            d="M44 13 L103 14 C96 20 78 21 45 21 Z"
            fill={`url(#${gradId})`}
            stroke="rgba(244, 211, 140, 0.58)"
            strokeWidth="1"
          />
          <rect x="14" y="13" width="28" height="7" rx="3" fill="#2e2119" stroke="rgba(244,211,140,0.42)" strokeWidth="0.9" />
          <circle cx="22" cy="16.5" r="1.1" fill="#f4d38c" />
          <circle cx="31" cy="16.5" r="1.1" fill="#f4d38c" />
        </g>
      ) : null}
    </svg>
  );
};

export const KnifeRollMastery: React.FC<KnifeRollMasteryProps> = ({
  checked,
  drillScores,
  onOpenCut,
}) => {
  const familyStats = useMemo(() => {
    return FAMILIES.map((fam) => {
      const preppedCount = fam.ingredientIds.filter((id) => checked.has(id)).length;
      const passedDrills = fam.drillIds.filter((id) => (drillScores[id] ?? 0) >= 75).length;
      const bestDrill = fam.drillIds.reduce(
        (max, id) => Math.max(max, drillScores[id] ?? 0),
        0
      );
      const totalUnits = fam.ingredientIds.length + fam.drillIds.length;
      const doneUnits = preppedCount + passedDrills;
      const ratio = totalUnits > 0 ? doneUnits / totalUnits : 0;

      return {
        family: fam,
        preppedCount,
        passedDrills,
        bestDrill,
        totalUnits,
        doneUnits,
        ratio,
        tier: masteryTier(ratio),
      };
    });
  }, [checked, drillScores]);

  const totalDone = familyStats.reduce((sum, s) => sum + s.doneUnits, 0);
  const totalPossible = familyStats.reduce((sum, s) => sum + s.totalUnits, 0);

  return (
    <section className="kroll-wrap" aria-labelledby="kroll-heading">
      <header className="kroll-header">
        <div>
          <span className="kroll-eyebrow">Chef&apos;s Knife Roll</span>
          <h2 id="kroll-heading" className="kroll-title">
            Station Mastery by Tradition
          </h2>
        </div>

        <div className="kroll-overall">
          <span className="kroll-overall-num">
            {totalDone} / {totalPossible}
          </span>
          <span className="kroll-overall-label">cuts &amp; drills logged</span>
        </div>
      </header>

      <div className="kroll-leather">
        <div className="kroll-stitch-top" aria-hidden="true" />

        <div className="kroll-grid">
          {familyStats.map(
            ({ family, doneUnits, totalUnits, ratio, bestDrill, tier }) => (
              <article key={family.id} className="kroll-slot">
                <div className="kroll-slot-top">
                  <span className="kroll-blade-tag">{family.bladeName}</span>
                  <span className="kroll-rivet" aria-hidden="true" />
                </div>

                <div className="kroll-pocket">
                  <KnifeSilhouette
                    shape={family.knifeShape}
                    fillRatio={ratio}
                    uid={family.id}
                  />
                </div>

                <div className="kroll-slot-body">
                  <h3 className="kroll-slot-title">{family.name}</h3>
                  <p className="kroll-slot-sub">{family.subtitle}</p>
                </div>

                <div className="kroll-slot-meta">
                  <span className="kroll-count">
                    {doneUnits} / {totalUnits}
                  </span>
                  <span className="kroll-tier">{tier}</span>
                  {bestDrill > 0 ? (
                    <span className="kroll-drill-best">Drill {bestDrill}%</span>
                  ) : null}
                </div>

                <button
                  type="button"
                  className="kroll-action"
                  onClick={() => onOpenCut(family.signatureCutId)}
                >
                  <span>Practice {family.signatureCutLabel}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </article>
            )
          )}
        </div>

        <div className="kroll-stitch-bottom" aria-hidden="true" />
      </div>
    </section>
  );
};

export default KnifeRollMastery;
