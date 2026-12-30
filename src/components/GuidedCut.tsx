import { lazy, Suspense, useEffect, useState } from 'react';
import { Box, ChevronLeft, ChevronRight, Eye, EyeOff, Gauge, Grid3x3, Hand, Image as ImageIcon, Layers, Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { CutPatternKey, CutStep, IngredientShapeKey, LearnerMode } from '../types';
import { CuttingBoardSVG, parseMm, sizeAnalogy } from './CuttingBoardSVG';

const ProduceCut3D = lazy(() => import('./cut3d/ProduceCut3D'));
import { PRODUCE_3D_SPECS, SHAPE_TO_3D_KIND, TOTAL_STAGES } from './cut3d/types';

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
  const kind3d = SHAPE_TO_3D_KIND[shapeKey];
  const has3D = Boolean(kind3d);
  const [viewStyle, setViewStyle] = useState<'photo' | 'blueprint' | '3d'>(has3D ? '3d' : 'photo');
  const [stage3d, setStage3d] = useState<number>(0);
  useEffect(() => {
    if (SHAPE_TO_3D_KIND[shapeKey]) setViewStyle('3d');
    else setViewStyle((v) => (v === '3d' ? 'photo' : v));
  }, [shapeKey]);
  const [spread, setSpread] = useState(1);
  // @es:upd:cut-phase-strip sync 3-beat Jazz phase cue strip with board animation t=261230-0816Z s=001
  const [slowMo, setSlowMo] = useState(false);
  const [animNonce, setAnimNonce] = useState(0);
  const [phaseIdx, setPhaseIdx] = useState<0 | 1 | 2>(2);
  const [speaking, setSpeaking] = useState(false);
  const last = steps.length - 1;
  useEffect(() => {
    if (!kind3d) return;
    setStage3d(PRODUCE_3D_SPECS[kind3d].mapGuideStep(step, steps.length));
  }, [kind3d, step, steps.length]);
  const approxMm = parseMm(targetMm);

  useEffect(() => {
    const durScale = slowMo ? 1.85 : 1;
    if (step === 0 && animNonce === 0) {
      setPhaseIdx(0);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPhaseIdx(2);
      return;
    }
    setPhaseIdx(0);
    const t1 = window.setTimeout(() => setPhaseIdx(1), Math.round(280 * durScale));
    const t2 = window.setTimeout(() => setPhaseIdx(2), Math.round(980 * durScale));
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [step, animNonce, slowMo]);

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
    const stepMs = Math.max(
      Math.round(STEP_MS_BY_MODE[learnerMode] * (slowMo ? 2.1 : 1.3)),
      Math.round(2550 * (slowMo ? 1.85 : 1))
    );
    const t = window.setTimeout(() => setStep((s) => Math.min(s + 1, last)), stepMs);
    return () => window.clearTimeout(t);
  }, [playing, step, last, learnerMode, slowMo]);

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
        {kind3d && viewStyle === '3d' ? (
          <Suspense fallback={<div className="tomato-3d-loading mono">Loading 3D studio…</div>}>
            <ProduceCut3D
              kind={kind3d}
              step={stage3d}
              totalSteps={TOTAL_STAGES}
              spread={spread}
              speed={slowMo ? 'slow' : 'normal'}
              leftHanded={leftHanded}
              animNonce={animNonce}
              showZones
              showStageBar
              onStageChange={(st) => {
                setPlaying(false);
                setStage3d(st);
                setAnimNonce((n) => n + 1);
              }}
              onCanvasClick={() => {
                setPlaying(false);
                if (stage3d < TOTAL_STAGES - 1) {
                  setStage3d((s) => Math.min(TOTAL_STAGES - 1, s + 1));
                  setAnimNonce((n) => n + 1);
                } else {
                  setStage3d(0);
                  setAnimNonce((n) => n + 1);
                }
              }}
            />
          </Suspense>
        ) : (
          <CuttingBoardSVG
            shapeKey={shapeKey}
            patternKey={patternKey}
            step={step}
            targetMm={targetMm}
            bladeAngleDeg={bladeAngleDeg}
            knife={knife}
            showGuides={showGuides}
            showGrid={showGrid}
            leftHanded={leftHanded}
            viewStyle={viewStyle === 'blueprint' ? 'blueprint' : 'photo'}
            spread={spread}
            animateCut
            speed={slowMo ? 'slow' : 'normal'}
            showZones
            animNonce={animNonce}
            onBoardClick={() => {
              setPlaying(false);
              if (step < last) setStep((s) => Math.min(s + 1, last));
              else setAnimNonce((n) => n + 1);
            }}
          />
        )}
        <div className="board-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${(step + 1) / steps.length})` }} />
        </div>
        <div className="cut-phase-strip mono" aria-hidden="true">
          <span className={phaseIdx === 0 ? 'is-live' : 'is-past'}>01 Approach</span>
          <span className={phaseIdx === 1 ? 'is-live' : phaseIdx > 1 ? 'is-past' : ''}>02 Blade Pass</span>
          <span className={phaseIdx === 2 ? 'is-live' : ''}>03 Part &amp; Sort</span>
          <span className="cut-phase-hint">{step < last ? 'Tap board to slice' : 'Tap board to replay'}</span>
        </div>
      </div>

      {(viewStyle === 'photo' || viewStyle === '3d') && step >= 1 && (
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
            aria-pressed={slowMo}
            onClick={() => {
              setSlowMo((v) => !v);
              setAnimNonce((n) => n + 1);
            }}
            title="Toggle calm 0.5× slow-motion cut & sort animation"
          >
            <Gauge size={15} /> {slowMo ? '0.5× Slow' : '1× Pace'}
          </button>
          <button
            className="toggle-btn"
            onClick={() => setAnimNonce((n) => n + 1)}
            title="Replay the cut and piece-sorting motion for this step"
          >
            <RotateCcw size={14} /> Replay cut
          </button>
          {has3D && (
            <button
              className="toggle-btn"
              aria-pressed={viewStyle === '3d'}
              onClick={() => setViewStyle('3d')}
                            title={`Interactive 3D ${kind3d ?? ''} cutting model`}
            >
              <Box size={15} /> 3D
            </button>
          )}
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
