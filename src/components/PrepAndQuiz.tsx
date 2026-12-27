import { useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { DISHES, KNIFE_CUTS, QUIZ_QUESTIONS, getCuisineMeta } from '../data/kutsinaData';
import { CuttingBoardSVG } from './CuttingBoardSVG';
import { sortedIngredients } from './DishStudio';

interface Props {
  checked: Set<string>;
  onOpenDish: (dishId: string, ingredientId?: string) => void;
  onOpenCut: (cutId: string) => void;
  onResetChecked: () => void;
}

export function PrepAndQuiz({ checked, onOpenDish, onOpenCut, onResetChecked }: Props) {
  const active = DISHES.filter((d) => d.ingredients.some((i) => checked.has(i.id)));

  return (
    <div className="view">
      <section className="hero hero-tight">
        <p className="eyebrow">My board</p>
        <h1 className="hero-title">
          Prep check &amp; <em>knife instinct</em>.
        </h1>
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
            <p className="empty">
              Nothing sliced yet. Open a dish in <strong>Cook</strong> and tick off ingredients as you cut them.
            </p>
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
                      {next ? `Continue with ${next.name}` : 'Review dish'} <ArrowRight size={15} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <Quiz onOpenCut={onOpenCut} />
      </div>
    </div>
  );
}

function Quiz({ onOpenCut }: { onOpenCut: (cutId: string) => void }) {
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
    const verdict = score === total ? 'Sharp instincts. The board is yours.' : score >= total - 2 ? 'Solid hands — a couple of cuts to revisit.' : 'Good start. Walk through the guided cuts and try again.';
    return (
      <section className="quiz quiz-done" aria-label="Quiz result">
        <p className="eyebrow">Test your knife instinct</p>
        <p className="quiz-score mono">
          {score}<small>/{total}</small>
        </p>
        <p className="quiz-verdict">{verdict}</p>
        <button className="primary-btn" onClick={restart}>
          <RotateCcw size={16} /> Try again
        </button>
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
            <button key={o.id} role="radio" aria-checked={picked === o.id} className={`quiz-option${state}`} onClick={() => choose(o.id)} disabled={answered && o.id !== picked && o.id !== q.correctId}>
              <span className="quiz-option-board">
                <CuttingBoardSVG compact shapeKey={q.shapeKey} patternKey={o.patternKey} step={3} targetMm="4 mm" label={o.label} />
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
          <div className="control-group">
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
