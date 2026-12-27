import { useMemo, useState } from 'react';
import { ArrowRight, Bell, Check, Crosshair, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { DISHES, KNIFE_CUTS, QUIZ_QUESTIONS, getCuisineMeta } from '../data/kutsinaData';
import { CuttingBoardSVG } from './CuttingBoardSVG';
import { sortedIngredients } from './DishStudio';

interface Props {
  checked: Set<string>;
  leftHanded?: boolean;
  onOpenDish: (dishId: string, ingredientId?: string) => void;
  onOpenCut: (cutId: string) => void;
  onOpenTrain: () => void;
  onOpenBasics: () => void;
  onTriggerDemoTimer: () => void;
  onResetChecked: () => void;
}

function readLocalStats() {
  let warmupCount = 0;
  let drillsDone = 0;
  let safetyGate = 0;
  let rubricAvg = '—';
  try {
    const w = localStorage.getItem('kutsina.warmup.v1');
    if (w) warmupCount = (JSON.parse(w) as string[]).length;
  } catch { /* ignore */ }
  try {
    const t = localStorage.getItem('kutsina.training.v1');
    if (t) {
      const parsed = JSON.parse(t) as {
        safetyChecks?: string[];
        completedDrills?: string[];
        rubric?: Record<string, number>;
      };
      safetyGate = parsed.safetyChecks?.length ?? 0;
      drillsDone = parsed.completedDrills?.length ?? 0;
      const vals = Object.values(parsed.rubric ?? {});
      if (vals.length) {
        rubricAvg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
      }
    }
  } catch { /* ignore */ }
  return { warmupCount, drillsDone, safetyGate, rubricAvg };
}

export function PrepAndQuiz({
  checked,
  leftHanded = false,
  onOpenDish,
  onOpenCut,
  onOpenTrain,
  onOpenBasics,
  onTriggerDemoTimer,
  onResetChecked,
}: Props) {
  const active = DISHES.filter((d) => d.ingredients.some((i) => checked.has(i.id)));
  const stats = useMemo(() => readLocalStats(), [checked]);

  return (
    <div className="view stage-enter">
      <section className="hero hero-tight">
        <p className="eyebrow">My Board · Unified Kitchen Hub</p>
        <h1 className="hero-title">
          Prep check &amp; <em>knife mastery</em>.
        </h1>
        <p className="hero-lede">
          Every tab connects back here — track Module 0 safety, Training Ground drills, active dishes, and your knife instinct score.
        </p>
      </section>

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

        <button className="hub-tile" onClick={onOpenTrain}>
          <Crosshair size={18} aria-hidden="true" />
          <div>
            <span className="mono hub-tile-val">{stats.drillsDone}/9 drills</span>
            <strong>Training Ground</strong>
            <span className="hub-tile-sub">Rubric {stats.rubricAvg}/4 · Gate {stats.safetyGate}/3</span>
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

      <div className="prep-quiz-grid">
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
                Nothing sliced yet. Start in <strong>Cook</strong> to tick off ingredients — or run a drill in <strong>Training Ground</strong> first.
              </p>
              <div className="control-group control-group-wrap">
                <button className="primary-btn" onClick={() => onOpenDish('sinigang-na-baboy')}>
                  Start Sinigang Guide <ArrowRight size={15} />
                </button>
                <button className="ghost-btn" onClick={onOpenTrain}>
                  Open Training Ground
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

        <Quiz leftHanded={leftHanded} onOpenCut={onOpenCut} onOpenTrain={onOpenTrain} />
      </div>
    </div>
  );
}

function Quiz({
  leftHanded,
  onOpenCut,
  onOpenTrain,
}: {
  leftHanded: boolean;
  onOpenCut: (cutId: string) => void;
  onOpenTrain: () => void;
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
        ? 'Sharp instincts. Ready for Level 3–4 drills!'
        : score >= total - 2
          ? 'Solid hands — revisit a cut guide or run a quick Training Ground set.'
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
          <button className="ghost-btn" onClick={onOpenTrain}>
            <Crosshair size={15} /> Practice Drills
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
