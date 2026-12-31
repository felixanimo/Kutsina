import { useMemo, useState } from 'react';
import { ArrowRight, Bell, BookOpen, Check, Compass, Crosshair, RotateCcw, ShieldCheck, Sparkles, X } from 'lucide-react';
import { DISHES, KNIFE_CUTS, QUIZ_QUESTIONS, getCuisineMeta } from '../data/kutsinaData';
import { CuttingBoardSVG } from './CuttingBoardSVG';
import { sortedIngredients } from './DishStudio';
import { DrawCutDrill } from './DrawCutDrill';
import { KnifeRollMastery } from './KnifeRollMastery';

function loadDrillScores(): Record<string, number> {
  try {
    const raw = localStorage.getItem('kutsina.drillMastery.v1');
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

interface Props {
  checked: Set<string>;
  leftHanded?: boolean;
  onOpenDish: (dishId: string, ingredientId?: string) => void;
  onOpenCut: (cutId: string) => void;
  onOpenBasics: () => void;
  onTriggerDemoTimer: () => void;
  onResetChecked: () => void;
}

function readLocalStats() {
  let warmupCount = 0;
  try {
    const w = localStorage.getItem('kutsina.warmup.v1');
    if (w) warmupCount = (JSON.parse(w) as string[]).length;
  } catch { /* ignore */ }
  return { warmupCount };
}

export function PrepAndQuiz({
  checked,
  leftHanded = false,
  onOpenDish,
  onOpenCut,
  onOpenBasics,
  onTriggerDemoTimer,
  onResetChecked,
}: Props) {
  const active = DISHES.filter((d) => d.ingredients.some((i) => checked.has(i.id)));
  const stats = useMemo(() => readLocalStats(), [checked]);
  const [boardTab, setBoardTab] = useState<'roll' | 'drill' | 'quiz'>('roll');
  const [drillScores, setDrillScores] = useState<Record<string, number>>(loadDrillScores);

  return (
    <div className="view stage-enter">
      <section className="hero hero-tight">
        <p className="eyebrow">My Board · Unified Kitchen Hub</p>
        <h1 className="hero-title">
          Prep check &amp; <em>knife mastery</em>.
        </h1>
        <p className="hero-lede">
          Track active dishes, build your chef’s knife roll, and sharpen grain &amp; angle instinct without leaving the board.
        </p>
      </section>

      {/* Clean 3-tab sub-switch so My Board stays spacious and never vertically clumped */}
      <div className="board-subtabs" role="tablist" aria-label="My Board sections">
        <button
          type="button"
          role="tab"
          aria-selected={boardTab === 'roll'}
          className={`board-subtab${boardTab === 'roll' ? ' is-active' : ''}`}
          onClick={() => setBoardTab('roll')}
        >
          <Sparkles size={15} aria-hidden="true" /> Prep &amp; Knife Roll
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={boardTab === 'drill'}
          className={`board-subtab${boardTab === 'drill' ? ' is-active' : ''}`}
          onClick={() => setBoardTab('drill')}
        >
          <Crosshair size={15} aria-hidden="true" /> Draw-the-Cut Drill
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={boardTab === 'quiz'}
          className={`board-subtab${boardTab === 'quiz' ? ' is-active' : ''}`}
          onClick={() => setBoardTab('quiz')}
        >
          <Compass size={15} aria-hidden="true" /> Instinct Quiz
        </button>
      </div>

      {boardTab === 'roll' && (
        <>
          {/* Connected Hub Strip */}
          <section className="hub-strip" aria-label="Connected Kutsina progress">
            <button className="hub-tile" onClick={onOpenBasics}>
              <ShieldCheck size={18} aria-hidden="true" />
              <div>
                <span className="mono hub-tile-val">{stats.warmupCount}/5</span>
                <strong>Module 0 Safety</strong>
                <span className="hub-tile-sub">{stats.warmupCount === 5 ? 'Station locked & ready' : 'Tap to run 60s warmup'}</span>
              </div>
            </button>

            <button className="hub-tile" onClick={() => onOpenCut(KNIFE_CUTS[0].id)}>
              <BookOpen size={18} aria-hidden="true" />
              <div>
                <span className="mono hub-tile-val">{KNIFE_CUTS.length} cuts</span>
                <strong>Technique Atlas</strong>
                <span className="hub-tile-sub">Step-by-step blade guides &amp; pacer</span>
              </div>
            </button>

            <button className="hub-tile" onClick={onTriggerDemoTimer}>
              <Bell size={18} aria-hidden="true" />
              <div>
                <span className="mono hub-tile-val">5s test</span>
                <strong>Bubblehead Alert</strong>
                <span className="hub-tile-sub">Preview floating chime &amp; toast</span>
              </div>
            </button>
          </section>

          <KnifeRollMastery
            checked={checked}
            drillScores={drillScores}
            onOpenCut={onOpenCut}
          />

          <section className="board-summary" aria-label="Active prep">
            <div className="section-head">
              <h2>On the board</h2>
              {active.length > 0 && (
                <button className="link-btn" onClick={onResetChecked}>
                  <RotateCcw size={14} /> Clear
                </button>
              )}
            </div>
            {active.length === 0 ? (
              <div className="empty-hub-box">
                <p className="empty">
                  Nothing sliced yet. Start in <strong>Cook</strong> to tick off ingredients — or test your hand in <strong>Draw-the-Cut Drill</strong>.
                </p>
                <div className="control-group control-group-wrap">
                  <button className="primary-btn" onClick={() => onOpenDish('sinigang-na-baboy')}>
                    Start Sinigang Guide <ArrowRight size={15} />
                  </button>
                  <button className="ghost-btn" onClick={() => setBoardTab('drill')}>
                    Try Draw-the-Cut Drill
                  </button>
                </div>
              </div>
            ) : (
              <ul className="active-list">
                {active.map((d) => {
                  const ordered = sortedIngredients(d);
                  const done = ordered.filter((i) => checked.has(i.id));
                  const next = ordered.find((i) => !checked.has(i.id));
                  return (
                    <li key={d.id} className="active-dish">
                      <div className="active-dish-head">
                        <div>
                          <p className="eyebrow">
                            <span className={`dot dot-${d.cuisine}`} aria-hidden="true" /> {getCuisineMeta(d.cuisine).name}
                          </p>
                          <h3>{d.name}</h3>
                        </div>
                        <span className="mono">{done.length}/{ordered.length}</span>
                      </div>
                      <div className="meter" aria-hidden="true">
                        <span style={{ transform: `scaleX(${done.length / ordered.length})` }} />
                      </div>
                      <ul className="tick-list">
                        {ordered.map((i) => (
                          <li key={i.id} className={checked.has(i.id) ? 'is-done' : undefined}>
                            {checked.has(i.id) ? <Check size={13} strokeWidth={3} /> : <span className="tick-dot" />}
                            {i.name} <span className="muted">· {i.cutLabel}</span>
                          </li>
                        ))}
                      </ul>
                      <button className="link-btn" onClick={() => onOpenDish(d.id, next?.id)}>
                        {next ? `Continue with ${next.name}` : 'Review dish & stovetop'} <ArrowRight size={15} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {boardTab === 'drill' && (
        <DrawCutDrill
          leftHanded={leftHanded}
          onScoreSaved={(scores) => setDrillScores(scores)}
          onOpenCut={onOpenCut}
        />
      )}

      {boardTab === 'quiz' && (
        <Quiz leftHanded={leftHanded} onOpenCut={onOpenCut} />
      )}
    </div>
  );
}

function Quiz({
  leftHanded,
  onOpenCut,
}: {
  leftHanded: boolean;
  onOpenCut: (cutId: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const total = QUIZ_QUESTIONS.length;
  const finished = index >= total;

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
  };

  if (finished) {
    const verdict =
      score === total
        ? 'Sharp instincts. The board is yours.'
        : score >= total - 2
          ? 'Solid hands — revisit a cut guide in Techniques to sharpen the rest.'
          : 'Good start. Walk through the guided cuts and Module 0 safety, then try again.';
    return (
      <section className="quiz quiz-done" aria-label="Quiz result">
        <p className="eyebrow">Test your knife instinct</p>
        <p className="quiz-score mono">
          {score}<small>/{total}</small>
        </p>
        <p className="quiz-verdict">{verdict}</p>
        <div className="control-group control-group-wrap">
          <button className="primary-btn" onClick={restart}>
            <RotateCcw size={16} /> Try again
          </button>
          <button className="ghost-btn" onClick={() => onOpenCut(KNIFE_CUTS[0].id)}>
            <BookOpen size={15} /> Browse Techniques
          </button>
        </div>
      </section>
    );
  }

  const q = QUIZ_QUESTIONS[index];
  const answered = picked !== null;
  const related = KNIFE_CUTS.find((c) => c.id === q.relatedCutId);

  const choose = (id: string) => {
    if (answered) return;
    setPicked(id);
    if (id === q.correctId) setScore((s) => s + 1);
  };

  return (
    <section className="quiz" aria-label="Knife instinct quiz">
      <div className="quiz-head">
        <p className="eyebrow">Test your knife instinct</p>
        <span className="mono">
          {index + 1}/{total}
        </span>
      </div>
      <div className="quiz-dots" aria-hidden="true">
        {QUIZ_QUESTIONS.map((qq, i) => (
          <span key={qq.id} className={i < index ? 'is-done' : i === index ? 'is-active' : undefined} />
        ))}
      </div>
      <p className="quiz-context">
        <span className={`dot dot-${q.cuisine}`} aria-hidden="true" /> {q.dishContext}
      </p>
      <h3 className="quiz-prompt">{q.prompt}</h3>

      <div className="quiz-options" role="radiogroup" aria-label="Answers" key={q.id}>
        {q.options.map((o) => {
          const state = !answered ? '' : o.id === q.correctId ? ' is-correct' : o.id === picked ? ' is-wrong' : ' is-dim';
          return (
            <button
              key={o.id}
              role="radio"
              aria-checked={picked === o.id}
              className={`quiz-option${state}`}
              onClick={() => choose(o.id)}
              disabled={answered && o.id !== picked && o.id !== q.correctId}
            >
              <span className="quiz-option-board">
                <CuttingBoardSVG
                  compact
                  shapeKey={q.shapeKey}
                  patternKey={o.patternKey}
                  step={3}
                  targetMm="4 mm"
                  leftHanded={leftHanded}
                  label={o.label}
                />
              </span>
              <span className="quiz-option-text">
                <strong>{o.label}</strong>
                <span>{o.sublabel}</span>
              </span>
              {answered && o.id === q.correctId && <Check className="quiz-mark" size={18} strokeWidth={3} />}
              {answered && o.id === picked && o.id !== q.correctId && <X className="quiz-mark" size={18} strokeWidth={3} />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="quiz-explain" aria-live="polite">
          <p className="quiz-verdict-line">{picked === q.correctId ? 'Exactly right.' : 'Not quite.'}</p>
          <p>{q.explanation}</p>
          <p className="quiz-takeaway">{q.takeaway}</p>
          <div className="control-group control-group-wrap">
            <button className="primary-btn" onClick={() => { setIndex((i) => i + 1); setPicked(null); }}>
              {index + 1 === total ? 'See result' : 'Next question'} <ArrowRight size={16} />
            </button>
            {related && (
              <button className="ghost-btn" onClick={() => onOpenCut(related.id)}>
                Practice {related.name}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
