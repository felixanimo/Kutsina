import { useEffect, useRef, useState } from 'react';
import { Pause, Play, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import type { LearnerMode } from '../types';

interface RhythmPacerProps {
  learnerMode?: LearnerMode;
  onOpenBasics?: () => void;
}

const DEFAULT_BPM: Record<LearnerMode, number> = {
  home: 60,
  student: 78,
  comfort: 48,
};

/** Visual + optional audio cadence guide for steady, safe knife strokes. */
export function RhythmPacer({ learnerMode = 'home', onOpenBasics }: RhythmPacerProps) {
  const [bpm, setBpm] = useState(DEFAULT_BPM[learnerMode]);
  const [running, setRunning] = useState(false);
  const [sound, setSound] = useState(false);
  const [beat, setBeat] = useState(0);
  const ctxRef = useRef<AudioContext | null>(null);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  useEffect(() => {
    setBpm(DEFAULT_BPM[learnerMode]);
  }, [learnerMode]);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      setBeat((b) => b + 1);
      if (soundRef.current) knock(ctxRef.current);
    };
    tick();
    const id = window.setInterval(tick, 60000 / bpm);
    return () => window.clearInterval(id);
  }, [running, bpm]);

  useEffect(() => () => void ctxRef.current?.close(), []);

  const ensureAudio = () => {
    if (!ctxRef.current) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) ctxRef.current = new Ctor();
    }
    void ctxRef.current?.resume();
  };

  const toggleSound = () => {
    if (!sound) ensureAudio();
    setSound((s) => !s);
  };

  const tempoName =
    learnerMode === 'comfort'
      ? 'Calm unhurried pace'
      : bpm < 60
        ? 'Learning pace'
        : bpm < 85
          ? 'Steady lift-and-tuck'
          : 'Calibrated drill pace';

  const noteCopy =
    learnerMode === 'comfort'
      ? 'Optional guide — skip anytime. Never rush; pause whenever your hands want a break and focus on flat-base stability.'
      : learnerMode === 'student'
        ? 'Lock accuracy before raising BPM. Never advance past 85 BPM until 10/10 sample pieces sit cleanly inside tolerance.'
        : 'Speed comes last. Match each stroke to the pulse gently, keep your knuckles curled, and treat this strictly as a calm guide.';

  return (
    <section className="pacer" aria-label="Rhythm pacer">
      <div className="pacer-head">
        <div>
          <p className="eyebrow">Rhythm pacer · accuracy first</p>
          <h3 className="pacer-title">
            {learnerMode === 'comfort' ? 'Optional gentle tempo' : 'Find a steady stroke'}
          </h3>
        </div>
        <p className="pacer-bpm mono" aria-live="polite">
          {bpm}
          <small> bpm</small>
        </p>
      </div>

      <div className={`pacer-stage${running ? ' is-running' : ''}`} aria-hidden="true">
        <div
          className="pacer-knife"
          key={beat}
          style={{ animationDuration: `${Math.min(60000 / bpm, 700)}ms` }}
        />
        <div className="pacer-slices">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={i < beat % 13 ? 'is-cut' : undefined} />
          ))}
        </div>
      </div>

      <label className="pacer-slider">
        <span className="sr-only">Tempo in beats per minute</span>
        <input
          type="range"
          min={learnerMode === 'comfort' ? 36 : 40}
          max={learnerMode === 'comfort' ? 68 : 110}
          step={2}
          value={Math.min(bpm, learnerMode === 'comfort' ? 68 : 110)}
          onChange={(e) => setBpm(Number(e.target.value))}
        />
        <span className="pacer-scale mono">
          <span>{learnerMode === 'comfort' ? '36' : '40'}</span>
          <span>{tempoName}</span>
          <span>{learnerMode === 'comfort' ? '68' : '110'}</span>
        </span>
      </label>

      <div className="control-group control-group-wrap">
        <button
          className="play-btn"
          aria-pressed={running}
          onClick={() => {
            if (sound) ensureAudio();
            setRunning((r) => !r);
          }}
        >
          {running ? <Pause size={16} /> : <Play size={16} />} {running ? 'Stop' : 'Start'}
        </button>
        <button className="toggle-btn" aria-pressed={sound} onClick={toggleSound}>
          {sound ? <Volume2 size={15} /> : <VolumeX size={15} />} Board tap
        </button>
        {onOpenBasics && (
          <button className="toggle-btn" onClick={onOpenBasics}>
            <ShieldCheck size={15} /> Safety Check
          </button>
        )}
      </div>
      <p className="pacer-note">{noteCopy}</p>
    </section>
  );
}

function knock(ctx: AudioContext | null) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.08);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.32, t + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.14);
}
