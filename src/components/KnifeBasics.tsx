import { useEffect, useState } from 'react';
import {
  Check,
  Hand,
  HeartHandshake,
  Printer,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import type { LearnerMode } from '../types';

const WARMUP_KEY = 'kutsina.warmup.v1';

const SAFETY_STEPS = [
  {
    id: 'anchor',
    num: '01',
    title: 'Lock the board',
    rule: 'Slide a damp kitchen towel or silicone mat flat underneath your cutting board.',
    why: 'A sliding board is the #1 home kitchen injury — zero wobble means your blade goes only where you aim.',
  },
  {
    id: 'pinch',
    num: '02',
    title: 'Pinch grip at the bolster',
    rule: 'Pinch the rear blade steel right in front of the handle with thumb and index finger; wrap the last three fingers around the handle.',
    why: 'Doubles wrist stability and stops the blade from rolling sideways on dense carrots or onions.',
  },
  {
    id: 'claw',
    num: '03',
    title: 'Claw guide hand',
    rule: 'Curl fingertips backward and tuck your thumb behind your middle finger so flat blade steel glides lightly against the middle knuckle.',
    why: 'Your knuckle acts as a natural thickness fence — your fingertips stay safely behind the edge.',
  },
  {
    id: 'sharp',
    num: '04',
    title: 'Sharp blade & safe park',
    rule: 'A sharp edge bites cleanly without skidding; park knives flat across the top of the board, handle facing your dominant hand — NEVER inside a soapy sink.',
    why: 'Dull blades force heavy downward pressure and slip unexpectedly; hidden knives in sink water cause severe cuts.',
  },
  {
    id: 'ergo',
    num: '05',
    title: 'Joint-friendly options',
    rule: 'Stiff wrists or arthritis? Use a T-handle rocker knife, angled utility blade, or halve round roots first for a stable flat face.',
    why: 'Good knife craft adapts to your body — leverage beats brute force at every age.',
  },
] as const;

const CARE_SPECS = [
  {
    label: 'Western Chef’s Knife',
    angle: '20° per side',
    care: 'Steel honing rod before long sessions; stone sharpen when tomato skin slips.',
  },
  {
    label: 'Japanese Santoku / Nakiri',
    angle: '15° per side',
    care: 'Ceramic rod or 1000/3000 whetstone; avoid twisting sideways against bones.',
  },
  {
    label: 'Wash & Dry Protocol',
    angle: '0 min in sink',
    care: 'Hand-wash immediately with warm soapy sponge, wipe away from the spine, towel-dry right away.',
  },
] as const;

function loadWarmup(): Set<string> {
  try {
    const raw = localStorage.getItem(WARMUP_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

interface KnifeBasicsModalProps {
  learnerMode: LearnerMode;
  leftHanded: boolean;
  onToggleLeftHanded: () => void;
  onClose: () => void;
}

export function KnifeBasicsDrawer({
  learnerMode,
  leftHanded,
  onToggleLeftHanded,
  onClose,
}: KnifeBasicsModalProps) {
  const [done, setDone] = useState<Set<string>>(loadWarmup);

  useEffect(() => {
    try {
      localStorage.setItem(WARMUP_KEY, JSON.stringify([...done]));
    } catch {
      /* session-only */
    }
  }, [done]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggle = (id: string) => {
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pct = done.size / SAFETY_STEPS.length;

  return (
    <div
      className="basics-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Module 0: Knife Handling & Safe Start"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="basics-sheet stage-enter">
        <header className="basics-head">
          <div>
            <p className="eyebrow">
              <ShieldCheck size={13} aria-hidden="true" /> Module 0 · 60-Second Knife Safety &amp; Setup
            </p>
            <h2>Handle the blade before speed.</h2>
          </div>
          <div className="basics-head-actions">
            <button
              className={`basics-pill-btn${leftHanded ? ' is-active' : ''}`}
              onClick={onToggleLeftHanded}
              aria-pressed={leftHanded}
            >
              <Hand size={14} aria-hidden="true" /> {leftHanded ? 'Left-Handed On' : 'Right-Handed'}
            </button>
            <button className="basics-icon-btn" onClick={() => window.print()} aria-label="Print knife safety card">
              <Printer size={16} />
            </button>
            <button className="basics-icon-btn" onClick={onClose} aria-label="Close Module 0">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="basics-progress-bar">
          <div className="basics-progress-copy">
            <span className="mono">1-Minute Warmup · {done.size}/{SAFETY_STEPS.length} ready</span>
            {done.size === SAFETY_STEPS.length && (
              <span className="basics-ready-tag"><Sparkles size={12} /> Station locked &amp; safe!</span>
            )}
          </div>
          <div className="meter" aria-hidden="true">
            <span style={{ transform: `scaleX(${pct})` }} />
          </div>
        </div>

        <ol className="basics-list">
          {SAFETY_STEPS.map((st) => {
            const isChecked = done.has(st.id);
            return (
              <li key={st.id}>
                <button
                  className={`basics-step${isChecked ? ' is-done' : ''}`}
                  aria-pressed={isChecked}
                  onClick={() => toggle(st.id)}
                >
                  <span className="basics-check" aria-hidden="true">
                    {isChecked ? <Check size={14} strokeWidth={3} /> : <span className="mono">{st.num}</span>}
                  </span>
                  <div className="basics-step-body">
                    <strong>{st.title}</strong>
                    <p>{st.rule}</p>
                    <span className="basics-why">Why: {st.why}</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>

        <section className="basics-care">
          <p className="eyebrow">
            <Wrench size={13} aria-hidden="true" /> Blade Care, Honing &amp; Angle Specs
            {learnerMode === 'student' ? ' · Exam Protocol' : ''}
          </p>
          <div className="basics-care-grid">
            {CARE_SPECS.map((c) => (
              <article key={c.label} className="basics-care-card">
                <div className="basics-care-top">
                  <strong>{c.label}</strong>
                  <span className="mono">{c.angle}</span>
                </div>
                <p>{c.care}</p>
              </article>
            ))}
          </div>
        </section>

        <footer className="basics-foot">
          <p>
            <HeartHandshake size={14} aria-hidden="true" />
            {learnerMode === 'comfort'
              ? ' Work calmly — stop anytime your hand feels tired, and swap to flat-face cuts or rockers whenever helpful.'
              : ' Complete your 5-point setup once before lighting a burner or starting a Rhythm Pacer drill.'}
          </p>
          <button className="primary-btn" onClick={onClose}>
            {done.size === SAFETY_STEPS.length ? 'Back to cooking' : 'Skip for now & cook'}
          </button>
        </footer>
      </div>
    </div>
  );
}
