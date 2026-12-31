import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sun,
  Timer,
  X,
} from 'lucide-react';

export interface PrepFocusOverlayProps {
  title: string;
  eyebrow?: string;
  step: number;
  totalSteps: number;
  stepLabel: string;
  stepInstruction: string;
  clawCue: string;
  voiceEnabled: boolean;
  voiceStatus: string;
  voiceSupported: boolean;
  wakeLocked: boolean;
  metronomeBpm: number;
  metronomeOn: boolean;
  onPrev: () => void;
  onNext: () => void;
  onReplay: () => void;
  onToggleVoice: () => void;
  onToggleWakeLock: () => void;
  onToggleMetronome: () => void;
  onChangeBpm: (bpm: number) => void;
  onClose: () => void;
  children: React.ReactNode;
}

const MIN_BPM = 40;
const MAX_BPM = 160;

export const PrepFocusOverlay: React.FC<PrepFocusOverlayProps> = ({
  title,
  eyebrow,
  step,
  totalSteps,
  stepLabel,
  stepInstruction,
  clawCue,
  voiceEnabled,
  voiceStatus,
  voiceSupported,
  wakeLocked,
  metronomeBpm,
  metronomeOn,
  onPrev,
  onNext,
  onReplay,
  onToggleVoice,
  onToggleWakeLock,
  onToggleMetronome,
  onChangeBpm,
  onClose,
  children,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [bpmOpen, setBpmOpen] = useState(false);

  const safeTotal = Math.max(1, totalSteps);
  const clampedStep = Math.min(Math.max(1, step), safeTotal);
  const progressPct = (clampedStep / safeTotal) * 100;
  const canPrev = clampedStep > 1;
  const canNext = clampedStep < safeTotal;

  // Lock background scroll & restore focus on close
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  // Keyboard shortcuts: Esc closes, Left/Right steps, R replays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (isInput) return;

      if (e.key === 'ArrowLeft' && canPrev) {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight' && canNext) {
        e.preventDefault();
        onNext();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        onReplay();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canPrev, canNext, onClose, onNext, onPrev, onReplay]);

  const adjustBpm = (delta: number) => {
    const next = Math.min(MAX_BPM, Math.max(MIN_BPM, metronomeBpm + delta));
    onChangeBpm(next);
  };

  return (
    <div
      className="kpf-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kpf-title"
    >
      {/* Top serene header */}
      <header className="kpf-header">
        <div className="kpf-heading">
          {eyebrow ? <span className="kpf-eyebrow">{eyebrow}</span> : null}
          <div className="kpf-title-row">
            <h2 id="kpf-title" className="kpf-title">
              {title}
            </h2>
            <span className="kpf-step-pill" aria-label={`Step ${clampedStep} of ${safeTotal}`}>
              {clampedStep} / {safeTotal}
            </span>
          </div>
        </div>

        <div className="kpf-controls" role="toolbar" aria-label="Prep focus controls">
          <button
            type="button"
            className={`kpf-pill ${voiceEnabled ? 'is-active' : ''}`}
            onClick={onToggleVoice}
            disabled={!voiceSupported}
            aria-pressed={voiceEnabled}
            title={
              voiceSupported
                ? voiceStatus || 'Toggle hands-free voice commands'
                : 'Voice commands are unavailable in this browser'
            }
          >
            {voiceEnabled ? <Mic size={15} aria-hidden="true" /> : <MicOff size={15} aria-hidden="true" />}
            <span>{voiceEnabled ? 'Voice On' : 'Voice'}</span>
          </button>

          <button
            type="button"
            className={`kpf-pill ${wakeLocked ? 'is-active' : ''}`}
            onClick={onToggleWakeLock}
            aria-pressed={wakeLocked}
            title="Keep screen awake while prepping"
          >
            <Sun size={15} aria-hidden="true" />
            <span>{wakeLocked ? 'Awake' : 'Keep Awake'}</span>
          </button>

          <div className="kpf-bpm-wrap">
            <button
              type="button"
              className={`kpf-pill ${metronomeOn ? 'is-active' : ''}`}
              onClick={() => {
                onToggleMetronome();
                if (!metronomeOn) setBpmOpen(true);
              }}
              aria-pressed={metronomeOn}
              title="Toggle knife rhythm metronome"
            >
              <Timer size={15} aria-hidden="true" />
              <span className="kpf-mono">{metronomeBpm} BPM</span>
            </button>
            <button
              type="button"
              className={`kpf-bpm-tune ${bpmOpen ? 'is-open' : ''}`}
              onClick={() => setBpmOpen((prev) => !prev)}
              aria-expanded={bpmOpen}
              aria-label="Adjust metronome tempo"
              title="Adjust tempo"
            >
              ±
            </button>

            {bpmOpen ? (
              <div className="kpf-bpm-popover" role="group" aria-label="Metronome tempo">
                <button
                  type="button"
                  className="kpf-bpm-step"
                  onClick={() => adjustBpm(-5)}
                  disabled={metronomeBpm <= MIN_BPM}
                  aria-label="Decrease tempo by 5 BPM"
                >
                  <Minus size={14} aria-hidden="true" />
                </button>
                <div className="kpf-bpm-readout">
                  <input
                    type="range"
                    min={MIN_BPM}
                    max={MAX_BPM}
                    step={2}
                    value={metronomeBpm}
                    onChange={(e) => onChangeBpm(Number(e.target.value))}
                    aria-label="Metronome beats per minute"
                    className="kpf-bpm-slider"
                  />
                  <span className="kpf-mono">{metronomeBpm} BPM</span>
                </div>
                <button
                  type="button"
                  className="kpf-bpm-step"
                  onClick={() => adjustBpm(5)}
                  disabled={metronomeBpm >= MAX_BPM}
                  aria-label="Increase tempo by 5 BPM"
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="kpf-pill kpf-replay-desktop"
            onClick={onReplay}
            title="Replay step motion (R)"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Replay</span>
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            className="kpf-close"
            onClick={onClose}
            aria-label="Exit prep focus mode"
          >
            <X size={18} aria-hidden="true" />
            <span>Exit</span>
          </button>
        </div>

        <div className="kpf-progress-track" aria-hidden="true">
          <div
            className="kpf-progress-fill"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>
      </header>

      {/* Main stage: Left elbow rail | Board | Right elbow rail */}
      <div className="kpf-stage">
        <button
          type="button"
          className="kpf-rail kpf-rail-prev"
          onClick={onPrev}
          disabled={!canPrev}
          aria-label="Previous step"
        >
          <ChevronLeft size={28} aria-hidden="true" />
          <span className="kpf-rail-label">Prev</span>
        </button>

        <div className="kpf-board-frame">{children}</div>

        <button
          type="button"
          className="kpf-rail kpf-rail-next"
          onClick={onNext}
          disabled={!canNext}
          aria-label="Next step"
        >
          <ChevronRight size={28} aria-hidden="true" />
          <span className="kpf-rail-label">Next</span>
        </button>
      </div>

      {/* Bottom instruction & safety rail */}
      <footer className="kpf-footer">
        <div className="kpf-instruction-card">
          <div className="kpf-instruction-main">
            <div className="kpf-step-meta">
              <span className="kpf-step-tag">
                Step {clampedStep} of {safeTotal}
              </span>
              {voiceEnabled && voiceStatus ? (
                <span className="kpf-voice-note" aria-live="polite">
                  {voiceStatus}
                </span>
              ) : null}
            </div>
            <h3 className="kpf-step-label">{stepLabel}</h3>
            <p className="kpf-step-text">{stepInstruction}</p>
          </div>

          <div className="kpf-claw-cue" role="note" aria-label="Safety claw cue">
            <div className="kpf-claw-head">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Claw &amp; Stance Cue</span>
            </div>
            <p className="kpf-claw-text">{clawCue}</p>
          </div>
        </div>

        {/* Mobile / tablet elbow-friendly bottom touch bar */}
        <div className="kpf-mobile-rails" role="group" aria-label="Step navigation">
          <button
            type="button"
            className="kpf-mobile-btn"
            onClick={onPrev}
            disabled={!canPrev}
          >
            <ChevronLeft size={20} aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            className="kpf-mobile-btn kpf-mobile-replay"
            onClick={onReplay}
            aria-label="Replay step motion"
          >
            <RotateCcw size={18} aria-hidden="true" />
            <span>Replay</span>
          </button>
          <button
            type="button"
            className="kpf-mobile-btn kpf-mobile-next"
            onClick={onNext}
            disabled={!canNext}
          >
            <span>Next</span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default PrepFocusOverlay;
