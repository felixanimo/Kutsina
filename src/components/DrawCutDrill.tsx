import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Compass, RotateCcw } from 'lucide-react';
import type { IngredientShapeKey } from '../types';

export interface DrawCutDrillProps {
  leftHanded?: boolean;
  onScoreSaved?: (mastery: Record<string, number>) => void;
  onOpenCut?: (cutId: string) => void;
}

interface DrillPrompt {
  id: string;
  dish: string;
  cuisine: string;
  produceName: string;
  shapeKey: IngredientShapeKey;
  cutName: string;
  cutId: string;
  /** Target line orientation in SVG screen coordinates [0, 180): 0 = horizontal, 90 = vertical, 48-62 = diagonal */
  targetAngleDeg: number;
  /** Whether mirroring for left-handed diagonal cuts applies */
  mirrorDiagonal: boolean;
  cue: string;
  consequence: string;
  /** Produce hit ellipse inside 400x240 board */
  hitRx: number;
  hitRy: number;
  imgW: number;
  imgH: number;
}

interface Point {
  x: number;
  y: number;
}

interface AttemptResult {
  score: number;
  userAngleDeg: number;
  targetAngleDeg: number;
  angleDiffDeg: number;
  passedThroughBody: boolean;
  strokeStart: Point;
  strokeEnd: Point;
}

const STORAGE_KEY = 'kutsina.drillMastery.v1';
const BOARD_W = 400;
const BOARD_H = 240;
const CENTER_X = 200;
const CENTER_Y = 120;

const DRILLS: DrillPrompt[] = [
  {
    id: 'french-onion',
    dish: 'Mango Lime Ceviche',
    cuisine: 'Mexican',
    produceName: 'Red Onion',
    shapeKey: 'onion',
    cutName: 'Pole-to-Pole Plumas (90° Vertical)',
    cutId: 'pole-to-pole',
    targetAngleDeg: 90,
    mirrorDiagonal: false,
    cue: 'Draw straight from stem pole to root pole (vertical 90°).',
    consequence:
      'Cutting cross-grain ruptures elongated sulfur cells — raw onion turns sharp and limp instead of crisp, sweet pole-to-pole feathers.',
    hitRx: 78,
    hitRy: 66,
    imgW: 168,
    imgH: 150,
  },
  {
    id: 'pico-onion',
    dish: 'Pico de Gallo',
    cuisine: 'Mexican',
    produceName: 'Red Onion',
    shapeKey: 'onion',
    cutName: 'Cross-Grain Slice (0° Horizontal)',
    cutId: 'small-dice-concasse',
    targetAngleDeg: 0,
    mirrorDiagonal: false,
    cue: 'Draw straight across the equator (horizontal 0°).',
    consequence:
      'Slicing pole-to-pole leaves long chewy strands in raw salsa; cutting cross-grain creates crisp, uniform cubes that disperse bright bite cleanly.',
    hitRx: 78,
    hitRy: 66,
    imgW: 168,
    imgH: 150,
  },
  {
    id: 'sinigang-sitaw',
    dish: 'Sinigang',
    cuisine: 'Filipino',
    produceName: 'Yardlong Beans',
    shapeKey: 'long-bean',
    cutName: 'Diagonal Bias (55° Bias)',
    cutId: 'bias',
    targetAngleDeg: 55,
    mirrorDiagonal: true,
    cue: 'Draw a confident 55° diagonal slash across the bean.',
    consequence:
      'A blunt 90° chop exposes minimal interior wall; a 55° bias opens broad tapered chambers so sour tamarind broth penetrates quickly while keeping crunch.',
    hitRx: 118,
    hitRy: 44,
    imgW: 256,
    imgH: 120,
  },
  {
    id: 'nikujaga-carrot',
    dish: 'Nikujaga',
    cuisine: 'Japanese',
    produceName: 'Carrot',
    shapeKey: 'carrot',
    cutName: 'Oblique Rangiri (62° Roll-Cut)',
    cutId: 'rangiri',
    targetAngleDeg: 62,
    mirrorDiagonal: true,
    cue: 'Draw a steep 62° oblique cut across the carrot body.',
    consequence:
      'Flat rounds cook unevenly and lose sharp corners during simmering; 62° oblique roll-cuts maximize angled faces that absorb dashi glaze without crumbling.',
    hitRx: 118,
    hitRy: 46,
    imgW: 250,
    imgH: 120,
  },
  {
    id: 'caprese-tomato',
    dish: 'Caprese',
    cuisine: 'Italian',
    produceName: 'Heirloom Tomato',
    shapeKey: 'tomato',
    cutName: 'Equatorial Rounds (90° Vertical)',
    cutId: 'paysanne-rounds',
    targetAngleDeg: 90,
    mirrorDiagonal: false,
    cue: 'Draw a clean vertical 90° cut straight across the center.',
    consequence:
      'Slicing along the stem axis ruptures seed chambers unevenly and floods the board; clean equatorial rounds lock gel pockets intact for tidy layering.',
    hitRx: 78,
    hitRy: 68,
    imgW: 164,
    imgH: 152,
  },
  {
    id: 'kung-pao-pepper',
    dish: 'Kung Pao',
    cuisine: 'Chinese',
    produceName: 'Red Bell Pepper',
    shapeKey: 'bell-pepper',
    cutName: 'Lozenge Diagonal (48° Diamond)',
    cutId: 'lozenge',
    targetAngleDeg: 48,
    mirrorDiagonal: true,
    cue: 'Draw a crisp 48° diagonal across the pepper slab.',
    consequence:
      'Chunky square blocks steam in a hot wok; 48° lozenge diamonds char at their thin tapered corners while keeping the center snap.',
    hitRx: 84,
    hitRy: 68,
    imgW: 176,
    imgH: 154,
  },
];

function readMastery(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        out[k] = Math.max(0, Math.min(100, Math.round(v)));
      }
    }
    return out;
  } catch {
    return {};
  }
}

function normalizeLineAngleDeg(p1: Point, p2: Point): number {
  const rad = Math.atan2(p2.y - p1.y, p2.x - p1.x);
  let deg = (rad * 180) / Math.PI;
  // Fold into [0, 180) for undirected cut-line symmetry
  deg = ((deg % 180) + 180) % 180;
  return deg;
}

function angleDeltaSymmetric(a: number, b: number): number {
  const diff = Math.abs(a - b) % 180;
  return Math.min(diff, 180 - diff);
}

/** Distance from center (CENTER_X, CENTER_Y) to line segment p1-p2 normalized against produce ellipse */
function minNormalizedDistToProduce(
  p1: Point,
  p2: Point,
  rx: number,
  ry: number
): number {
  // Sample 16 points along the stroke segment
  let best = Infinity;
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const x = p1.x + (p2.x - p1.x) * t;
    const y = p1.y + (p2.y - p1.y) * t;
    const nx = (x - CENTER_X) / rx;
    const ny = (y - CENTER_Y) / ry;
    const d = Math.hypot(nx, ny);
    if (d < best) best = d;
  }
  return best;
}

function referenceEndpoints(angleDeg: number, halfLength = 96): [Point, Point] {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad) * halfLength;
  const dy = Math.sin(rad) * halfLength;
  return [
    { x: CENTER_X - dx, y: CENTER_Y - dy },
    { x: CENTER_X + dx, y: CENTER_Y + dy },
  ];
}

export const DrawCutDrill: React.FC<DrawCutDrillProps> = ({
  leftHanded = false,
  onScoreSaved,
  onOpenCut,
}) => {
  const [drillIdx, setDrillIdx] = useState(0);
  const [mastery, setMastery] = useState<Record<string, number>>(readMastery);
  const [draftStart, setDraftStart] = useState<Point | null>(null);
  const [draftEnd, setDraftEnd] = useState<Point | null>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [shortStrokeHint, setShortStrokeHint] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const activePointerId = useRef<number | null>(null);

  const drill = DRILLS[drillIdx];
  const effectiveTargetDeg =
    leftHanded && drill.mirrorDiagonal
      ? 180 - drill.targetAngleDeg
      : drill.targetAngleDeg;

  const toBoardCoords = useCallback((clientX: number, clientY: number): Point | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * BOARD_W,
      y: ((clientY - rect.top) / rect.height) * BOARD_H,
    };
  }, []);

  const clearAttempt = useCallback(() => {
    setDraftStart(null);
    setDraftEnd(null);
    setResult(null);
    setShortStrokeHint(false);
  }, []);

  const selectDrill = (idx: number) => {
    setDrillIdx(idx);
    clearAttempt();
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const pt = toBoardCoords(e.clientX, e.clientY);
    if (!pt) return;
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setResult(null);
    setShortStrokeHint(false);
    setDraftStart(pt);
    setDraftEnd(pt);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointerId.current !== e.pointerId || !draftStart) return;
    const pt = toBoardCoords(e.clientX, e.clientY);
    if (!pt) return;
    setDraftEnd(pt);
  };

  const finishStroke = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    activePointerId.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!draftStart) return;
    const endPt = toBoardCoords(e.clientX, e.clientY) ?? draftEnd ?? draftStart;
    const strokeLen = Math.hypot(endPt.x - draftStart.x, endPt.y - draftStart.y);

    if (strokeLen < 28) {
      setDraftStart(null);
      setDraftEnd(null);
      setShortStrokeHint(true);
      return;
    }

    const userAngleDeg = normalizeLineAngleDeg(draftStart, endPt);
    const angleDiffDeg = angleDeltaSymmetric(userAngleDeg, effectiveTargetDeg);
    const normDist = minNormalizedDistToProduce(
      draftStart,
      endPt,
      drill.hitRx,
      drill.hitRy
    );
    const passedThroughBody = normDist <= 0.92;

    // Angle score (0..82) + body pass score (0..18)
    const angleScore = Math.max(0, 1 - angleDiffDeg / 38) * 82;
    const bodyScore =
      normDist <= 0.45
        ? 18
        : normDist <= 0.95
        ? ((0.95 - normDist) / 0.5) * 18
        : 0;

    const finalScore = passedThroughBody
      ? Math.round(Math.min(100, angleScore + bodyScore))
      : Math.round(Math.min(48, angleScore * 0.55));

    setResult({
      score: finalScore,
      userAngleDeg: Math.round(userAngleDeg),
      targetAngleDeg: effectiveTargetDeg,
      angleDiffDeg: Math.round(angleDiffDeg),
      passedThroughBody,
      strokeStart: draftStart,
      strokeEnd: endPt,
    });
    setDraftStart(null);
    setDraftEnd(null);

    const existing = mastery[drill.id] ?? 0;
    if (finalScore > existing) {
      const next = { ...mastery, [drill.id]: finalScore };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      setMastery(next);
      onScoreSaved?.(next);
    }
  };

  const completedCount = useMemo(
    () => DRILLS.filter((d) => (mastery[d.id] ?? 0) >= 75).length,
    [mastery]
  );

  const [refA, refB] = useMemo(
    () => referenceEndpoints(effectiveTargetDeg),
    [effectiveTargetDeg]
  );

  const gradeLabel = result
    ? result.score >= 85
      ? 'Clean Cut'
      : result.score >= 65
      ? 'Close Angle'
      : 'Adjust Angle'
    : '';

  const gradeTone = result
    ? result.score >= 85
      ? 'is-good'
      : result.score >= 65
      ? 'is-warn'
      : 'is-miss'
    : '';

  return (
    <section className="drill-card" aria-labelledby="drill-heading">
      <header className="drill-header">
        <div>
          <span className="drill-eyebrow">
            Draw-the-Cut Muscle Memory{leftHanded ? ' · Left-Handed Guide' : ''}
          </span>
          <h2 id="drill-heading" className="drill-title">
            {drill.dish} — {drill.produceName}
          </h2>
          <p className="drill-subtitle">
            <span className="drill-cut-name">{drill.cutName}</span>
            <span className="drill-dot" aria-hidden="true">·</span>
            <span>{drill.cuisine}</span>
          </p>
        </div>

        <div className="drill-summary-pill" aria-label={`${completedCount} of ${DRILLS.length} drills mastered`}>
          <Compass size={14} aria-hidden="true" />
          <span>
            {completedCount} / {DRILLS.length} mastered
          </span>
        </div>
      </header>

      {/* Quiet numbered drill switcher */}
      <nav className="drill-tabs" aria-label="Select cut drill">
        {DRILLS.map((item, idx) => {
          const best = mastery[item.id];
          const isPassed = (best ?? 0) >= 75;
          const isActive = idx === drillIdx;
          return (
            <button
              key={item.id}
              type="button"
              className={`drill-tab ${isActive ? 'is-active' : ''} ${
                isPassed ? 'is-passed' : ''
              }`}
              onClick={() => selectDrill(idx)}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="drill-tab-num">
                {isPassed ? <Check size={12} aria-hidden="true" /> : idx + 1}
              </span>
              <span className="drill-tab-label">{item.produceName}</span>
              {typeof best === 'number' ? (
                <span className="drill-tab-score">{best}%</span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Interactive maple cutting board canvas */}
      <div className="drill-board-wrap">
        <svg
          ref={svgRef}
          className="drill-board-svg"
          viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
          role="img"
          aria-label={`Cutting board with ${drill.produceName}. Drag across the produce to draw your cut angle.`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        >
          <defs>
            <linearGradient id="drill-maple-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#efe1ca" />
              <stop offset="52%" stopColor="#e6d3b6" />
              <stop offset="100%" stopColor="#dcc4a0" />
            </linearGradient>
            <pattern
              id="drill-grain"
              width="400"
              height="18"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="9"
                x2="400"
                y2="9"
                stroke="rgba(96, 66, 36, 0.075)"
                strokeWidth="1"
              />
              <line
                x1="0"
                y1="17"
                x2="400"
                y2="17"
                stroke="rgba(255, 249, 238, 0.16)"
                strokeWidth="1"
              />
            </pattern>
            <filter id="drill-produce-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow
                dx="0"
                dy="6"
                stdDeviation="5"
                floodColor="#2b1d0e"
                floodOpacity="0.22"
              />
            </filter>
          </defs>

          {/* Warm maple cutting board */}
          <rect
            x="6"
            y="6"
            width={BOARD_W - 12}
            height={BOARD_H - 12}
            rx="16"
            fill="url(#drill-maple-grad)"
            stroke="rgba(92, 63, 34, 0.25)"
            strokeWidth="1.5"
          />
          <rect
            x="6"
            y="6"
            width={BOARD_W - 12}
            height={BOARD_H - 12}
            rx="16"
            fill="url(#drill-grain)"
          />
          {/* Subtle recessed juice groove */}
          <rect
            x="16"
            y="16"
            width={BOARD_W - 32}
            height={BOARD_H - 32}
            rx="10"
            fill="none"
            stroke="rgba(110, 77, 42, 0.16)"
            strokeWidth="1"
          />

          {/* Subtle center registration ticks */}
          <line
            x1={CENTER_X}
            y1="20"
            x2={CENTER_X}
            y2="28"
            stroke="rgba(110, 77, 42, 0.35)"
            strokeWidth="1"
          />
          <line
            x1={CENTER_X}
            y1={BOARD_H - 28}
            x2={CENTER_X}
            y2={BOARD_H - 20}
            stroke="rgba(110, 77, 42, 0.35)"
            strokeWidth="1"
          />
          <line
            x1="20"
            y1={CENTER_Y}
            x2="28"
            y2={CENTER_Y}
            stroke="rgba(110, 77, 42, 0.35)"
            strokeWidth="1"
          />
          <line
            x1={BOARD_W - 28}
            y1={CENTER_Y}
            x2={BOARD_W - 20}
            y2={CENTER_Y}
            stroke="rgba(110, 77, 42, 0.35)"
            strokeWidth="1"
          />

          {/* Real produce PNG centered on board */}
          <image
            href={`/produce/${drill.shapeKey}.png`}
            x={CENTER_X - drill.imgW / 2}
            y={CENTER_Y - drill.imgH / 2}
            width={drill.imgW}
            height={drill.imgH}
            preserveAspectRatio="xMidYMid meet"
            filter="url(#drill-produce-shadow)"
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          />

          {/* Active drag stroke preview */}
          {draftStart && draftEnd ? (
            <g className="drill-draft">
              <line
                x1={draftStart.x}
                y1={draftStart.y}
                x2={draftEnd.x}
                y2={draftEnd.y}
                stroke="#1c1917"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="6 5"
              />
              <circle cx={draftStart.x} cy={draftStart.y} r="4.5" fill="#c84b31" />
              <circle cx={draftEnd.x} cy={draftEnd.y} r="4.5" fill="#c84b31" />
            </g>
          ) : null}

          {/* Post-release comparison: Ideal dotted reference + User stroke */}
          {result ? (
            <g>
              {/* Ideal culinary reference line */}
              <line
                x1={refA.x}
                y1={refA.y}
                x2={refB.x}
                y2={refB.y}
                stroke="#355e47"
                strokeWidth="2.5"
                strokeDasharray="5 5"
                strokeLinecap="round"
              />
              <circle cx={refA.x} cy={refA.y} r="3.5" fill="#355e47" />
              <circle cx={refB.x} cy={refB.y} r="3.5" fill="#355e47" />

              {/* User stroke */}
              <line
                x1={result.strokeStart.x}
                y1={result.strokeStart.y}
                x2={result.strokeEnd.x}
                y2={result.strokeEnd.y}
                stroke={result.score >= 85 ? '#355e47' : '#c84b31'}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <circle
                cx={result.strokeStart.x}
                cy={result.strokeStart.y}
                r="4"
                fill={result.score >= 85 ? '#355e47' : '#c84b31'}
              />
              <circle
                cx={result.strokeEnd.x}
                cy={result.strokeEnd.y}
                r="4"
                fill={result.score >= 85 ? '#355e47' : '#c84b31'}
              />
            </g>
          ) : null}
        </svg>

        {!result ? (
          <p className="drill-cue">
            {shortStrokeHint
              ? 'Draw a full, confident line all the way across the produce.'
              : drill.cue}
          </p>
        ) : null}
      </div>

      {/* Scoring & Culinary Consequence Feedback */}
      {result ? (
        <div className={`drill-result ${gradeTone}`} role="status" aria-live="polite">
          <div className="drill-result-top">
            <div className="drill-score-block">
              <span className="drill-score-num">{result.score}%</span>
              <span className="drill-score-label">{gradeLabel}</span>
            </div>

            <div className="drill-angle-stats">
              <span>Your cut: {result.userAngleDeg}°</span>
              <span>Target: {result.targetAngleDeg}°</span>
              <span>Δ {result.angleDiffDeg}°</span>
              {!result.passedThroughBody ? (
                <span className="drill-miss-body">Missed produce center</span>
              ) : null}
            </div>
          </div>

          <div className="drill-legend" aria-hidden="true">
            <span className="drill-legend-item">
              <i className="drill-swatch is-user" /> Your stroke
            </span>
            <span className="drill-legend-item">
              <i className="drill-swatch is-ideal" /> Ideal culinary line
            </span>
          </div>

          <p className="drill-consequence">{drill.consequence}</p>

          <div className="drill-actions">
            <button type="button" className="drill-btn" onClick={clearAttempt}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Try Again</span>
            </button>

            <button
              type="button"
              className="drill-btn is-primary"
              onClick={() => selectDrill((drillIdx + 1) % DRILLS.length)}
            >
              <span>Next Drill</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>

            {onOpenCut ? (
              <button
                type="button"
                className="drill-link-btn"
                onClick={() => onOpenCut(drill.cutId)}
              >
                Study {drill.cutName.split('(')[0].trim()} →
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default DrawCutDrill;
