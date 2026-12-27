import { useState } from 'react';
import { ArrowLeft, Check, TriangleAlert } from 'lucide-react';
import type { Difficulty, KnifeCut, LearnerMode } from '../types';
import { KNIFE_CUTS } from '../data/kutsinaData';
import { GuidedCut } from './GuidedCut';
import { RhythmPacer } from './RhythmPacer';

const DIFFS: (Difficulty | 'all')[] = ['all', 'Beginner', 'Intermediate', 'Precision'];

interface Props {
  cutId: string | null;
  onSelectCut: (id: string | null) => void;
  learnerMode?: LearnerMode;
}

export function CutLibrary({ cutId, onSelectCut, learnerMode = 'home' }: Props) {
  const [diff, setDiff] = useState<Difficulty | 'all'>('all');
  const cut = cutId ? KNIFE_CUTS.find((c) => c.id === cutId) : undefined;

  if (cut) return <CutDetail cut={cut} onBack={() => onSelectCut(null)} learnerMode={learnerMode} />;

  const list = KNIFE_CUTS.filter((c) => diff === 'all' || c.difficulty === diff);

  return (
    <div className="view">
      <section className="hero hero-tight">
        <p className="eyebrow">Technique atlas</p>
        <h1 className="hero-title">
          Ten cuts that cover <em>most kitchens</em> on earth.
        </h1>
      </section>

      <div className="pill-strip" role="toolbar" aria-label="Filter by difficulty">
        {DIFFS.map((d) => (
          <button key={d} className="pill" aria-pressed={diff === d} onClick={() => setDiff(d)}>
            {d === 'all' ? 'All levels' : d}
          </button>
        ))}
      </div>

      <ul className="cut-grid">
        {list.map((c) => (
          <li key={c.id}>
            <button className="cut-card" onClick={() => onSelectCut(c.id)}>
              <div className="cut-card-top">
                <span className={`diff diff-${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                <span className="mono cut-card-mm">{c.targetMm}</span>
              </div>
              <h2 className="cut-card-name">{c.name}</h2>
              {c.localTerm && <p className="cut-card-local">{c.localTerm}</p>}
              <MmScale mm={c.scaleMmNumeric} />
              <p className="cut-card-best">{c.bestFor}</p>
            </button>
          </li>
        ))}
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

function CutDetail({ cut, onBack, learnerMode }: { cut: KnifeCut; onBack: () => void; learnerMode: LearnerMode }) {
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
          </section>
          <RhythmPacer />
        </aside>
      </div>
    </div>
  );
}
