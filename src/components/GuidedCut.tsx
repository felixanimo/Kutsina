import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Box,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  Grid3x3,
  Hand,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CutPatternKey, CutStep, IngredientShapeKey, LearnerMode } from '../types';
import { CuttingBoardSVG, parseMm, sizeAnalogy } from './CuttingBoardSVG';
import { PrepFocusOverlay } from './PrepFocusOverlay';
import { ArRulerModal } from './ArRulerModal';
import { CulinaryInsightsStrip } from './CulinaryInsightsStrip';

const ProduceCut3D = lazy(() => import('./cut3d/ProduceCut3D'));
import { PRODUCE_3D_SPECS, resolve3DCutForRecipe, TOTAL_STAGES } from './cut3d/types';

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
  const resolved3d = resolve3DCutForRecipe(shapeKey, patternKey, title, eyebrow, knife);
  const kind3d = resolved3d?.kind;
  const has3D = Boolean(resolved3d);
  const [viewStyle, setViewStyle] = useState<'photo' | 'blueprint' | '3d'>(has3D ? '3d' : 'photo');
  const [stage3d, setStage3d] = useState<number>(0);
  useEffect(() => {
    if (resolved3d) setViewStyle('3d');
    else setViewStyle((v) => (v === '3d' ? 'photo' : v));
  }, [shapeKey, patternKey, Boolean(resolved3d)]);
  const [spread, setSpread] = useState(1);
  // @es:upd:cut-phase-strip sync 3-beat Jazz phase cue strip with board animation t=261230-0816Z s=001
  const [slowMo, setSlowMo] = useState(false);
  const [animNonce, setAnimNonce] = useState(0);
  const [phaseIdx, setPhaseIdx] = useState<0 | 1 | 2>(2);
  const [speaking, setSpeaking] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [focusOpen, setFocusOpen] = useState(false);
  const [arOpen, setArOpen] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Say “next”, “back”, “replay”, or “slow”');
  const [wakeLocked, setWakeLocked] = useState(false);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [metronomeBpm, setMetronomeBpm] = useState(learnerMode === 'comfort' ? 48 : learnerMode === 'student' ? 78 : 64);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const wakeRef = useRef<{ release: () => Promise<void> } | null>(null);
  const last = steps.length - 1;

  const speechCtor =
    typeof window !== 'undefined'
      ? (window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionLike;
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }).SpeechRecognition ??
        (window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }).webkitSpeechRecognition
      : undefined;
  const voiceSupported = Boolean(speechCtor);

  const handleNextStep = useCallback(() => {
    setPlaying(false);
    setStep((s) => Math.min(last, s + 1));
  }, [last]);

  const handlePrevStep = useCallback(() => {
    setPlaying(false);
    setStep((s) => Math.max(0, s - 1));
  }, []);

  const handleReplay = useCallback(() => {
    setAnimNonce((n) => n + 1);
  }, []);

  // Gentle wooden board-tap metronome (Web Audio API)
  useEffect(() => {
    if (!metronomeOn) return;
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) audioCtxRef.current = new Ctor();
    }
    void audioCtxRef.current?.resume();
    const playKnock = () => {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(92, t + 0.08);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.28, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    };
    playKnock();
    const id = window.setInterval(playKnock, Math.round(60000 / metronomeBpm));
    return () => window.clearInterval(id);
  }, [metronomeOn, metronomeBpm]);

  useEffect(() => () => void audioCtxRef.current?.close(), []);

  // Hands-free Web Speech API voice commands ("next", "back", "replay", "slow", "3d", "photo")
  useEffect(() => {
    if (!voiceOn || !speechCtor) return;
    let active = true;
    const rec = new speechCtor();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    setVoiceStatus('Listening… say “next”, “back”, “replay”');
    rec.onresult = (ev: SpeechRecognitionEventLike) => {
      const lastRes = ev.results[ev.results.length - 1];
      const text = (lastRes?.[0]?.transcript ?? '').toLowerCase().trim();
      if (!text) return;
      if (text.includes('next') || text.includes('forward')) {
        handleNextStep();
        setVoiceStatus(`Heard “${text}” → Next step`);
      } else if (text.includes('back') || text.includes('previous')) {
        handlePrevStep();
        setVoiceStatus(`Heard “${text}” → Previous step`);
      } else if (text.includes('replay') || text.includes('again')) {
        handleReplay();
        setVoiceStatus(`Heard “${text}” → Replaying`);
      } else if (text.includes('slow')) {
        setSlowMo((v) => !v);
        setVoiceStatus(`Heard “${text}” → Toggled pace`);
      } else if (text.includes('3d') && has3D) {
        setViewStyle('3d');
        setVoiceStatus(`Heard “${text}” → 3D Studio`);
      } else if (text.includes('photo')) {
        setViewStyle('photo');
        setVoiceStatus(`Heard “${text}” → Photo board`);
      } else {
        setVoiceStatus(`Heard “${text}”`);
      }
    };
    rec.onerror = () => {
      if (active) setVoiceStatus('Mic unavailable — tap controls anytime');
    };
    rec.onend = () => {
      if (active) {
        try {
          rec.start();
        } catch {
          /* ignore restart race */
        }
      }
    };
    try {
      rec.start();
    } catch {
      setVoiceStatus('Unable to start mic');
    }
    return () => {
      active = false;
      try {
        rec.stop();
      } catch {
        /* ignore */
      }
    };
  }, [voiceOn, speechCtor, has3D, handleNextStep, handlePrevStep, handleReplay]);

  // Screen Wake Lock for Prep Focus mode
  useEffect(() => {
    const release = () => {
      void wakeRef.current?.release?.();
      wakeRef.current = null;
    };
    if (!wakeLocked) {
      release();
      return;
    }
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (!nav.wakeLock) return;
    void nav.wakeLock
      .request('screen')
      .then((l) => {
        wakeRef.current = l;
      })
      .catch(() => setWakeLocked(false));
    return release;
  }, [wakeLocked]);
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
  const activeToolCount = Number(voiceOn) + Number(metronomeOn) + Number(slowMo) + Number(showGrid);

  const activeBoardElement =
    resolved3d && viewStyle === '3d' ? (
      <Suspense fallback={<div className="tomato-3d-loading mono">Loading 3D studio…</div>}>
        <ProduceCut3D
          kind={resolved3d.kind}
          cutMode={resolved3d.cutMode}
          variety={resolved3d.variety}
          knifeStyleOverride={resolved3d.knifeStyle}
          badgeOverride={resolved3d.badge}
          targetMmOverride={targetMm}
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
    );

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
        {!focusOpen ? activeBoardElement : <div className="tomato-3d-loading mono">Prep Focus mode active</div>}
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

      {/* Calm, uncluttered primary control bar — secondary kitchen tools live inside the collapsible Tools drawer */}
      <div className="guided-controls">
        <div className="control-group">
          <button className="icon-btn" onClick={handlePrevStep} disabled={step === 0} aria-label="Previous step">
            <ChevronLeft size={18} />
          </button>
          <button className="play-btn" onClick={togglePlay} aria-pressed={playing}>
            {playing ? <Pause size={16} /> : step >= last ? <RotateCcw size={16} /> : <Play size={16} />}
            <span>{playing ? 'Pause' : step >= last ? 'Replay' : 'Auto-step'}</span>
          </button>
          <button className="icon-btn" onClick={handleNextStep} disabled={step === last} aria-label="Next step">
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="control-group control-group-wrap">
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
            aria-pressed={viewStyle === 'photo' || viewStyle === 'blueprint'}
            onClick={() => setViewStyle((v) => (v === 'photo' ? 'blueprint' : 'photo'))}
            title="Switch between real produce photo and blueprint schematic"
          >
            {viewStyle === 'photo' ? <Layers size={15} /> : <ImageIcon size={15} />}
            {viewStyle === 'photo' ? 'Blueprint' : 'Photo'}
          </button>
          <button
            className="toggle-btn"
            onClick={() => setFocusOpen(true)}
            title="Open full-screen hands-free Prep Focus mode"
          >
            <Maximize2 size={14} /> Focus
          </button>
          <button
            className="toggle-btn"
            aria-expanded={toolsOpen}
            aria-pressed={toolsOpen || activeToolCount > 0}
            onClick={() => setToolsOpen((v) => !v)}
            title="Kitchen tools: Voice, Metronome, AR Ruler, Pace, Grid, Left-Handed"
          >
            <SlidersHorizontal size={14} /> Tools{activeToolCount > 0 ? ` (${activeToolCount})` : ''}
          </button>
        </div>
      </div>

      {toolsOpen && (
        <div className="guided-tools-tray" role="region" aria-label="Kitchen studio tools">
          <div className="guided-tools-row">
            <button
              className="toggle-btn"
              aria-pressed={voiceOn}
              disabled={!voiceSupported}
              onClick={() => setVoiceOn((v) => !v)}
              title={voiceSupported ? 'Hands-free voice commands: next, back, replay, slow' : 'Voice recognition not supported in this browser'}
            >
              {voiceOn ? <Mic size={14} /> : <MicOff size={14} />} {voiceOn ? 'Voice On' : 'Voice'}
            </button>
            <button
              className="toggle-btn"
              aria-pressed={metronomeOn}
              onClick={() => setMetronomeOn((v) => !v)}
              title="Subtle wooden board-tap cadence metronome"
            >
              <Activity size={14} /> {metronomeOn ? `${metronomeBpm} BPM` : 'Tap Tempo'}
            </button>
            <button
              className="toggle-btn"
              onClick={() => setArOpen(true)}
              title="Open calibrated millimeter camera overlay"
            >
              <Ruler size={14} /> AR Ruler
            </button>
            <button
              className="toggle-btn"
              aria-pressed={slowMo}
              onClick={() => {
                setSlowMo((v) => !v);
                setAnimNonce((n) => n + 1);
              }}
            >
              <Gauge size={14} /> {slowMo ? '0.5× Slow' : '1× Pace'}
            </button>
            <button className="toggle-btn" onClick={handleReplay}>
              <RotateCcw size={14} /> Replay
            </button>
            <button className="toggle-btn" aria-pressed={showGuides} onClick={() => setShowGuides((v) => !v)}>
              {showGuides ? <Eye size={14} /> : <EyeOff size={14} />} Guides
            </button>
            <button className="toggle-btn" aria-pressed={showGrid} onClick={() => setShowGrid((v) => !v)}>
              <Grid3x3 size={14} /> mm grid
            </button>
            {onToggleLeftHanded && (
              <button className="toggle-btn" aria-pressed={leftHanded} onClick={onToggleLeftHanded}>
                <Hand size={14} /> {leftHanded ? 'LH' : 'RH'}
              </button>
            )}
            <button className="toggle-btn" aria-pressed={speaking} onClick={toggleSpeak}>
              {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />} {speaking ? 'Stop' : 'Speak'}
            </button>
          </div>
          {voiceOn && <p className="guided-voice-pill mono">{voiceStatus}</p>}
          {metronomeOn && (
            <div className="guided-bpm-strip mono">
              <span>Board tap tempo:</span>
              {[48, 64, 78, 92].map((b) => (
                <button
                  key={b}
                  type="button"
                  className={`guided-bpm-chip${metronomeBpm === b ? ' is-active' : ''}`}
                  onClick={() => setMetronomeBpm(b)}
                >
                  {b}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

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

      <CulinaryInsightsStrip
        patternKey={patternKey}
        bladeAngleDeg={bladeAngleDeg}
        knife={knife}
        motion={motion}
        targetMm={targetMm}
      />

      {focusOpen && (
        <PrepFocusOverlay
          title={title}
          eyebrow={eyebrow}
          step={step}
          totalSteps={steps.length}
          stepLabel={current.label}
          stepInstruction={current.instruction}
          clawCue={current.clawCue}
          voiceEnabled={voiceOn}
          voiceStatus={voiceStatus}
          voiceSupported={voiceSupported}
          wakeLocked={wakeLocked}
          metronomeBpm={metronomeBpm}
          metronomeOn={metronomeOn}
          onPrev={handlePrevStep}
          onNext={handleNextStep}
          onReplay={handleReplay}
          onToggleVoice={() => setVoiceOn((v) => !v)}
          onToggleWakeLock={() => setWakeLocked((v) => !v)}
          onToggleMetronome={() => setMetronomeOn((v) => !v)}
          onChangeBpm={setMetronomeBpm}
          onClose={() => setFocusOpen(false)}
        >
          {activeBoardElement}
        </PrepFocusOverlay>
      )}

      {arOpen && (
        <ArRulerModal targetMm={targetMm} title={title} onClose={() => setArOpen(false)} />
      )}
    </section>
  );
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript?: string }>>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
