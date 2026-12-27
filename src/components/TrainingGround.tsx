import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Crosshair,
  Gauge,
  Hand,
  HeartHandshake,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Timer,
  TriangleAlert,
} from 'lucide-react';
import type { LearnerMode } from '../types';
import { RhythmPacer } from './RhythmPacer';

const TRAIN_STORAGE_KEY = 'kutsina.training.v1';

interface TrainingState {
  safetyChecks: string[];
  completedDrills: string[];
  rubric: Record<string, number>;
}

interface Drill {
  id: string;
  tier: 1 | 2 | 3 | 4;
  title: string;
  produce: string;
  target: string;
  minutes: number;
  timerSeconds: number;
  bpmRange: string;
  passStandard: string;
  steps: string[];
  relatedCutId: string;
}

interface TrainingGroundProps {
  learnerMode: LearnerMode;
  onAddTimer: (label: string, seconds: number, dishId?: string, dishName?: string) => void;
  onOpenBasics: () => void;
  onOpenCut: (cutId: string) => void;
}

const SAFETY_GATE = [
  { id: 'damp-towel', label: 'Board locked flat on damp towel or non-slip mat' },
  { id: 'pinch-relax', label: 'Pinch grip relaxed at the bolster (zero death grip)' },
  { id: 'claw-clear', label: 'Fingertips curled behind knuckles · clear blade path' },
] as const;

const TIER_META = [
  {
    tier: 1 as const,
    name: 'Level 1 · Foundation',
    focus: 'Safety, board lock, claw fence & basic push/rock cuts',
    bpm: 'Untimed → 40–55 BPM',
    tolerance: '±2.0 mm',
    session: '15–20 min · 3–4×/wk',
  },
  {
    tier: 2 as const,
    name: 'Level 2 · Home Fluency',
    focus: 'Squaring roots, plank stacking, batonnet/dice & scrap routing',
    bpm: '55–75 BPM',
    tolerance: '±1.0–1.5 mm',
    session: '20–30 min',
  },
  {
    tier: 3 as const,
    name: 'Level 3 · Precision Craft',
    focus: 'Julienne, brunoise (~3 mm), rangiri rolls & clean bevel angle',
    bpm: '75–95 BPM',
    tolerance: '±0.75 mm',
    session: '25–35 min',
  },
  {
    tier: 4 as const,
    name: 'Level 4 · Line-Cook Mastery',
    focus: 'Fine brunoise (~1.5 mm), multi-cut sprints & zero-waste flow',
    bpm: 'Untimed 3D / ≤110 BPM flat',
    tolerance: '±0.5 mm',
    session: '30–45 min',
  },
] as const;

const DRILLS: Drill[] = [
  {
    id: 'l1-celery-paysanne',
    tier: 1,
    title: 'Celery Rough Paysanne',
    produce: '2–3 Celery ribs',
    target: '10–15 mm chunks',
    minutes: 5,
    timerSeconds: 300,
    bpmRange: 'Untimed → 45 BPM',
    passStandard: 'Zero fingertip exposure; 80%+ pieces within ±2.0 mm',
    steps: [
      'Trim root tips and split wide ribs lengthwise to sit flat.',
      'Anchor board on damp towel; curl guide hand into claw.',
      'Slice steady 10–15 mm chunks walking knuckles backward.',
      'Sort odd ends into a stock/soup bowl — zero waste.',
    ],
    relatedCutId: 'paysanne-rounds',
  },
  {
    id: 'l1-cucumber-coins',
    tier: 1,
    title: 'Flat-Base Cucumber Coins & Bias',
    produce: '1 Cucumber',
    target: '5–8 mm coins / 45° bias',
    minutes: 5,
    timerSeconds: 300,
    bpmRange: '40–55 BPM',
    passStandard: 'Flat stable cut face; consistent oval thickness',
    steps: [
      'Halve cucumber lengthwise so rounded skin never rocks.',
      'Place cut-face down on the board and check grip relaxation.',
      'Angle blade 45° and glide cleanly through 20 coins.',
      'Compare 5 coins side-by-side against the mm tolerance ruler.',
    ],
    relatedCutId: 'bias',
  },
  {
    id: 'l1-onion-pivot',
    tier: 1,
    title: 'Root-Intact Onion Wedge Control',
    produce: '1 Medium Onion',
    target: '20–30 mm root-intact wedges',
    minutes: 4,
    timerSeconds: 240,
    bpmRange: 'Untimed',
    passStandard: 'Petals stay bound to root plate with zero slipping',
    steps: [
      'Trim stem tip only — leave the fuzzy root disc completely intact.',
      'Bridge guide hand safely over the dome and bisect through root.',
      'Lay halves flat and split into even radial wedges.',
      'Sweep cleanly using blade flat or bench scraper.',
    ],
    relatedCutId: 'wedges',
  },
  {
    id: 'l2-potato-batonnet',
    tier: 2,
    title: 'Squared Potato → Batonnet & Dice',
    produce: '1 Large Potato',
    target: '6 mm batonnet / 12 mm dice',
    minutes: 8,
    timerSeconds: 480,
    bpmRange: '55–70 BPM',
    passStandard: '4-sided squared block; ≥85% cubes within ±1.2 mm',
    steps: [
      'Shave 4 thin sides to build a rock-steady rectangular block.',
      'Route shaved peelings straight into your stock/trim zone.',
      'Slice parallel 6 mm planks, stack max 2 high, cut 6 mm batons.',
      'Bundle tips flush, rotate 90°, and cross-cut clean 12 mm dice.',
    ],
    relatedCutId: 'batonnet',
  },
  {
    id: 'l2-mirepoix-sprint',
    tier: 2,
    title: 'Timed Mirepoix Batching',
    produce: 'Onion + Carrot + Celery',
    target: '12 mm uniform medium dice',
    minutes: 10,
    timerSeconds: 600,
    bpmRange: '60–75 BPM',
    passStandard: 'Clean 3-zone board (trim bin / work zone / ready pan)',
    steps: [
      'Stage 3 bowls before touching the knife: trim, ready, compost.',
      'Square carrot and slice flat celery strips first.',
      'Dice onion pole-to-pole; wipe blade clean between veggies.',
      'Log your finish time & check 10 sample cubes for parity.',
    ],
    relatedCutId: 'medium-dice',
  },
  {
    id: 'l3-carrot-julienne-brunoise',
    tier: 3,
    title: 'Julienne → 3 mm Brunoise Audit',
    produce: '1 Thick Carrot',
    target: '3 × 3 mm cube',
    minutes: 10,
    timerSeconds: 600,
    bpmRange: '75–90 BPM',
    passStandard: '≥90% cube parity within ±0.75 mm; zero sawing marks',
    steps: [
      'Cut 50 mm cylinder, square all 4 sides cleanly.',
      'Shave ultra-even 3 mm sheets (check parallel thickness).',
      'Stack max 2 sheets and push-cut clean 3 mm matchsticks.',
      'Gather matchsticks flush and cross-cut 10 test brunoise cubes.',
    ],
    relatedCutId: 'brunoise',
  },
  {
    id: 'l3-rangiri-roll',
    tier: 3,
    title: '90° Roll-Cut (Rangiri) Rhythm',
    produce: '1 Carrot or Cucumber',
    target: '22–26 mm equal facets',
    minutes: 6,
    timerSeconds: 360,
    bpmRange: '75–95 BPM',
    passStandard: 'Even mass per wedge with sharp un-bruised bevels',
    steps: [
      'Make opening 45° diagonal cut near the trimmed tip.',
      'Roll produce strictly 90° toward or away from your hand.',
      'Repeat 45° cut at the exact same forward spacing.',
      'Verify every piece has two broad angled sides for stew absorption.',
    ],
    relatedCutId: 'rangiri',
  },
  {
    id: 'l4-fine-brunoise-heat',
    tier: 4,
    title: 'Fine Brunoise Exam Heat',
    produce: 'Potato or Shallot',
    target: '1.5–2 mm jewel cubes',
    minutes: 12,
    timerSeconds: 720,
    bpmRange: 'Untimed → 100 BPM max',
    passStandard: '95%+ uniformity within ±0.5 mm; cold-water clean edges',
    steps: [
      'Hone knife 4–5 light passes per side before starting.',
      'Shave translucent 1.5 mm sheets; never stack more than 2.',
      'Slice hairline matchsticks with zero sideways drift.',
      'Submerge finished cubes in cold water to verify sharp edges.',
    ],
    relatedCutId: 'fine-brunoise',
  },
  {
    id: 'l4-herb-chiffonade-sprint',
    tier: 4,
    title: 'Zero-Bruise Herb & Prep Sprint',
    produce: 'Basil + Scallion + Carrot',
    target: '1.5 mm ribbons + fine matchsticks',
    minutes: 8,
    timerSeconds: 480,
    bpmRange: '95–110 BPM (flat only)',
    passStandard: 'Zero green stain on board; spotless towel reset',
    steps: [
      'Start with dry leaves — moisture drags steel and blackens edges.',
      'Roll basil loosely like a cigar; make one smooth glide per cut.',
      'Follow immediately with clean bias scallions without bruising.',
      'Clear scraps, park knife flat, inspect board cleanliness.',
    ],
    relatedCutId: 'chiffonade',
  },
];

const HANDLING_MECHANICS = [
  {
    num: '01',
    title: 'Stance & Board Height',
    cue: 'Stand square, feet shoulder-width, elbows hanging naturally ~90° with relaxed shoulders. Raise a low counter with a thicker board rather than hunching.',
    error: 'Leaning over the blade, locking knees, or reaching on tiptoes — fatigues your back and tilts strokes crooked.',
  },
  {
    num: '02',
    title: 'Relaxed Pinch Grip (No Death Grip)',
    cue: 'Pinch the blade just ahead of the bolster between thumb pad and index knuckle; curl the last 3 fingers lightly with a neutral straight wrist.',
    error: 'White-knuckling the handle or pointing the index finger down the spine — triggers blisters and shaky blade wobble.',
  },
  {
    num: '03',
    title: 'Claw-Walking Micro-Steps',
    cue: 'Curl fingertips straight under like a vertical fence; touch blade flat gently to your middle knuckle and inch the hand back evenly between cuts.',
    error: 'Pushing fingertips forward to grip food or lifting your guide hand off completely mid-slice.',
  },
  {
    num: '04',
    title: 'Choose the Right Stroke Arc',
    cue: 'Push-cut forward/down for flat geometry; rock-chop with tip anchored for herbs/mincing; draw-slice gently backward for ripe tomato or soft skins.',
    error: 'Using one slamming chop for every food or sawing back and forth across firm roots.',
  },
  {
    num: '05',
    title: 'Blade-Flat Transfer & Safe Park',
    cue: 'Scoop cut food onto the flat blade face or a bench scraper. Park knives flat along the top edge, tip away from traffic — NEVER in soapy sink water.',
    error: 'Scraping the sharp edge sideways across wood (rolls the steel dull fast).',
  },
] as const;

const RUBRIC_DIMS = [
  { id: 'uniformity', label: 'Uniformity Tolerance (10-piece sample)', hint: '1: >±2 mm outliers · 4: 10/10 tight within ±0.5–1 mm' },
  { id: 'sharpness', label: 'Edge Sharpness Check', hint: '1: saws/crushes · 4: effortless glide, zero herb bruising' },
  { id: 'cleanliness', label: 'Board Cleanliness & Scrap Routing', hint: '1: cluttered board · 4: clean 3-zone trim/stock discipline' },
  { id: 'grip', label: 'Grip, Stance & Safe Cadence', hint: '1: fingertips forward · 4: relaxed claw + neutral wrist' },
] as const;

const TOLERANCE_PRESETS = [
  { id: 'large-dice', label: 'Large Dice', target: 20, band: 2.0 },
  { id: 'medium-dice', label: 'Medium Dice', target: 12, band: 1.5 },
  { id: 'batonnet', label: 'Batonnet', target: 6, band: 1.0 },
  { id: 'brunoise', label: 'Brunoise', target: 3, band: 0.75 },
  { id: 'fine-brunoise', label: 'Fine Brunoise', target: 1.5, band: 0.5 },
] as const;

function loadState(): TrainingState {
  try {
    const raw = localStorage.getItem(TRAIN_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as TrainingState;
  } catch {
    /* ignore */
  }
  return { safetyChecks: [], completedDrills: [], rubric: {} };
}

export function TrainingGround({
  learnerMode,
  onAddTimer,
  onOpenBasics,
  onOpenCut,
}: TrainingGroundProps) {
  const [state, setState] = useState<TrainingState>(loadState);
  const [selectedTier, setSelectedTier] = useState<1 | 2 | 3 | 4>(() =>
    learnerMode === 'student' ? 3 : 1
  );
  const [activeDrillId, setActiveDrillId] = useState<string>(DRILLS[0].id);
  const [openMech, setOpenMech] = useState<number>(0);

  // mm Tolerance self-check ruler
  const [presetId, setPresetId] = useState<string>('medium-dice');
  const preset = TOLERANCE_PRESETS.find((p) => p.id === presetId) ?? TOLERANCE_PRESETS[1];
  const [measuredMm, setMeasuredMm] = useState<number>(preset.target);

  useEffect(() => {
    setMeasuredMm(preset.target);
  }, [preset.id, preset.target]);

  useEffect(() => {
    try {
      localStorage.setItem(TRAIN_STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* session-only */
    }
  }, [state]);

  const safetyUnlocked = SAFETY_GATE.every((g) => state.safetyChecks.includes(g.id));
  const tierDrills = useMemo(() => DRILLS.filter((d) => d.tier === selectedTier), [selectedTier]);
  const activeDrill = DRILLS.find((d) => d.id === activeDrillId) ?? tierDrills[0] ?? DRILLS[0];
  const activeTierMeta = TIER_META.find((t) => t.tier === selectedTier) ?? TIER_META[0];

  const completionPct = Math.round((state.completedDrills.length / DRILLS.length) * 100);
  const ringR = 42;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - completionPct / 100);

  const toggleSafety = (id: string) => {
    setState((prev) => {
      const has = prev.safetyChecks.includes(id);
      return {
        ...prev,
        safetyChecks: has ? prev.safetyChecks.filter((x) => x !== id) : [...prev.safetyChecks, id],
      };
    });
  };

  const toggleDrillDone = (id: string) => {
    setState((prev) => {
      const has = prev.completedDrills.includes(id);
      return {
        ...prev,
        completedDrills: has
          ? prev.completedDrills.filter((x) => x !== id)
          : [...prev.completedDrills, id],
      };
    });
  };

  const setRubricScore = (dimId: string, score: number) => {
    setState((prev) => ({
      ...prev,
      rubric: { ...prev.rubric, [dimId]: score },
    }));
  };

  const rubricValues = Object.values(state.rubric);
  const rubricAvg = rubricValues.length
    ? (rubricValues.reduce((a, b) => a + b, 0) / rubricValues.length).toFixed(1)
    : '—';

  const diff = Math.abs(measuredMm - preset.target);
  const verdict =
    diff <= preset.band
      ? { label: 'PASS · In Tolerance', tone: 'pass' }
      : diff <= preset.band * 1.8
        ? { label: 'NEAR · Tighten Claw Step', tone: 'near' }
        : { label: 'RETRY · Square Base First', tone: 'retry' };

  const tierStatus = (tier: 1 | 2 | 3 | 4) => {
    const list = DRILLS.filter((d) => d.tier === tier);
    const done = list.filter((d) => state.completedDrills.includes(d.id)).length;
    return `${done}/${list.length}`;
  };

  const handleSelectTier = (tier: 1 | 2 | 3 | 4) => {
    setSelectedTier(tier);
    const first = DRILLS.find((d) => d.tier === tier);
    if (first) setActiveDrillId(first.id);
  };

  return (
    <div className="view train-view stage-enter">
      {/* HERO + MASTERY RING */}
      <header className="train-hero">
        <div className="train-hero-copy">
          <p className="eyebrow">
            <Crosshair size={13} aria-hidden="true" /> Knife Training Ground · Accuracy Before Speed
          </p>
          <h1>
            Train the hand. <em>Master</em> every cut.
          </h1>
          <p className="train-hero-sub">
            Climb four culinary tiers using affordable practice produce (celery, cucumber, onion, potato, carrot) — synced to Bubblehead station timers and self-scoring rubrics.
          </p>
          <div className="train-hero-actions">
            <button className="home-cta-gold" onClick={onOpenBasics}>
              <ShieldCheck size={16} aria-hidden="true" /> Module 0: Safety &amp; Grip
            </button>
            <button className="home-cta-ghost-dark" onClick={() => window.print()}>
              <Printer size={15} aria-hidden="true" /> Print Scorecard
            </button>
          </div>
        </div>

        <div className="mastery-ring-card" aria-label={`Training mastery progress ${completionPct}%`}>
          <svg viewBox="0 0 100 100" className="mastery-ring-svg">
            <circle cx="50" cy="50" r={ringR} className="mastery-ring-track" />
            <circle
              cx="50"
              cy="50"
              r={ringR}
              className="mastery-ring-fill"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <div className="mastery-ring-text">
            <strong className="mono">{completionPct}%</strong>
            <span>{state.completedDrills.length}/{DRILLS.length} drills</span>
          </div>
        </div>
      </header>

      {/* SPECIAL TRACK BANNER (COMFORT 55+ / NERVOUS BEGINNER) */}
      {(learnerMode === 'comfort' || learnerMode === 'home') && (
        <section className="train-track-banner">
          <HeartHandshake size={20} aria-hidden="true" />
          <div>
            <strong>
              {learnerMode === 'comfort'
                ? 'Comfort (55+) Low-Fatigue Track Active'
                : 'Nervous Beginner Zero-Rush Warmup'}
            </strong>
            <p>
              {learnerMode === 'comfort'
                ? '5-minute calm sets · 60–90 s hand rests · flat-base squaring · utility/rocker options · zero BPM pressure.'
                : 'Start with a folded towel or cucumber hover drill (no speed timer). Sort uneven ends straight into stock — every piece cooks down delicious.'}
            </p>
          </div>
        </section>
      )}

      {/* 3-CHECK SAFETY GATE */}
      <section className={`safety-gate-card${safetyUnlocked ? ' is-unlocked' : ''}`}>
        <div className="safety-gate-head">
          <div>
            <p className="eyebrow">
              <ShieldCheck size={13} aria-hidden="true" /> Pre-Drill Safety Gate
            </p>
            <h2>
              {safetyUnlocked
                ? 'Station verified — timed drills unlocked!'
                : 'Confirm 3 quick checks before starting speed drills'}
            </h2>
          </div>
          <span className="mono safety-gate-count">
            {state.safetyChecks.length}/{SAFETY_GATE.length}
          </span>
        </div>
        <div className="safety-gate-grid">
          {SAFETY_GATE.map((g) => {
            const checked = state.safetyChecks.includes(g.id);
            return (
              <button
                key={g.id}
                className={`safety-gate-btn${checked ? ' is-checked' : ''}`}
                aria-pressed={checked}
                onClick={() => toggleSafety(g.id)}
              >
                <span className="safety-gate-pip" aria-hidden="true">
                  {checked ? <Check size={14} strokeWidth={3} /> : null}
                </span>
                <span>{g.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4-TIER DIFFICULTY LADDER */}
      <section className="train-section">
        <div className="train-tier-tabs" role="tablist" aria-label="Mastery tiers">
          {TIER_META.map((t) => (
            <button
              key={t.tier}
              role="tab"
              aria-selected={selectedTier === t.tier}
              className={`train-tier-tab${selectedTier === t.tier ? ' is-active' : ''}`}
              onClick={() => handleSelectTier(t.tier)}
            >
              <span className="mono train-tier-status">{tierStatus(t.tier)}</span>
              <strong>{t.name}</strong>
              <span className="train-tier-tol mono">{t.tolerance} · {t.bpm}</span>
            </button>
          ))}
        </div>

        <div className="train-tier-summary">
          <p><strong>Focus:</strong> {activeTierMeta.focus}</p>
          <span className="mono muted"><Clock size={13} aria-hidden="true" /> {activeTierMeta.session}</span>
        </div>

        {/* DRILL LIST + ACTIVE PLAYER */}
        <div className="train-drill-grid">
          <div className="train-drill-list">
            {tierDrills.map((d) => {
              const isDone = state.completedDrills.includes(d.id);
              const isSelected = activeDrill.id === d.id;
              return (
                <button
                  key={d.id}
                  className={`train-drill-card${isSelected ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                  onClick={() => setActiveDrillId(d.id)}
                >
                  <div className="train-drill-top">
                    <span className="mono">{d.produce}</span>
                    {isDone && (
                      <span className="train-done-chip mono">
                        <Check size={12} strokeWidth={3} /> Done
                      </span>
                    )}
                  </div>
                  <h3>{d.title}</h3>
                  <p className="train-drill-meta mono">
                    {d.target} · {d.minutes}m · {d.bpmRange}
                  </p>
                </button>
              );
            })}
          </div>

          <article className="train-player-card" key={activeDrill.id}>
            <div className="train-player-head">
              <div>
                <p className="eyebrow">Tier {activeDrill.tier} Active Drill · {activeDrill.produce}</p>
                <h2>{activeDrill.title}</h2>
              </div>
              <button
                className="stage-timer-chip is-demo"
                onClick={() =>
                  onAddTimer(`${activeDrill.title}`, activeDrill.timerSeconds, undefined, 'Training Ground')
                }
              >
                <Timer size={13} aria-hidden="true" />
                <span>Start {activeDrill.minutes}m Timer</span>
              </button>
            </div>

            <div className="train-pass-box">
              <strong>Pass Standard:</strong> {activeDrill.passStandard}
            </div>

            <ol className="train-steps">
              {activeDrill.steps.map((stepText, idx) => (
                <li key={stepText}>
                  <span className="mono train-step-num">{String(idx + 1).padStart(2, '0')}</span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>

            <div className="train-player-actions">
              <button
                className={`primary-btn${state.completedDrills.includes(activeDrill.id) ? ' is-done' : ''}`}
                onClick={() => toggleDrillDone(activeDrill.id)}
              >
                <Check size={16} />{' '}
                {state.completedDrills.includes(activeDrill.id)
                  ? 'Drill Logged — Great Reps!'
                  : 'Log Drill Complete'}
              </button>
              <button className="ghost-btn" onClick={() => onOpenCut(activeDrill.relatedCutId)}>
                Inspect Cut Guide <ArrowRight size={15} />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* INTERACTIVE MM TOLERANCE SELF-CHECK + RHYTHM PACER */}
      <section className="train-tools-grid">
        <div className="train-card">
          <p className="eyebrow">
            <Gauge size={13} aria-hidden="true" /> Interactive mm Tolerance Self-Check (Schematic)
          </p>
          <h2>Audit one sample piece</h2>
          <div className="tol-presets">
            {TOLERANCE_PRESETS.map((p) => (
              <button
                key={p.id}
                className={`scaler-btn tol-chip mono${presetId === p.id ? ' is-active' : ''}`}
                onClick={() => setPresetId(p.id)}
              >
                {p.label} ({p.target}mm)
              </button>
            ))}
          </div>

          <svg viewBox="0 0 240 60" className="tol-svg" aria-label={`Schematic tolerance ruler for ${preset.label}`}>
            <rect x="0" y="16" width="240" height="28" rx="6" fill="#f1e7d8" stroke="#c9b08c" />
            {Array.from({ length: 25 }, (_, i) => (
              <line
                key={i}
                x1={i * 10}
                y1="16"
                x2={i * 10}
                y2={i % 5 === 0 ? 32 : 24}
                stroke="#5c4a3a"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {/* Pass tolerance band */}
            <rect
              x={Math.max(0, (preset.target - preset.band) * 10)}
              y="18"
              width={Math.min(240, preset.band * 2 * 10)}
              height="24"
              fill="rgba(53, 94, 71, 0.25)"
              stroke="#355e47"
              strokeWidth="1.2"
              rx="3"
            />
            {/* Measured user bar */}
            <line
              x1={Math.min(238, measuredMm * 10)}
              y1="8"
              x2={Math.min(238, measuredMm * 10)}
              y2="52"
              stroke="#c84b31"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          <label className="tol-slider">
            <span className="mono">
              Measured piece: <strong>{measuredMm.toFixed(1)} mm</strong> (target {preset.target} ±{preset.band} mm)
            </span>
            <input
              type="range"
              min={Math.max(0.5, preset.target - 4)}
              max={preset.target + 4}
              step={0.5}
              value={measuredMm}
              onChange={(e) => setMeasuredMm(Number(e.target.value))}
            />
          </label>
          <p className={`tol-verdict tol-${verdict.tone} mono`}>
            <Sparkles size={13} aria-hidden="true" /> {verdict.label}
          </p>
        </div>

        <RhythmPacer />
      </section>

      {/* 5 HANDLING & BODY-MECHANICS DRILLS + SELF-SCORING RUBRIC */}
      <section className="train-tools-grid">
        <div className="train-card">
          <p className="eyebrow">
            <Hand size={13} aria-hidden="true" /> 5 Essential Handling &amp; Body-Mechanics Drills
          </p>
          <h2>How to hold, walk &amp; glide</h2>
          <div className="mech-list">
            {HANDLING_MECHANICS.map((m, idx) => (
              <div key={m.num} className={`mech-item${openMech === idx ? ' is-open' : ''}`}>
                <button className="mech-head" onClick={() => setOpenMech(idx)} aria-expanded={openMech === idx}>
                  <span className="mono mech-num">{m.num}</span>
                  <strong>{m.title}</strong>
                </button>
                {openMech === idx && (
                  <div className="mech-body">
                    <p><strong>Cue:</strong> {m.cue}</p>
                    <p className="mech-err"><TriangleAlert size={13} aria-hidden="true" /> Avoid: {m.error}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="train-card">
          <div className="rubric-head">
            <div>
              <p className="eyebrow">Self-Scoring Mastery Rubric</p>
              <h2>Rate your latest session</h2>
            </div>
            <div className="rubric-score-box">
              <span className="mono muted">Avg</span>
              <strong className="mono">{rubricAvg}/4</strong>
            </div>
          </div>

          <ul className="rubric-list">
            {RUBRIC_DIMS.map((d) => {
              const score = state.rubric[d.id] ?? 0;
              return (
                <li key={d.id} className="rubric-row">
                  <div>
                    <strong>{d.label}</strong>
                    <span className="rubric-hint">{d.hint}</span>
                  </div>
                  <div className="rubric-btns" role="group" aria-label={d.label}>
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        className={`rubric-btn mono${score === n ? ' is-active' : ''}`}
                        aria-pressed={score === n}
                        onClick={() => setRubricScore(d.id, n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="rubric-foot">
            <p className="mono muted">
              Score ≥3.0 across all 4 dimensions to advance tiers cleanly.
            </p>
            <button
              className="link-btn"
              onClick={() => setState({ safetyChecks: [], completedDrills: [], rubric: {} })}
            >
              <RotateCcw size={13} /> Reset progress
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
