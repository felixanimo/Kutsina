import { useId, type SVGProps } from 'react';
import type { CutPatternKey, IngredientShapeKey } from '../types';

/* ------------------------------------------------------------------ */
/*  Geometry & Real-Life Produce Metadata                              */
/* ------------------------------------------------------------------ */

type Form = 'round' | 'small' | 'long' | 'thin' | 'leafy';
type Line = { x1: number; y1: number; x2: number; y2: number };
type BBox = { x0: number; y0: number; x1: number; y1: number; cx: number; cy: number };
type PhotoBox = { x: number; y: number; w: number; h: number };

const PX_PER_MM = 4;
const BOARD = '#E8D5B7';

const SHAPES: Record<
  IngredientShapeKey,
  { form: Form; fill: string; edge: string; flesh: string; photoBox?: PhotoBox }
> = {
  onion: { form: 'round', fill: '#E9D3B8', edge: '#A0703F', flesh: '#F5E4EC', photoBox: { x: 112, y: 22, w: 176, h: 178 } },
  carrot: { form: 'long', fill: '#E8823A', edge: '#B5561C', flesh: '#F6A358', photoBox: { x: 52, y: 66, w: 296, h: 92 } },
  daikon: { form: 'long', fill: '#F6F2EA', edge: '#BDB5A3', flesh: '#FFFDF8', photoBox: { x: 50, y: 64, w: 300, h: 96 } },
  tomato: { form: 'round', fill: '#D9452F', edge: '#9A2A1A', flesh: '#F06A54', photoBox: { x: 114, y: 26, w: 172, h: 172 } },
  garlic: { form: 'small', fill: '#F3EBDD', edge: '#B9A78A', flesh: '#FAF4E4', photoBox: { x: 120, y: 40, w: 160, h: 144 } },
  'long-bean': { form: 'thin', fill: '#6E9A4A', edge: '#3F6328', flesh: '#9CC476', photoBox: { x: 46, y: 74, w: 308, h: 76 } },
  cabbage: { form: 'round', fill: '#C9DDA6', edge: '#7C9A55', flesh: '#EBF2D8', photoBox: { x: 110, y: 24, w: 180, h: 176 } },
  potato: { form: 'round', fill: '#D9B97C', edge: '#9C7A3E', flesh: '#F5E4B8', photoBox: { x: 100, y: 38, w: 200, h: 148 } },
  strawberry: { form: 'small', fill: '#D8343B', edge: '#8E1C22', flesh: '#F26B72', photoBox: { x: 126, y: 30, w: 148, h: 164 } },
  mango: { form: 'round', fill: '#F2B33D', edge: '#C07A16', flesh: '#FFD25A', photoBox: { x: 122, y: 24, w: 156, h: 176 } },
  zucchini: { form: 'long', fill: '#5B8744', edge: '#2E4B22', flesh: '#E6EBD2', photoBox: { x: 52, y: 66, w: 296, h: 92 } },
  jalapeno: { form: 'long', fill: '#3F7A35', edge: '#24491E', flesh: '#A8CF8E', photoBox: { x: 58, y: 66, w: 284, h: 92 } },
  cilantro: { form: 'leafy', fill: '#5E8F45', edge: '#355E2A', flesh: '#84B568', photoBox: { x: 64, y: 40, w: 272, h: 144 } },
  shallot: { form: 'small', fill: '#C79A8B', edge: '#8A5A4B', flesh: '#EBD3DE', photoBox: { x: 126, y: 24, w: 148, h: 176 } },
  chive: { form: 'thin', fill: '#5C8E3F', edge: '#35592A', flesh: '#89BC68', photoBox: { x: 50, y: 64, w: 300, h: 96 } },
  papaya: { form: 'round', fill: '#9CBF6A', edge: '#5F8338', flesh: '#EEF4DE', photoBox: { x: 84, y: 38, w: 232, h: 148 } },
  celery: { form: 'long', fill: '#A8C77A', edge: '#6A8C45', flesh: '#D8E8BC', photoBox: { x: 48, y: 60, w: 304, h: 104 } },
  basil: { form: 'leafy', fill: '#4F8A3C', edge: '#2D5A22', flesh: '#78B364', photoBox: { x: 64, y: 44, w: 272, h: 136 } },
  scallion: { form: 'thin', fill: '#7FAF5A', edge: '#4B7A33', flesh: '#E8F2DA', photoBox: { x: 42, y: 60, w: 316, h: 104 } },
  lemon: { form: 'round', fill: '#F1D54A', edge: '#B89A16', flesh: '#FFF4A8', photoBox: { x: 96, y: 38, w: 208, h: 148 } },
  eggplant: { form: 'long', fill: '#5B3A5E', edge: '#36203A', flesh: '#EDE8DC', photoBox: { x: 52, y: 64, w: 296, h: 96 } },
  'bell-pepper': { form: 'round', fill: '#D7402B', edge: '#93261A', flesh: '#F06A56', photoBox: { x: 112, y: 26, w: 176, h: 172 } },
  avocado: { form: 'round', fill: '#5A7A35', edge: '#33481C', flesh: '#C7DC82', photoBox: { x: 124, y: 24, w: 152, h: 176 } },
  kiwi: { form: 'round', fill: '#8B6B3E', edge: '#5C4523', flesh: '#98C44E', photoBox: { x: 120, y: 28, w: 160, h: 168 } },
};

const BBOXES: Record<Form, BBox> = {
  round: { x0: 116, y0: 32, x1: 284, y1: 192, cx: 200, cy: 112 },
  small: { x0: 134, y0: 42, x1: 266, y1: 182, cx: 200, cy: 112 },
  long: { x0: 62, y0: 76, x1: 338, y1: 148, cx: 200, cy: 112 },
  thin: { x0: 56, y0: 84, x1: 344, y1: 140, cx: 200, cy: 112 },
  leafy: { x0: 74, y0: 54, x1: 326, y1: 170, cx: 200, cy: 112 },
};

export function produceImageSrc(shapeKey: IngredientShapeKey): string {
  return `/produce/${shapeKey}.png`;
}

export function sizeAnalogy(mm: number): string {
  if (mm <= 2) return 'coin edge';
  if (mm <= 4) return 'matchstick';
  if (mm <= 7) return 'pencil tip';
  if (mm <= 12) return 'sugar cube';
  if (mm <= 18) return 'thumb width';
  return 'bite chunk';
}

function ShapeOutline({ form, ...rest }: { form: Form } & SVGProps<SVGPathElement>) {
  const d: Record<Form, string> = {
    round: 'M200 32 C254 32 286 68 286 112 C286 158 252 192 200 192 C148 192 114 158 114 112 C114 68 146 32 200 32 Z',
    small: 'M200 44 C242 44 264 76 264 112 C264 150 238 180 200 180 C162 180 136 150 136 112 C136 76 158 44 200 44 Z',
    long: 'M72 78 C58 84 58 140 72 146 L328 134 C342 130 342 94 328 90 Z',
    thin: 'M68 88 L332 88 C346 88 346 136 332 136 L68 136 C54 136 54 88 68 88 Z',
    leafy: 'M76 112 C114 42 286 42 324 112 C286 182 114 182 76 112 Z',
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
const trimEnds = (b: BBox): Line[] => [vAt(b, b.x0 + 18), vAt(b, b.x1 - 18)];

/** Returns [trim, primary, secondary] cut groups for a pattern. */
function cutGroups(pattern: CutPatternKey, b: BBox, s: number): [Line[], Line[], Line[]] {
  switch (pattern) {
    case 'julienne':
      return [trimEnds(b), hLines(b, s * 2, b.x0 + 16, b.x1 - 16), hLines(b, s * 2, b.x0 + 16, b.x1 - 16, -s)];
    case 'brunoise':
    case 'dice-concasse':
      return [trimEnds(b), hLines(b, s, b.x0 + 14, b.x1 - 14), vLines(b, s, b.x0 + 14, b.x1 - 14)];
    case 'paysanne-rounds':
      return [trimEnds(b), vLines(b, s * 2, b.x0 + 16, b.x1 - 16), vLines(b, s * 2, b.x0 + 16 - s, b.x1 - 16)];
    case 'bias':
      return [trimEnds(b), angled(b, s * 2, 55), angled(b, s * 2, 55).map((l) => shift(l, s * 1.15))];
    case 'rangiri': {
      const xs = range(b.x0 + 26, b.x1 - 16, Math.max(s * 1.4, 24));
      const lines = xs.map((x, i) => {
        const a = ((i % 2 === 0 ? 62 : 118) * Math.PI) / 180;
        const r = 64;
        return { x1: x - Math.cos(a) * r, y1: b.cy - Math.sin(a) * r, x2: x + Math.cos(a) * r, y2: b.cy + Math.sin(a) * r };
      });
      return [trimEnds(b), lines.filter((_, i) => i % 2 === 0), lines.filter((_, i) => i % 2 === 1)];
    }
    case 'pole-to-pole': {
      const count = Math.max(7, Math.round((b.x1 - b.x0) / (s * 1.6)));
      return [[hAt(b, b.y0 + 16)], [vAt(b, b.cx)], radial(b.cx, b.y1 + 4, 220, 200, 340, count)];
    }
    case 'wedges':
      return [[hAt(b, b.y0 + 14)], [vAt(b, b.cx)], radial(b.cx, b.cy, 160, 0, 315, 8)];
    case 'chiffonade':
      return [[hAt(b, b.cy)], hLines(b, 16, b.x0 - 6, b.x1 + 6), vLines(b, Math.max(s, 7))];
    case 'sengiri':
      return [[vAt(b, b.cx)], [hAt(b, b.cy)], angled(b, Math.max(s, 6), 78)];
    case 'cheek-cube': {
      const gap = 18;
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
      return [[vAt(b, b.cx)], angled(b, Math.max(s, 7), 84), hLines(b, s * 3, b.x0 - 6, b.x1 + 6)];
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
  viewStyle?: 'photo' | 'blueprint';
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
  viewStyle = 'photo',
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
  const isPhoto = viewStyle === 'photo';

  const photoBox: PhotoBox = shape.photoBox ?? {
    x: b.x0 - 8,
    y: b.y0 - 8,
    w: b.x1 - b.x0 + 16,
    h: b.y1 - b.y0 + 16,
  };

  const lead = current[Math.floor(current.length / 2)];
  const leadAngle = lead ? (Math.atan2(lead.y2 - lead.y1, lead.x2 - lead.x1) * 180) / Math.PI : 90;
  const leadMid = lead ? { x: (lead.x1 + lead.x2) / 2, y: (lead.y1 + lead.y2) / 2 } : null;

  const clipId = `clip-${uid}`;
  const gridId = `grid-${uid}`;
  const grainId = `grain-${uid}`;
  const woodGradId = `wood-${uid}`;
  const shadowId = `shadow-${uid}`;
  const bladeGradId = `blade-${uid}`;
  const photoClipId = `pclip-${uid}`;

  const showRootAnchor =
    !compact && (shapeKey === 'onion' || shapeKey === 'shallot') && (patternKey === 'pole-to-pole' || patternKey === 'wedges');

  return (
    <svg
      className={`board-svg${compact ? ' is-compact' : ''}${isPhoto ? ' is-photo' : ' is-blueprint'}`}
      viewBox={compact ? '36 16 328 196' : '0 0 400 264'}
      role="img"
      aria-label={label ?? `Cutting board tutorial: ${shapeKey} ${patternKey} cut, step ${step + 1} of 4`}
    >
      <defs>
        <clipPath id={clipId}>
          <ShapeOutline form={shape.form} />
        </clipPath>
        <clipPath id={photoClipId}>
          <rect x={photoBox.x - 4} y={photoBox.y - 4} width={photoBox.w + 8} height={photoBox.h + 8} rx="8" />
        </clipPath>
        <linearGradient id={woodGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFE0C6" />
          <stop offset="50%" stopColor="#E7D3B3" />
          <stop offset="100%" stopColor="#DEC6A1" />
        </linearGradient>
        <linearGradient id={bladeGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F5F7F8" />
          <stop offset="22%" stopColor="#DCE2E6" />
          <stop offset="75%" stopColor="#B8C2C9" />
          <stop offset="100%" stopColor="#8C979F" />
        </linearGradient>
        <filter id={shadowId} x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#4E351B" floodOpacity="0.28" />
        </filter>
        <pattern id={gridId} width={PX_PER_MM * 10} height={PX_PER_MM * 10} patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#7A5A36" strokeOpacity="0.32" strokeWidth="0.8" />
          {range(4, 40, 4).map((v) => (
            <path key={v} d={`M${v} 0V40M0 ${v}H40`} stroke="#7A5A36" strokeOpacity="0.1" strokeWidth="0.5" />
          ))}
        </pattern>
        <pattern id={grainId} width="400" height="44" patternUnits="userSpaceOnUse">
          {/* End-grain butcher block horizontal stave seams + organic maple grain */}
          <line x1="0" y1="0.5" x2="400" y2="0.5" stroke="#BA9B72" strokeOpacity="0.26" strokeWidth="1" />
          <path d="M0 11 C85 6 155 16 245 10 S350 15 400 9" fill="none" stroke="#BE9F76" strokeOpacity="0.34" strokeWidth="1.1" />
          <path d="M0 28 C110 33 190 22 290 29 S365 24 400 28" fill="none" stroke="#C9AE87" strokeOpacity="0.28" strokeWidth="0.9" />
        </pattern>
      </defs>

      {/* Maple Butcher Block Board */}
      <rect x="4" y="4" width="392" height="256" rx="18" fill={`url(#${woodGradId})`} />
      <rect x="4" y="4" width="392" height="256" rx="18" fill={`url(#${grainId})`} />
      {/* Subtle carved juice groove */}
      {!compact && (
        <rect
          x="12"
          y="12"
          width="376"
          height="240"
          rx="13"
          fill="none"
          stroke="#B49266"
          strokeOpacity="0.32"
          strokeWidth="1.4"
        />
      )}
      <rect x="4.5" y="4.5" width="391" height="255" rx="17.5" fill="none" stroke="#BD9E74" strokeOpacity="0.7" />
      {showGrid && <rect x="12" y="12" width="376" height="200" rx="12" fill={`url(#${gridId})`} />}

      {/* Mirror only the board work area (produce, guides, knife & claw) so ruler & text stay readable */}
      <g transform={leftHanded ? 'translate(400 0) scale(-1 1)' : undefined}>
        {/* Real-Life Produce Photo or Blueprint Diagram */}
        <g className="board-produce">
          {isPhoto ? (
            <>
              <image
                href={produceImageSrc(shapeKey)}
                x={photoBox.x}
                y={photoBox.y}
                width={photoBox.w}
                height={photoBox.h}
                preserveAspectRatio="xMidYMid meet"
                filter={`url(#${shadowId})`}
                className="board-produce-photo"
              />
              {/* Completed knife kerf channels carved cleanly across the photograph */}
              <g clipPath={`url(#${photoClipId})`}>
                {done.map((l, i) => (
                  <g key={`d-${i}`} className="cut-kerf">
                    {/* Inner cut shadow */}
                    <line
                      {...l}
                      stroke="#3C2512"
                      strokeOpacity="0.48"
                      strokeWidth={finished ? 5.2 : 3.8}
                      strokeLinecap="round"
                    />
                    {/* Exposed wooden board separation gap */}
                    <line
                      {...l}
                      stroke={BOARD}
                      strokeWidth={finished ? 3.2 : 2.1}
                      strokeLinecap="round"
                    />
                    {/* Subtle fresh-cut edge highlight */}
                    <line
                      x1={l.x1 + 0.8}
                      y1={l.y1 + 0.8}
                      x2={l.x2 + 0.8}
                      y2={l.y2 + 0.8}
                      stroke={shape.flesh}
                      strokeOpacity="0.42"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
                {!showGuides &&
                  current.map((l, i) => (
                    <line
                      key={`c-${step}-${i}`}
                      {...l}
                      stroke={BOARD}
                      strokeWidth="2.4"
                      pathLength={1}
                      className="cut-gap is-new"
                    />
                  ))}
              </g>
            </>
          ) : (
            <>
              <ShapeOutline form={shape.form} fill={shape.fill} />
              <g clipPath={`url(#${clipId})`}>
                <ellipse cx={b.cx - 30} cy={b.y0 + 18} rx={(b.x1 - b.x0) / 3} ry="10" fill="#fff" opacity="0.18" />
                {done.map((l, i) => (
                  <line
                    key={`d-${i}`}
                    {...l}
                    stroke={BOARD}
                    strokeWidth={finished ? 3.4 : 2.3}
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
            </>
          )}
        </g>

        {/* High-contrast double-stroked cut guide lines for the current step */}
        {showGuides && current.length > 0 && (
          <g clipPath={compact ? undefined : isPhoto ? `url(#${photoClipId})` : `url(#${clipId})`} key={`guides-${patternKey}-${step}`}>
            {current.map((l, i) => (
              <g key={`g-${i}`}>
                {/* Warm cream halo so dashed vermilion guide is readable on dark & red produce */}
                <line
                  {...l}
                  stroke="#FFFDF9"
                  strokeOpacity="0.88"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <line
                  {...l}
                  className="cut-guide"
                  style={{ animationDelay: `${Math.min(i * 40, 500)}ms` }}
                />
              </g>
            ))}
          </g>
        )}

        {/* Anatomical anchor badge for root-intact onion/shallot cuts */}
        {showRootAnchor && (
          <g transform={`translate(${b.cx} ${b.y1 + 2})`} className="board-anchor-pin">
            <circle cx="0" cy="0" r="4.5" fill="#355E47" stroke="#FAF6F0" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="9" fill="none" stroke="#355E47" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="2 2" />
          </g>
        )}

        {/* Realistic Chef's Knife + Curled Claw-Grip Hand */}
        {!compact && leadMid && (
          <g
            className="board-knife board-knife-live"
            style={{ transform: `translate(${leadMid.x}px, ${leadMid.y}px) rotate(${leadAngle + 90}deg)` }}
          >
            {/* Contact shadow under blade */}
            <path d="M3 -96 L3 -4 L18 -4 L18 -76 Q15 -92 3 -96 Z" fill="#2A1B0E" opacity="0.18" />
            {/* Steel chef's blade pointing up along the cut line, sharp edge at x=0 */}
            <path
              d="M0 -98 L0 -6 L16 -6 L16 -76 Q14 -92 0 -98 Z"
              fill={`url(#${bladeGradId})`}
              stroke="#525C64"
              strokeWidth="1.1"
            />
            {/* Bevel edge glint */}
            <line x1="1.5" y1="-93" x2="1.5" y2="-8" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1" />
            {/* Forged steel bolster */}
            <rect x="0.5" y="-8" width="15" height="6" rx="1.5" fill="#7D878F" stroke="#4D565E" strokeWidth="0.8" />
            {/* Walnut handle + 3 brass rivets */}
            <rect x="1.8" y="-2" width="12.4" height="42" rx="4.5" fill="#3B271B" stroke="#24160E" strokeWidth="0.9" />
            <line x1="4.5" y1="2" x2="4.5" y2="36" stroke="#5B3F2E" strokeWidth="1" opacity="0.55" />
            <circle cx="8" cy="8" r="1.7" fill="#DEC48C" />
            <circle cx="8" cy="20" r="1.7" fill="#DEC48C" />
            <circle cx="8" cy="32" r="1.7" fill="#DEC48C" />

            {/* Anatomical Tucked Claw Hand (knuckles forward against blade flat, fingertips curled safely back) */}
            <g transform="translate(-32 -46)" className="board-claw-hand">
              {/* Soft safety aura showing blade-to-knuckle clearance */}
              <ellipse cx="4" cy="18" rx="22" ry="28" fill="#355E47" opacity="0.1" />
              {/* Back of hand / metacarpal arch */}
              <path
                d="M-16 0 C-22 10 -22 28 -15 38 C-8 44 6 42 12 36 L14 4 C8 -3 -8 -5 -16 0 Z"
                fill="#E8B992"
                stroke="#9C6A44"
                strokeWidth="1.2"
              />
              {/* 3 curled guiding fingers (knuckle ridge facing right toward blade, fingertips tucked left) */}
              <rect x="-2" y="1" width="18" height="10" rx="5" fill="#F0C6A2" stroke="#9C6A44" strokeWidth="1.15" />
              <rect x="0" y="12" width="19" height="10.5" rx="5.2" fill="#F4CCA9" stroke="#9C6A44" strokeWidth="1.15" />
              <rect x="-1" y="23.5" width="17.5" height="9.8" rx="4.8" fill="#EBBF99" stroke="#9C6A44" strokeWidth="1.15" />
              {/* Knuckle creases */}
              <line x1="8" y1="3.5" x2="8" y2="8.5" stroke="#B68058" strokeWidth="0.9" opacity="0.7" />
              <line x1="10" y1="14.5" x2="10" y2="20" stroke="#B68058" strokeWidth="0.9" opacity="0.7" />
              <line x1="8" y1="26" x2="8" y2="31" stroke="#B68058" strokeWidth="0.9" opacity="0.7" />
              {/* Tucked thumb behind */}
              <ellipse cx="-11" cy="36" rx="7" ry="4.5" fill="#DDA980" stroke="#9C6A44" strokeWidth="1" />
            </g>
          </g>
        )}
      </g>

      {!compact && leftHanded && (
        <g transform="translate(116 18)">
          <rect width="62" height="24" rx="12" fill="#355E47" />
          <text x="31" y="16" className="board-chip-text" textAnchor="middle">
            LH
          </text>
        </g>
      )}

      {!compact && (
        <>
          {/* Angle chip */}
          <g transform="translate(18 18)">
            <rect width="90" height="24" rx="12" fill="#1C1917" fillOpacity="0.92" />
            <path d="M14 16 L28 16 M14 16 L24 7" stroke="#E0664A" strokeWidth="2" strokeLinecap="round" />
            <text x="36" y="16" className="board-chip-text">
              {bladeAngleDeg}°
            </text>
          </g>

          {/* Step status / target finish badge */}
          {finished ? (
            <g transform="translate(248 18)" className="board-target">
              <rect width="134" height="24" rx="12" fill="#355E47" />
              <rect
                x="10"
                y={12 - Math.min(s, 12) / 2}
                width={Math.min(s, 12)}
                height={Math.min(s, 12)}
                rx="1.5"
                fill={shape.fill}
                stroke="#FAF6F0"
                strokeWidth="1"
              />
              <text x="28" y="16" className="board-chip-text">
                {mm} mm · {sizeAnalogy(mm)}
              </text>
            </g>
          ) : (
            <g transform="translate(284 18)">
              <rect width="98" height="24" rx="12" fill="#1C1917" fillOpacity="0.82" />
              <circle cx="14" cy="12" r="3.5" fill="#E0664A" />
              <text x="24" y="16" className="board-chip-text">
                Step {step + 1} / 4
              </text>
            </g>
          )}

          {/* Root intact label (un-mirrored for readability) */}
          {showRootAnchor && (
            <g transform="translate(160 198)">
              <rect width="80" height="15" rx="7.5" fill="#355E47" />
              <text x="40" y="10.5" className="board-micro-text" textAnchor="middle">
                KEEP ROOT
              </text>
            </g>
          )}

          {/* Millimetre ruler */}
          <g transform="translate(20 218)">
            <rect width="360" height="32" rx="6" fill="#F8F1E5" stroke="#C5A982" strokeOpacity="0.8" />
            {range(0, 361, PX_PER_MM).map((x) => {
              const mmVal = x / PX_PER_MM;
              const h = mmVal % 10 === 0 ? 12 : mmVal % 5 === 0 ? 8 : 4;
              return (
                <line
                  key={x}
                  x1={x}
                  x2={x}
                  y1="0"
                  y2={h}
                  stroke="#5C4A3A"
                  strokeOpacity={mmVal % 10 === 0 ? 0.85 : 0.4}
                  strokeWidth="0.8"
                />
              );
            })}
            {/* Highlight target mm span right on the ruler */}
            <rect
              x="40"
              y="0"
              width={Math.min(Math.max(mm * PX_PER_MM, 4), 140)}
              height="5"
              rx="1"
              fill="#C84B31"
              opacity="0.85"
            />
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
