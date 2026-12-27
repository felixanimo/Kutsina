import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

/** Visual + optional audio cadence guide for steady, safe knife strokes. */
export function RhythmPacer() {
  const [bpm, setBpm] = useState(72);
  const [running, setRunning] = useState(false);
  const [sound, setSound] = useState(false);
  const [beat, setBeat] = useState(0);
  const ctxRef = useRef<AudioContext | null>(null);
  const soundRef = useRef(sound);
  soundRef.current = sound;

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
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) ctxRef.current = new Ctor();
    }
    void ctxRef.current?.resume();
  };

  const toggleSound = () => {
    if (!sound) ensureAudio();
    setSound((s) => !s);
  };

  const tempoName = bpm < 60 ? 'Learning pace' : bpm < 85 ? 'Steady home cook' : 'Line-cook rhythm';

  return (
    <section className="pacer" aria-label="Rhythm pacer">
      <div className="pacer-head">
        <div>
          <p className="eyebrow">Rhythm pacer</p>
          <h3 className="pacer-title">Find a steady stroke</h3>
        </div>
        <p className="pacer-bpm mono" aria-live="polite">
          {bpm}
          <small> bpm</small>
        </p>
      </div>

      <div className={`pacer-stage${running ? ' is-running' : ''}`} aria-hidden="true">
        <div className="pacer-knife" key={beat} style={{ animationDuration: `${Math.min(60000 / bpm, 700)}ms` }} />
        <div className="pacer-slices">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={i < beat % 13 ? 'is-cut' : undefined} />
          ))}
        </div>
      </div>

      <label className="pacer-slider">
        <span className="sr-only">Tempo in beats per minute</span>
        <input type="range" min={40} max={110} step={2} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} />
        <span className="pacer-scale mono">
          <span>40</span>
          <span>{tempoName}</span>
          <span>110</span>
        </span>
      </label>

      <div className="control-group">
        <button className="play-btn" aria-pressed={running} onClick={() => { if (sound) ensureAudio(); setRunning((r) => !r); }}>
          {running ? <Pause size={16} /> : <Play size={16} />} {running ? 'Stop' : 'Start'}
        </button>
        <button className="toggle-btn" aria-pressed={sound} onClick={toggleSound}>
          {sound ? <Volume2 size={15} /> : <VolumeX size={15} />} Board tap
        </button>
      </div>
      <p className="pacer-note">Speed comes last. Match each stroke to the pulse, keep the claw, and only raise the tempo once every slice is even.</p>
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
  gain.gain.exponentialRampToValueAtTime(0.35, t + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.14);
}
