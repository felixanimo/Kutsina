import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Grid3x3, Hand, Image as ImageIcon, Layers, Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { CutPatternKey, CutStep, IngredientShapeKey, LearnerMode } from '../types';
import { CuttingBoardSVG, parseMm, sizeAnalogy } from './CuttingBoardSVG';

interface GuidedCutProps {
  shapeKey: IngredientShapeKey;
  patternKey: CutPatternKey;
  steps: CutStep[];
  targetMm: string;
  bladeAngleDeg: number;
  knife: string;
  motion: string;
  title: string;
  eyebrow?: string;
  learnerMode?: LearnerMode;
  leftHanded?: boolean;
  onToggleLeftHanded?: () => void;
}

const STEP_MS_BY_MODE: Record<LearnerMode, number> = {
  home: 2600,
  student: 1900,
  comfort: 4200,
};

export function GuidedCut({
  shapeKey,
  patternKey,
  steps,
  targetMm,
  bladeAngleDeg,
  knife,
  motion,
  title,
  eyebrow,
  learnerMode = 'home',
  leftHanded = false,
  onToggleLeftHanded,
}: GuidedCutProps) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [showGrid, setShowGrid] = useState(learnerMode === 'student');
  const [viewStyle, setViewStyle] = useState<'photo' | 'blueprint'>('photo');
  const [spread, setSpread] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const last = steps.length - 1;
  const approxMm = parseMm(targetMm);

  useEffect(() => {
    if (learnerMode === 'student') setShowGrid(true);
  }, [learnerMode]);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const toggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const cur = steps[step];
    const handWord = leftHanded ? 'left-handed mirror view' : 'right-handed view';
    const utter = new SpeechSynthesisUtterance(
      `Step ${step + 1}: ${cur.label}. ${cur.instruction} Safety cue: ${cur.clawCue}. Showing ${handWord}.`
    );
    utter.rate = learnerMode === 'comfort' ? 0.9 : 1;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => Math.min(s + 1, last)), STEP_MS_BY_MODE[learnerMode]);
    return () => window.clearTimeout(t);
  }, [playing, step, last, learnerMode]);

  const togglePlay = () => {
    if (!playing && step >= last) setStep(0);
    setPlaying((p) => !p);
  };

  const current = steps[step];

  return (
    <section className="guided" aria-label={`Guided cut: ${title}`}>
      <header className="guided-head">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h3 className="guided-title">{title}</h3>
        </div>
        <dl className="spec-row">
          <div className="spec">
            <dt>Target · ≈ {sizeAnalogy(approxMm)}</dt>
            <dd>{targetMm}</dd>
          </div>
          <div className="spec">
            <dt>Angle</dt>
            <dd>{bladeAngleDeg}°</dd>
          </div>
          <div className="spec">
            <dt>Knife</dt>
            <dd>{knife}</dd>
          </div>
          <div className="spec">
            <dt>Motion</dt>
            <dd>{motion}</dd>
          </div>
        </dl>
      </header>

      <div className="board-frame">
        <CuttingBoardSVG
          shapeKey={shapeKey}
          patternKey={patternKey}
          step={step}
          targetMm={targetMm}
          bladeAngleDeg={bladeAngleDeg}
          showGuides={showGuides}
          showGrid={showGrid}
          leftHanded={leftHanded}
          viewStyle={viewStyle}
          spread={spread}
        />
        <div className="board-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${(step + 1) / steps.length})` }} />
        </div>
      </div>

      {viewStyle === 'photo' && step >= 1 && (
        <label className="spread-bar">
          <span className="spread-label mono">
            <Maximize2 size={13} aria-hidden="true" /> Separate pieces
          </span>
          <input
            type="range"
            min={0}
            max={1.4}
            step={0.05}
            value={spread}
            onChange={(e) => setSpread(parseFloat(e.target.value))}
            aria-label="Adjust cut piece separation"
          />
          <span className="spread-val mono">{Math.round(spread * 100)}%</span>
        </label>
      )}

      <div className="guided-controls">
        <div className="control-group">
          <button className="icon-btn" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0} aria-label="Previous step">
            <ChevronLeft size={18} />
          </button>
          <button className="play-btn" onClick={togglePlay} aria-pressed={playing}>
            {playing ? <Pause size={16} /> : step >= last ? <RotateCcw size={16} /> : <Play size={16} />}
            <span>{playing ? 'Pause' : step >= last ? 'Replay' : 'Auto-step'}</span>
          </button>
          <button className="icon-btn" onClick={() => { setPlaying(false); setStep((s) => Math.min(last, s + 1)); }} disabled={step === last} aria-label="Next step">
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="control-group control-group-wrap">
          <button
            className="toggle-btn"
            aria-pressed={viewStyle === 'photo'}
            onClick={() => setViewStyle((v) => (v === 'photo' ? 'blueprint' : 'photo'))}
            title="Switch between real produce photo and blueprint schematic"
          >
            {viewStyle === 'photo' ? <ImageIcon size={15} /> : <Layers size={15} />}
            {viewStyle === 'photo' ? 'Photo' : 'Blueprint'}
          </button>
          <button className="toggle-btn" aria-pressed={showGuides} onClick={() => setShowGuides((v) => !v)}>
            {showGuides ? <Eye size={15} /> : <EyeOff size={15} />} Guides
          </button>
          <button className="toggle-btn" aria-pressed={showGrid} onClick={() => setShowGrid((v) => !v)}>
            <Grid3x3 size={15} /> mm grid
          </button>
          {onToggleLeftHanded && (
            <button className="toggle-btn" aria-pressed={leftHanded} onClick={onToggleLeftHanded} title="Mirror board for left-handed cooks">
              <Hand size={15} /> {leftHanded ? 'LH' : 'RH'}
            </button>
          )}
          <button className="toggle-btn" aria-pressed={speaking} onClick={toggleSpeak} title="Read current step aloud">
            {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />} {speaking ? 'Stop' : 'Speak'}
          </button>
        </div>
      </div>

      <ol className="step-list">
        {steps.map((st, i) => (
          <li key={st.label}>
            <button
              className={`step-item${i === step ? ' is-active' : ''}${i < step ? ' is-done' : ''}`}
              aria-current={i === step ? 'step' : undefined}
              onClick={() => { setPlaying(false); setStep(i); }}
            >
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="step-label">{st.label}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="step-detail" key={step}>
        <p className="step-instruction">{current.instruction}</p>
        <p className="step-claw">
          <Hand size={15} aria-hidden="true" /> {current.clawCue}
        </p>
        {learnerMode === 'student' && (
          <p className="step-student-cue mono">
            EXAM SPEC: Hold {bladeAngleDeg}° bevel · aim within ±2 mm practice band ({targetMm}) · auto-step {STEP_MS_BY_MODE.student / 1000}s cadence
          </p>
        )}
        {learnerMode === 'comfort' && (
          <p className="step-comfort-cue">
            Take your time — no rush at all. Pause anytime, keep your knuckles tucked gently, and tap Next when ready.
          </p>
        )}
      </div>
    </section>
  );
}
