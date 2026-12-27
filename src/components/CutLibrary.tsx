import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Crosshair, ShieldCheck, TriangleAlert } from 'lucide-react';
import type { Difficulty, KnifeCut, LearnerMode } from '../types';
import { KNIFE_CUTS } from '../data/kutsinaData';
import { CuttingBoardSVG } from './CuttingBoardSVG';
import { GuidedCut } from './GuidedCut';
import { RhythmPacer } from './RhythmPacer';

const DIFFS: (Difficulty | 'all')[] = ['all', 'Beginner', 'Intermediate', 'Precision'];

// Strict easiest -> hardest progression across the entire knife atlas
const EASIEST_TO_HARDEST_ORDER = [
  'mince-crush',
  'wedges',
  'bias',
  'rangiri',
  'cheek-cube',
  'large-dice',
  'pole-to-pole',
  'paysanne-rounds',
  'batonnet',
  'medium-dice',
  'chiffonade',
  'julienne',
  'small-dice-concasse',
  'brunoise',
  'sengiri',
  'fine-brunoise',
] as const;

const DIFF_META: Record<Difficulty, { tier: string; dots: number }> = {
  Beginner: { tier: 'T1 · Easy', dots: 1 },
  Intermediate: { tier: 'T2 · Mid', dots: 2 },
  Precision: { tier: 'T3 · Hard', dots: 3 },
};

interface Props {
  cutId: string | null;
  onSelectCut: (id: string | null) => void;
  learnerMode?: LearnerMode;
  leftHanded?: boolean;
  onToggleLeftHanded?: () => void;
  onOpenBasics?: () => void;
  onOpenTrain?: () => void;
}

export function CutLibrary({
  cutId,
  onSelectCut,
  learnerMode = 'home',
  leftHanded = false,
  onToggleLeftHanded,
  onOpenBasics,
  onOpenTrain,
}: Props) {
  const [diff, setDiff] = useState<Difficulty | 'all'>('all');
  const cut = cutId ? KNIFE_CUTS.find((c) => c.id === cutId) : undefined;

  const sortedAll = useMemo(() => {
    const rank = (id: string) => {
      const idx = EASIEST_TO_HARDEST_ORDER.indexOf(id as (typeof EASIEST_TO_HARDEST_ORDER)[number]);
      return idx === -1 ? 999 : idx;
    };
    return [...KNIFE_CUTS].sort((a, b) => rank(a.id) - rank(b.id));
  }, []);

  if (cut) {
    return (
      <CutDetail
        cut={cut}
        onBack={() => onSelectCut(null)}
        learnerMode={learnerMode}
        leftHanded={leftHanded}
        onToggleLeftHanded={onToggleLeftHanded}
        onOpenBasics={onOpenBasics}
        onOpenTrain={onOpenTrain}
      />
    );
  }

  const list = sortedAll.filter((c) => diff === 'all' || c.difficulty === diff);

  return (
    <div className="view">
      <section className="hero hero-tight">
        <p className="eyebrow">Technique atlas · easiest to hardest</p>
        <h1 className="hero-title">
          {sortedAll.length} cuts, <em>easiest to hardest</em>.
        </h1>
        <p className="hero-lede">
          Start with forgiving wedges and crush prep, then climb step by step toward razor-clean brunoise and fine julienne.
        </p>
      </section>

      <div className="pill-strip pill-strip-fade" role="toolbar" aria-label="Filter by difficulty">
        {onOpenBasics && (
          <button className="pill pill-safety" onClick={onOpenBasics}>
            <ShieldCheck size={14} aria-hidden="true" /> Module 0: Safe Grip &amp; Care
          </button>
        )}
        {DIFFS.map((d) => (
          <button key={d} className="pill" aria-pressed={diff === d} onClick={() => setDiff(d)}>
            {d === 'all' ? `All levels (${sortedAll.length})` : `${DIFF_META[d].tier}`}
          </button>
        ))}
      </div>

      <ul className="cut-grid cut-grid-visual">
        {list.map((c) => {
          const ladderIdx = sortedAll.findIndex((item) => item.id === c.id) + 1;
          const meta = DIFF_META[c.difficulty];
          return (
            <li key={c.id}>
              <button className="cut-card cut-card-visual" onClick={() => onSelectCut(c.id)}>
                <div className="cut-card-board">
                  <CuttingBoardSVG
                    compact
                    shapeKey={c.demoShapeKey}
                    patternKey={c.patternKey}
                    step={3}
                    targetMm={c.targetMm}
                    bladeAngleDeg={c.bladeAngleDeg}
                    label={`${c.name} cut visual`}
                  />
                  <span className="cut-ladder-num mono">{String(ladderIdx).padStart(2, '0')}</span>
                  <span className={`diff diff-${c.difficulty.toLowerCase()} cut-tier-badge`}>
                    {meta.tier}
                  </span>
                </div>

                <div className="cut-card-body">
                  <div className="cut-card-top">
                    <span className="tier-meter" aria-label={`Difficulty ${meta.dots} of 3`}>
                      {[1, 2, 3].map((n) => (
                        <span key={n} className={`tier-pip${n <= meta.dots ? ' is-on' : ''}`} />
                      ))}
                    </span>
                    <span className="mono cut-card-mm">{c.targetMm}</span>
                  </div>
                  <h2 className="cut-card-name">{c.name}</h2>
                  {c.localTerm && <p className="cut-card-local">{c.localTerm}</p>}
                  <MmScale mm={c.scaleMmNumeric} />
                  <p className="cut-card-best">{c.bestFor}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MmScale({ mm }: { mm: number }) {
  const width = Math.min(Math.max(mm, 1), 30);
  return (
    <div className="mm-scale" aria-label={`Approximately ${mm} millimetres`}>
      <div className="mm-scale-ticks" />
      <div className="mm-scale-bar" style={{ width: `${(width / 30) * 100}%` }} />
    </div>
  );
}

function CutDetail({
  cut,
  onBack,
  learnerMode,
  leftHanded,
  onToggleLeftHanded,
  onOpenBasics,
  onOpenTrain,
}: {
  cut: KnifeCut;
  onBack: () => void;
  learnerMode: LearnerMode;
  leftHanded?: boolean;
  onToggleLeftHanded?: () => void;
  onOpenBasics?: () => void;
  onOpenTrain?: () => void;
}) {
  return (
    <div className="view workspace">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={16} /> All techniques
      </button>
      <div className="workspace-grid library-grid">
        <div className="workspace-main">
          <GuidedCut
            key={cut.id}
            eyebrow={`${cut.localTerm ?? cut.difficulty} · demo on ${cut.demoIngredientName}`}
            title={cut.name}
            shapeKey={cut.demoShapeKey}
            patternKey={cut.patternKey}
            steps={cut.steps}
            targetMm={cut.targetMm}
            bladeAngleDeg={cut.bladeAngleDeg}
            knife={cut.recommendedKnife}
            motion={cut.motion}
            learnerMode={learnerMode}
            leftHanded={leftHanded}
            onToggleLeftHanded={onToggleLeftHanded}
          />
          <div className="insight-grid">
            <article className="insight insight-why">
              <h4>Why it matters</h4>
              <p>{cut.whyItMatters}</p>
            </article>
            <article className="insight insight-avoid">
              <h4><TriangleAlert size={16} aria-hidden="true" /> Common mistake</h4>
              <p>{cut.commonMistake}</p>
            </article>
            <article className="insight insight-cue">
              <h4><Check size={16} aria-hidden="true" /> Pro fix</h4>
              <p>{cut.proFix}</p>
            </article>
          </div>
        </div>
        <aside className="library-side">
          <section className="side-card">
            <p className="eyebrow">Grip</p>
            <p>{cut.gripCue}</p>
            <p className="eyebrow">Best for</p>
            <p>{cut.bestFor}</p>
            {onOpenTrain && (
              <button className="primary-btn" style={{ marginTop: 8, width: '100%', justifyContent: 'center' }} onClick={onOpenTrain}>
                <Crosshair size={15} /> Practice in Training Ground
              </button>
            )}
          </section>
          <RhythmPacer learnerMode={learnerMode} onOpenBasics={onOpenBasics} />
        </aside>
      </div>
    </div>
  );
}
