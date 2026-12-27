import { useId, type SVGProps } from 'react';
import type { CutPatternKey, IngredientShapeKey } from '../types';

/* ------------------------------------------------------------------ */
/*  Geometry                                                           */
/* ------------------------------------------------------------------ */

type Form = 'round' | 'small' | 'long' | 'thin' | 'leafy';
type Line = { x1: number; y1: number; x2: number; y2: number };
type BBox = { x0: number; y0: number; x1: number; y1: number; cx: number; cy: number };

const PX_PER_MM = 4;
const BOARD = '#EBDDC6';

const SHAPES: Record<IngredientShapeKey, { form: Form; fill: string; edge: string }> = {
  onion: { form: 'round', fill: '#E9D3B8', edge: '#A0703F' },
  carrot: { form: 'long', fill: '#E8823A', edge: '#B5561C' },
  daikon: { form: 'long', fill: '#F6F2EA', edge: '#BDB5A3' },
  tomato: { form: 'round', fill: '#D9452F', edge: '#9A2A1A' },
  garlic: { form: 'small', fill: '#F3EBDD', edge: '#B9A78A' },
  'long-bean': { form: 'thin', fill: '#6E9A4A', edge: '#3F6328' },
  cabbage: { form: 'round', fill: '#C9DDA6', edge: '#7C9A55' },
  potato: { form: 'round', fill: '#D9B97C', edge: '#9C7A3E' },
  strawberry: { form: 'small', fill: '#D8343B', edge: '#8E1C22' },
  mango: { form: 'round', fill: '#F2B33D', edge: '#C07A16' },
  zucchini: { form: 'long', fill: '#5B8744', edge: '#2E4B22' },
  jalapeno: { form: 'long', fill: '#3F7A35', edge: '#24491E' },
  cilantro: { form: 'leafy', fill: '#5E8F45', edge: '#355E2A' },
  shallot: { form: 'small', fill: '#C79A8B', edge: '#8A5A4B' },
  chive: { form: 'thin', fill: '#5C8E3F', edge: '#35592A' },
  papaya: { form: 'round', fill: '#9CBF6A', edge: '#5F8338' },
  celery: { form: 'long', fill: '#A8C77A', edge: '#6A8C45' },
  basil: { form: 'leafy', fill: '#4F8A3C', edge: '#2D5A22' },
  scallion: { form: 'thin', fill: '#7FAF5A', edge: '#4B7A33' },
  lemon: { form: 'round', fill: '#F1D54A', edge: '#B89A16' },
  eggplant: { form: 'long', fill: '#5B3A5E', edge: '#36203A' },
  'bell-pepper': { form: 'round', fill: '#D7402B', edge: '#93261A' },
  avocado: { form: 'round', fill: '#5A7A35', edge: '#33481C' },
  kiwi: { form: 'round', fill: '#8B6B3E', edge: '#5C4523' },
};

const BBOXES: Record<Form, BBox> = {
  round: { x0: 114, y0: 34, x1: 286, y1: 190, cx: 200, cy: 112 },
  small: { x0: 148, y0: 54, x1: 252, y1: 170, cx: 200, cy: 112 },
  long: { x0: 64, y0: 82, x1: 336, y1: 142, cx: 200, cy: 112 },
  thin: { x0: 60, y0: 100, x1: 340, y1: 124, cx: 200, cy: 112 },
  leafy: { x0: 80, y0: 58, x1: 320, y1: 166, cx: 200, cy: 112 },
};

function ShapeOutline({ form, ...rest }: { form: Form } & SVGProps<SVGPathElement>) {
  const d: Record<Form, string> = {
    round: 'M200 34 C252 34 286 70 286 112 C286 156 250 190 200 190 C150 190 114 156 114 112 C114 70 148 34 200 34 Z',
    small: 'M200 54 C234 54 252 82 252 114 C252 146 230 170 200 170 C170 170 148 146 148 114 C148 82 166 54 200 54 Z',
    long: 'M76 82 C62 86 60 138 76 142 L326 130 C340 128 340 96 326 94 Z',
    thin: 'M72 100 L328 100 C344 100 344 124 328 124 L72 124 C56 124 56 100 72 100 Z',
    leafy: 'M80 112 C116 44 284 44 320 112 C284 180 116 180 80 112 Z',
  };
  return <path d={d[form]} {...rest} />;
}

const range = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v < to - 0.5; v += step) out.push(v);
  return out;
};

const vLines = (b: BBox, s: number, xa = b.x0, xb = b.x1): Line[] =>
  range(xa + s, xb, s).map((x) => ({ x1: x, y1: b.y0 - 6, x2: x, y2: b.y1 + 6 }));

const hLines = (b: BBox, s: number, xa = b.x0, xb = b.x1, offset = 0): Line[] =>
  range(b.y0 + s + offset, b.y1, s).map((y) => ({ x1: xa, y1: y, x2: xb, y2: y }));

function angled(b: BBox, s: number, deg: number): Line[] {
  const a = (deg * Math.PI) / 180;
  const d = { x: Math.cos(a), y: Math.sin(a) };
  const n = { x: -d.y, y: d.x };
  const half = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 2;
  const k = Math.ceil(half / s);
  const out: Line[] = [];
  for (let i = -k; i <= k; i++) {
    const px = b.cx + n.x * i * s;
    const py = b.cy + n.y * i * s;
    out.push({ x1: px - d.x * half, y1: py - d.y * half, x2: px + d.x * half, y2: py + d.y * half });
  }
  return out;
}

function radial(cx: number, cy: number, r: number, from: number, to: number, count: number): Line[] {
  const out: Line[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const a = ((from + (to - from) * t) * Math.PI) / 180;
    out.push({ x1: cx, y1: cy, x2: cx + Math.cos(a) * r, y2: cy + Math.sin(a) * r });
  }
  return out;
}

const vAt = (b: BBox, x: number): Line => ({ x1: x, y1: b.y0 - 6, x2: x, y2: b.y1 + 6 });
const hAt = (b: BBox, y: number): Line => ({ x1: b.x0 - 6, y1: y, x2: b.x1 + 6, y2: y });
const trimEnds = (b: BBox): Line[] => [vAt(b, b.x0 + 12), vAt(b, b.x1 - 12)];

/** Returns [trim, primary, secondary] cut groups for a pattern. */
function cutGroups(pattern: CutPatternKey, b: BBox, s: number): [Line[], Line[], Line[]] {
  switch (pattern) {
    case 'julienne':
      return [trimEnds(b), hLines(b, s * 2, b.x0 + 12, b.x1 - 12), hLines(b, s * 2, b.x0 + 12, b.x1 - 12, -s)];
    case 'brunoise':
    case 'dice-concasse':
      return [trimEnds(b), hLines(b, s, b.x0 + 12, b.x1 - 12), vLines(b, s, b.x0 + 12, b.x1 - 12)];
    case 'paysanne-rounds':
      return [trimEnds(b), vLines(b, s * 2, b.x0 + 12, b.x1 - 12), vLines(b, s * 2, b.x0 + 12 - s, b.x1 - 12)];
    case 'bias':
      return [trimEnds(b), angled(b, s * 2, 55), angled(b, s * 2, 55).map((l) => shift(l, s * 1.2))];
    case 'rangiri': {
      const xs = range(b.x0 + 24, b.x1 - 12, Math.max(s * 1.4, 22));
      const lines = xs.map((x, i) => {
        const a = ((i % 2 === 0 ? 62 : 118) * Math.PI) / 180;
        const r = 60;
        return { x1: x - Math.cos(a) * r, y1: b.cy - Math.sin(a) * r, x2: x + Math.cos(a) * r, y2: b.cy + Math.sin(a) * r };
      });
      return [trimEnds(b), lines.filter((_, i) => i % 2 === 0), lines.filter((_, i) => i % 2 === 1)];
    }
    case 'pole-to-pole': {
      const count = Math.max(7, Math.round((b.x1 - b.x0) / (s * 1.6)));
      return [[hAt(b, b.y0 + 12)], [vAt(b, b.cx)], radial(b.cx, b.y1 + 4, 220, 200, 340, count)];
    }
    case 'wedges':
      return [[hAt(b, b.y0 + 10)], [vAt(b, b.cx)], radial(b.cx, b.cy, 160, 0, 315, 8)];
    case 'chiffonade':
      return [[hAt(b, b.cy)], hLines(b, 14, b.x0 - 6, b.x1 + 6), vLines(b, Math.max(s, 6))];
    case 'sengiri':
      return [[vAt(b, b.cx)], [hAt(b, b.cy)], angled(b, Math.max(s, 5), 78)];
    case 'cheek-cube': {
      const gap = 16;
      return [
        [vAt(b, b.cx - gap), vAt(b, b.cx + gap)],
        [...vLines(b, s, b.x0, b.cx - gap), ...vLines(b, s, b.cx + gap, b.x1)],
        [...hLines(b, s, b.x0 - 6, b.cx - gap), ...hLines(b, s, b.cx + gap, b.x1 + 6)],
      ];
    }
    case 'mince-crush':
      return [
        [vAt(b, b.cx)],
        [...vLines(b, s), ...hLines(b, s, b.x0 - 6, b.x1 + 6)],
        [...angled(b, s * 1.4, 45), ...angled(b, s * 1.4, 135)],
      ];
    case 'cross-section-sando':
      return [trimEnds(b), [vAt(b, b.cx)], [hAt(b, b.cy)]];
    case 'papaya-shred':
      return [[vAt(b, b.cx)], angled(b, Math.max(s, 6), 84), hLines(b, s * 3, b.x0 - 6, b.x1 + 6)];
    default:
      return [trimEnds(b), vLines(b, s), []];
  }
}

function shift(l: Line, dx: number): Line {
  return { x1: l.x1 + dx, y1: l.y1, x2: l.x2 + dx, y2: l.y2 };
}

export const shapeFill = (k: IngredientShapeKey) => (SHAPES[k] ?? SHAPES.onion).fill;

export function parseMm(targetMm: string): number {
  const m = targetMm.match(/\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : 5;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface CuttingBoardProps {
  shapeKey: IngredientShapeKey;
  patternKey: CutPatternKey;
  /** 0 = trim, 1 = primary, 2 = secondary, 3 = finished */
  step: number;
  targetMm: string;
  bladeAngleDeg?: number;
  showGuides?: boolean;
  showGrid?: boolean;
  compact?: boolean;
  label?: string;
  leftHanded?: boolean;
}

export function CuttingBoardSVG({
  shapeKey,
  patternKey,
  step,
  targetMm,
  bladeAngleDeg = 90,
  showGuides = true,
  showGrid = false,
  compact = false,
  label,
  leftHanded = false,
}: CuttingBoardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const shape = SHAPES[shapeKey] ?? SHAPES.onion;
  const b = BBOXES[shape.form];
  const mm = parseMm(targetMm);
  const s = Math.min(Math.max(mm * PX_PER_MM, 7), 44);
  const groups = cutGroups(patternKey, b, s);
  const done = groups.slice(0, Math.min(step, 3)).flat();
  const current = step < 3 ? groups[step] : [];
  const finished = step >= 3;

  const lead = current[Math.floor(current.length / 2)];
  const leadAngle = lead ? (Math.atan2(lead.y2 - lead.y1, lead.x2 - lead.x1) * 180) / Math.PI : 90;
  const leadMid = lead ? { x: (lead.x1 + lead.x2) / 2, y: (lead.y1 + lead.y2) / 2 } : null;

  const clipId = `clip-${uid}`;
  const gridId = `grid-${uid}`;
  const grainId = `grain-${uid}`;

  return (
    <svg
      className={`board-svg${compact ? ' is-compact' : ''}`}
      viewBox={compact ? '40 20 320 190' : '0 0 400 260'}
      role="img"
      aria-label={label ?? `Cutting board diagram: ${patternKey} cut, step ${step + 1} of 4`}
    >
      <defs>
        <clipPath id={clipId}>
          <ShapeOutline form={shape.form} />
        </clipPath>
        <pattern id={gridId} width={PX_PER_MM * 10} height={PX_PER_MM * 10} patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#8A6A45" strokeOpacity="0.28" strokeWidth="0.8" />
          {range(4, 40, 4).map((v) => (
            <path key={v} d={`M${v} 0V40M0 ${v}H40`} stroke="#8A6A45" strokeOpacity="0.09" strokeWidth="0.5" />
          ))}
        </pattern>
        <pattern id={grainId} width="400" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 9 C80 4 140 14 220 8 S360 12 400 7" fill="none" stroke="#C7AE8C" strokeOpacity="0.35" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Board */}
      <rect x="4" y="4" width="392" height="252" rx="18" fill={BOARD} />
      <rect x="4" y="4" width="392" height="252" rx="18" fill={`url(#${grainId})`} />
      <rect x="4.5" y="4.5" width="391" height="251" rx="17.5" fill="none" stroke="#C9B08C" strokeOpacity="0.6" />
      {showGrid && <rect x="4" y="4" width="392" height="206" rx="18" fill={`url(#${gridId})`} />}

      {/* Mirror only the board work area (produce, guides, knife & claw) so ruler & text stay readable */}
      <g transform={leftHanded ? 'translate(400 0) scale(-1 1)' : undefined}>
        {/* Produce */}
        <g className="board-produce">
          <ShapeOutline form={shape.form} fill={shape.fill} />
          <g clipPath={`url(#${clipId})`}>
            <ellipse cx={b.cx - 30} cy={b.y0 + 18} rx={(b.x1 - b.x0) / 3} ry="10" fill="#fff" opacity="0.18" />
            {done.map((l, i) => (
              <line
                key={`d-${i}`}
                {...l}
                stroke={BOARD}
                strokeWidth={finished ? 3.2 : 2.2}
                strokeLinecap="round"
                className="cut-gap"
              />
            ))}
            {!showGuides &&
              current.map((l, i) => (
                <line key={`c-${step}-${i}`} {...l} stroke={BOARD} strokeWidth="2.2" pathLength={1} className="cut-gap is-new" />
              ))}
          </g>
          <ShapeOutline form={shape.form} fill="none" stroke={shape.edge} strokeWidth="2" />
          {shape.form === 'leafy' && (
            <path d={`M${b.x0 + 6} ${b.cy} H${b.x1 - 6}`} stroke={shape.edge} strokeWidth="1.4" opacity="0.55" />
          )}
        </g>

        {/* Guides for the current step */}
        {showGuides && current.length > 0 && (
          <g clipPath={compact ? undefined : `url(#${clipId})`} key={`guides-${patternKey}-${step}`}>
            {current.map((l, i) => (
              <line
                key={`g-${i}`}
                {...l}
                className="cut-guide"
                style={{ animationDelay: `${Math.min(i * 40, 600)}ms` }}
              />
            ))}
          </g>
        )}

        {!compact && leadMid && (
          <g className="board-knife board-knife-live" style={{ transform: `translate(${leadMid.x}px, ${leadMid.y}px) rotate(${leadAngle + 90}deg)` }}>
            {/* Blade drawn pointing "up" along the cut line, edge at x=0 */}
            <path d="M0 -96 L0 -6 L14 -6 L14 -78 Q12 -92 0 -96 Z" fill="#D8DDE0" stroke="#59636B" strokeWidth="1.2" />
            <rect x="1.5" y="-6" width="12" height="40" rx="4" fill="#3A2A20" />
            <circle cx="7.5" cy="6" r="1.6" fill="#D8C9A8" />
            <circle cx="7.5" cy="22" r="1.6" fill="#D8C9A8" />
            <g transform="translate(-34 -40)" className="board-claw">
              <circle cx="0" cy="0" r="7" />
              <circle cx="0" cy="15" r="7" />
              <circle cx="0" cy="30" r="7" />
            </g>
          </g>
        )}
      </g>

      {!compact && leftHanded && (
        <g transform="translate(116 18)">
          <rect width="74" height="26" rx="13" fill="#355E47" />
          <text x="37" y="17.5" className="board-chip-text" textAnchor="middle">
            LH
          </text>
        </g>
      )}

      {!compact && (
        <>
          {/* Angle chip */}
          <g transform="translate(18 18)">
            <rect width="92" height="26" rx="13" fill="#1C1917" />
            <path d="M16 18 L30 18 M16 18 L26 8" stroke="#C84B31" strokeWidth="2" strokeLinecap="round" />
            <text x="38" y="17.5" className="board-chip-text">
              {bladeAngleDeg}°
            </text>
          </g>

          {finished && (
            <g transform="translate(300 18)" className="board-target">
              <rect width="82" height="26" rx="13" fill="#355E47" />
              <rect x="10" y={13 - Math.min(s, 14) / 2} width={Math.min(s, 14)} height={Math.min(s, 14)} rx="1.5" fill={shape.fill} stroke="#FAF6F0" strokeWidth="1" />
              <text x="30" y="17.5" className="board-chip-text">
                {mm} mm
              </text>
            </g>
          )}

          {/* Millimetre ruler */}
          <g transform="translate(20 214)">
            <rect width="360" height="32" rx="6" fill="#F7EFE2" stroke="#C9B08C" strokeOpacity="0.7" />
            {range(0, 361, PX_PER_MM).map((x) => {
              const mmVal = x / PX_PER_MM;
              const h = mmVal % 10 === 0 ? 12 : mmVal % 5 === 0 ? 8 : 4;
              return <line key={x} x1={x} x2={x} y1="0" y2={h} stroke="#5C4A3A" strokeOpacity={mmVal % 10 === 0 ? 0.8 : 0.4} strokeWidth="0.8" />;
            })}
            {range(0, 361, 40).map((x) =>
              x === 0 ? null : (
                <text key={x} x={x} y="26" className="board-ruler-text" textAnchor="middle">
                  {x / PX_PER_MM}
                </text>
              ),
            )}
            <text x="6" y="26" className="board-ruler-text">mm</text>
          </g>
        </>
      )}
    </svg>
  );
}
