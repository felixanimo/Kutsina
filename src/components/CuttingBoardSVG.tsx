import { useEffect, useId, useRef, useState, type CSSProperties, type SVGProps } from 'react';
import type { CutPatternKey, IngredientShapeKey } from '../types';
import {
  BlueprintBotanicalDetail,
  GroundedClawHandSVG,
  KnifeBladeSVG,
  resolveKnifeLabel,
  resolveKnifeType,
  resolveMotionFamily,
  type MotionFamily,
} from './knifeSilhouettes';

/* ------------------------------------------------------------------ */
/*  Geometry, Real-Life Produce & Dynamic Piece-Splitting Physics      */
/* ------------------------------------------------------------------ */

type Form = 'round' | 'small' | 'long' | 'thin' | 'leafy';
type Line = { x1: number; y1: number; x2: number; y2: number };
type BBox = { x0: number; y0: number; x1: number; y1: number; cx: number; cy: number };
type PhotoBox = { x: number; y: number; w: number; h: number };

interface DynamicPiece {
  id: string;
  /** SVG polygon points in board space (0..400, 0..264) */
  points: string;
  /** Physical separation offset */
  tx: number;
  ty: number;
  /** Subtle rotation in degrees around (px, py) */
  rot?: number;
  px?: number;
  py?: number;
  /** Dimmed opacity for trimmed waste ends */
  opacity?: number;
  /** Render the inner cross-section photo (*-half.png) when available */
  useHalf?: boolean;
  /** Optional override image placement (e.g. twin open cross-section halves) */
  imgBox?: PhotoBox;
  /** Horizontal flip for symmetric twin halves */
  flipX?: boolean;
  /** Whether this piece is a discarded trim scrap */
  isScrap?: boolean;
}

const PX_PER_MM = 4;
const BOARD = '#E8D5B7';

const HALF_PHOTO_KEYS = new Set<IngredientShapeKey>([
  'onion',
  'tomato',
  'mango',
  'avocado',
  'strawberry',
  'kiwi',
  'lemon',
  'bell-pepper',
  'orange',
  'carrot',
  'daikon',
  'potato',
  'cabbage',
  'shallot',
  'cucumber',
]);

const SHAPES: Record<
  IngredientShapeKey,
  { form: Form; fill: string; edge: string; flesh: string; photoBox: PhotoBox }
> = {
  onion: { form: 'round', fill: '#E9D3B8', edge: '#A0703F', flesh: '#F5E4EC', photoBox: { x: 131, y: 26, w: 138, h: 172 } },
  carrot: { form: 'long', fill: '#E8823A', edge: '#B5561C', flesh: '#F6A358', photoBox: { x: 50, y: 68, w: 300, h: 88 } },
  daikon: { form: 'long', fill: '#F6F2EA', edge: '#BDB5A3', flesh: '#FFFDF8', photoBox: { x: 58, y: 58, w: 284, h: 108 } },
  tomato: { form: 'round', fill: '#D9452F', edge: '#9A2A1A', flesh: '#F06A54', photoBox: { x: 114, y: 26, w: 172, h: 172 } },
  garlic: { form: 'small', fill: '#F3EBDD', edge: '#B9A78A', flesh: '#FAF4E4', photoBox: { x: 120, y: 40, w: 160, h: 144 } },
  'long-bean': { form: 'thin', fill: '#6E9A4A', edge: '#3F6328', flesh: '#9CC476', photoBox: { x: 46, y: 74, w: 308, h: 76 } },
  cabbage: { form: 'round', fill: '#C9DDA6', edge: '#7C9A55', flesh: '#EBF2D8', photoBox: { x: 114, y: 26, w: 172, h: 172 } },
  potato: { form: 'round', fill: '#D9B97C', edge: '#9C7A3E', flesh: '#F5E4B8', photoBox: { x: 101, y: 28, w: 198, h: 168 } },
  strawberry: { form: 'small', fill: '#D8343B', edge: '#8E1C22', flesh: '#F26B72', photoBox: { x: 137, y: 28, w: 126, h: 168 } },
  mango: { form: 'round', fill: '#F2B33D', edge: '#C07A16', flesh: '#FFD25A', photoBox: { x: 136, y: 26, w: 128, h: 172 } },
  zucchini: { form: 'long', fill: '#5B8744', edge: '#2E4B22', flesh: '#E6EBD2', photoBox: { x: 52, y: 66, w: 296, h: 92 } },
  jalapeno: { form: 'long', fill: '#3F7A35', edge: '#24491E', flesh: '#A8CF8E', photoBox: { x: 58, y: 66, w: 284, h: 92 } },
  cilantro: { form: 'leafy', fill: '#5E8F45', edge: '#355E2A', flesh: '#84B568', photoBox: { x: 94, y: 39, w: 212, h: 146 } },
  shallot: { form: 'small', fill: '#C79A8B', edge: '#8A5A4B', flesh: '#EBD3DE', photoBox: { x: 144, y: 28, w: 112, h: 168 } },
  chive: { form: 'thin', fill: '#5C8E3F', edge: '#35592A', flesh: '#89BC68', photoBox: { x: 96, y: 60, w: 208, h: 104 } },
  papaya: { form: 'round', fill: '#9CBF6A', edge: '#5F8338', flesh: '#EEF4DE', photoBox: { x: 84, y: 38, w: 232, h: 148 } },
  celery: { form: 'long', fill: '#A8C77A', edge: '#6A8C45', flesh: '#D8E8BC', photoBox: { x: 64, y: 58, w: 272, h: 108 } },
  basil: { form: 'leafy', fill: '#4F8A3C', edge: '#2D5A22', flesh: '#78B364', photoBox: { x: 64, y: 44, w: 272, h: 136 } },
  scallion: { form: 'thin', fill: '#7FAF5A', edge: '#4B7A33', flesh: '#E8F2DA', photoBox: { x: 86, y: 60, w: 228, h: 104 } },
  lemon: { form: 'round', fill: '#F1D54A', edge: '#B89A16', flesh: '#FFF4A8', photoBox: { x: 96, y: 38, w: 208, h: 148 } },
  eggplant: { form: 'long', fill: '#5B3A5E', edge: '#36203A', flesh: '#EDE8DC', photoBox: { x: 52, y: 64, w: 296, h: 96 } },
  'bell-pepper': { form: 'round', fill: '#D7402B', edge: '#93261A', flesh: '#F06A56', photoBox: { x: 112, y: 26, w: 176, h: 172 } },
  avocado: { form: 'round', fill: '#5A7A35', edge: '#33481C', flesh: '#C7DC82', photoBox: { x: 135, y: 26, w: 130, h: 172 } },
  kiwi: { form: 'round', fill: '#8B6B3E', edge: '#5C4523', flesh: '#98C44E', photoBox: { x: 129, y: 26, w: 142, h: 172 } },
  cucumber: { form: 'long', fill: '#3E7A38', edge: '#214A1E', flesh: '#D8ECC4', photoBox: { x: 50, y: 64, w: 300, h: 96 } },
  orange: { form: 'round', fill: '#F08C1E', edge: '#B65B0A', flesh: '#FFA834', photoBox: { x: 112, y: 24, w: 176, h: 176 } },
  ginger: { form: 'long', fill: '#D4B07A', edge: '#967444', flesh: '#F4E4A8', photoBox: { x: 106, y: 58, w: 188, h: 108 } },
};

const BBOXES: Record<Form, BBox> = {
  round: { x0: 116, y0: 32, x1: 284, y1: 192, cx: 200, cy: 112 },
  small: { x0: 134, y0: 42, x1: 266, y1: 182, cx: 200, cy: 112 },
  long: { x0: 62, y0: 76, x1: 338, y1: 148, cx: 200, cy: 112 },
  thin: { x0: 56, y0: 84, x1: 344, y1: 140, cx: 200, cy: 112 },
  leafy: { x0: 74, y0: 54, x1: 326, y1: 170, cx: 200, cy: 112 },
};

export function produceImageSrc(shapeKey: IngredientShapeKey, half = false): string {
  if (half && HALF_PHOTO_KEYS.has(shapeKey)) {
    return `/produce/${shapeKey}-half.png`;
  }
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

const rectPoly = (x0: number, y0: number, x1: number, y1: number) =>
  `${x0.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x0.toFixed(1)},${y1.toFixed(1)}`;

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

function shift(l: Line, dx: number): Line {
  return { x1: l.x1 + dx, y1: l.y1, x2: l.x2 + dx, y2: l.y2 };
}

/** Returns [step0, step1, step2] guide line groups for a pattern. */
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
      // Twin-half continuous guides: Step 0 trim stem safely inside box, Step 1 center split,
      // Step 2 fan petals across the RIGHT twin half only (matching twin-half photo geometry!)
      const rx = 266;
      const ry = b.y1 - 8;
      return [
        [{ x1: b.x0 + 26, y1: b.y0 + 26, x2: b.x1 - 26, y2: b.y0 + 26 }],
        [{ x1: b.cx, y1: b.y0 + 18, x2: b.cx, y2: b.y1 - 4 }],
        radial(rx, ry, 128, 228, 312, 4),
      ];
    }
    case 'wedges': {
      // Twin-half continuous guides: Step 0 trim stem safely below top pills, Step 1 clean center split,
      // Step 2 two crisp radial wedge cuts on the RIGHT twin half (splitting it into 3 true wedges!)
      const rx = 266;
      const ry = b.y1 - 12;
      return [
        [{ x1: b.x0 + 26, y1: b.y0 + 26, x2: b.x1 - 26, y2: b.y0 + 26 }],
        [{ x1: b.cx, y1: b.y0 + 18, x2: b.cx, y2: b.y1 - 4 }],
        [
          { x1: rx, y1: ry, x2: rx - 30, y2: b.y0 + 22 },
          { x1: rx, y1: ry, x2: rx + 30, y2: b.y0 + 22 },
        ],
      ];
    }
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
    case 'hangetsu':
      return [[hAt(b, b.cy)], vLines(b, Math.max(s * 1.4, 16), b.x0 + 16, b.x1 - 16), vLines(b, Math.max(s * 1.2, 12), b.x0 + 14, b.x1 - 14)];
    case 'ichogiri':
      return [[hAt(b, b.cy), vAt(b, b.cx)], hLines(b, (b.y1 - b.y0) / 3, b.x0 + 12, b.x1 - 12), vLines(b, Math.max(s * 1.3, 14), b.x0 + 14, b.x1 - 14)];
    case 'tanzaku':
      return [trimEnds(b), hLines(b, 20, b.x0 + 14, b.x1 - 14), vLines(b, 26, b.x0 + 14, b.x1 - 14)];
    case 'pai-smash':
      return [trimEnds(b), [hAt(b, b.cy)], angled(b, 28, 52)];
    case 'supreme':
      return [[hAt(b, b.y0 + 16), hAt(b, b.y1 - 16)], [vAt(b, b.x0 + 16), vAt(b, b.x1 - 16)], radial(b.cx, b.cy, 155, 0, 315, 8)];
    case 'lozenge':
      return [trimEnds(b), hLines(b, 22, b.x0 + 10, b.x1 - 10), angled(b, 22, 48)];
    case 'hasselback':
      return [[hAt(b, b.y1 - 12)], vLines(b, 14, b.x0 + 12, b.x1 - 12), vLines(b, 10, b.x0 + 10, b.x1 - 10)];
    case 'pont-neuf':
      return [[hAt(b, b.y0 + 16), hAt(b, b.y1 - 16)], hLines(b, 24, b.x0 + 12, b.x1 - 12), vLines(b, 48, b.x0 + 12, b.x1 - 12)];
    case 'katsuramuki':
      return [trimEnds(b), [hAt(b, b.y0 + 18)], hLines(b, 14, b.x0 + 12, b.x1 - 12)];
    case 'tourne':
      return [
        trimEnds(b),
        [
          { x1: b.x0 + 18, y1: b.y0 + 8, x2: b.x1 - 18, y2: b.y0 + 22 },
          { x1: b.x0 + 18, y1: b.y1 - 8, x2: b.x1 - 18, y2: b.y1 - 22 },
        ],
        [
          { x1: b.x0 + 26, y1: b.y0 + 2, x2: b.x1 - 26, y2: b.y0 + 12 },
          { x1: b.x0 + 26, y1: b.y1 - 2, x2: b.x1 - 26, y2: b.y1 - 12 },
        ],
      ];
    default:
      return [trimEnds(b), vLines(b, s), []];
  }
}

/* ------------------------------------------------------------------ */
/*  Dynamic Piece Builder — physically separates produce at each step  */
/* ------------------------------------------------------------------ */

function buildDynamicPieces(
  shapeKey: IngredientShapeKey,
  pattern: CutPatternKey,
  step: number,
  pb: PhotoBox,
  spread: number,
  compact: boolean,
): DynamicPiece[] {
  const x0 = pb.x;
  const y0 = pb.y;
  const x1 = pb.x + pb.w;
  const y1 = pb.y + pb.h;
  const cx = x0 + pb.w / 2;
  const cy = y0 + pb.h / 2;
  const hasHalf = HALF_PHOTO_KEYS.has(shapeKey);
  const sp = compact ? spread * 0.72 : spread;

  // Step 0: Whole uncut produce intact on the cutting board
  if (step <= 0) {
    return [{ id: 'whole', points: rectPoly(x0 - 10, y0 - 10, x1 + 10, y1 + 10), tx: 0, ty: 0 }];
  }

  // Helper: consistent twin-half boxes centered cleanly at (134, 118) & (266, 118) so Step 1 -> 2 -> 3 never jumps!
  const twinBoxes = () => {
    const hw = Math.min(pb.w * 0.78, 108);
    const hh = Math.min(pb.h * 0.78, 134);
    const tcy = Math.max(cy, 116);
    const hy = tcy - hh / 2;
    const leftBox: PhotoBox = { x: 134 - hw / 2, y: hy, w: hw, h: hh };
    const rightBox: PhotoBox = { x: 266 - hw / 2, y: hy, w: hw, h: hh };
    return { leftBox, rightBox, tcy, hw, hh, hy };
  };

  // Helper: twin cut-open halves side-by-side showing real cross-section photo (e.g. halved onion!)
  const twinOpenHalves = (gapPx: number, tiltDeg: number): DynamicPiece[] => {
    const { leftBox, rightBox, tcy } = twinBoxes();
    return [
      {
        id: 'open-half-l',
        points: rectPoly(leftBox.x - 6, leftBox.y - 6, leftBox.x + leftBox.w + 6, leftBox.y + leftBox.h + 6),
        tx: -gapPx * sp * 0.55,
        ty: 0,
        rot: -tiltDeg * sp * 0.5,
        px: leftBox.x + leftBox.w / 2,
        py: tcy,
        useHalf: true,
        imgBox: leftBox,
      },
      {
        id: 'open-half-r',
        points: rectPoly(rightBox.x - 6, rightBox.y - 6, rightBox.x + rightBox.w + 6, rightBox.y + rightBox.h + 6),
        tx: gapPx * sp * 0.55,
        ty: 0,
        rot: tiltDeg * sp * 0.5,
        px: rightBox.x + rightBox.w / 2,
        py: tcy,
        useHalf: true,
        imgBox: rightBox,
        flipX: true,
      },
    ];
  };

  // Helper: split EACH twin half independently into N crisp root-anchored wedges (zero floating puzzle shards!)
  const twinHalfWedges = (wedgesPerHalf: number, fanDeg: number, fanPx: number, sliceRightOnly: boolean): DynamicPiece[] => {
    const { leftBox, rightBox, tcy } = twinBoxes();
    const out: DynamicPiece[] = [];
    const buildForHalf = (box: PhotoBox, side: 'l' | 'r', flipX: boolean, intact: boolean) => {
      const hcx = box.x + box.w / 2;
      const rootY = box.y + box.h - 10;
      if (intact) {
        out.push({
          id: `half-intact-${side}`,
          points: rectPoly(box.x - 6, box.y - 6, box.x + box.w + 6, box.y + box.h + 6),
          tx: (side === 'l' ? -4 : 4) * sp,
          ty: 0,
          rot: 0,
          px: hcx,
          py: tcy,
          useHalf: true,
          imgBox: box,
          flipX,
        });
        return;
      }
      const R = Math.max(box.w, box.h) * 1.45;
      // Cover the entire upper-to-lower silhouette fanning cleanly from the root base
      const aStart = 212;
      const aEnd = 328;
      const stepA = (aEnd - aStart) / wedgesPerHalf;
      const mid = (wedgesPerHalf - 1) / 2;
      const sideShift = side === 'l' ? -8 * sp : 8 * sp;
      for (let i = 0; i < wedgesPerHalf; i++) {
        const a0 = ((i === 0 ? 180 : aStart + i * stepA)) * (Math.PI / 180);
        const a1 = ((i === wedgesPerHalf - 1 ? 360 : aStart + (i + 1) * stepA)) * (Math.PI / 180);
        const aMid = (a0 + a1) / 2;
        const p1x = hcx + Math.cos(a0) * R;
        const p1y = rootY + Math.sin(a0) * R;
        const p2x = hcx + Math.cos(a1) * R;
        const p2y = rootY + Math.sin(a1) * R;
        const pmx = hcx + Math.cos(aMid) * (R * 1.25);
        const pmy = rootY + Math.sin(aMid) * (R * 1.25);
        // Bottom margin keeps root tuft attached nicely inside outer wedges
        const botY = box.y + box.h + 12;
        const pts = `${hcx.toFixed(1)},${botY.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${pmx.toFixed(1)},${pmy.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`;
        out.push({
          id: `hwedge-${side}-${i}`,
          points: pts,
          tx: sideShift + (i - mid) * fanPx * sp,
          ty: -Math.abs(i - mid) * 1.1 * sp,
          rot: (i - mid) * fanDeg * sp,
          px: hcx,
          py: rootY,
          useHalf: true,
          imgBox: box,
          flipX,
        });
      }
    };
    buildForHalf(leftBox, 'l', false, sliceRightOnly);
    buildForHalf(rightBox, 'r', true, false);
    return out;
  };

  // Helper: split one box vertically into left & right clipped halves
  const splitHalves = (gapPx: number, tiltDeg: number, useHalfPhoto: boolean, trimTop = false): DynamicPiece[] => {
    const topY = trimTop ? y0 + pb.h * 0.14 : y0 - 8;
    const out: DynamicPiece[] = [];
    if (trimTop) {
      out.push({
        id: 'scrap-top',
        points: rectPoly(x0 - 8, y0 - 8, x1 + 8, topY),
        tx: -8 * sp,
        ty: -14 * sp,
        rot: -10 * sp,
        px: cx,
        py: y0 + 10,
        opacity: 0.42,
        isScrap: true,
      });
    }
    out.push(
      {
        id: 'half-l',
        points: rectPoly(x0 - 8, topY, cx, y1 + 8),
        tx: -gapPx * sp,
        ty: 0,
        rot: -tiltDeg * sp,
        px: cx - pb.w * 0.25,
        py: cy,
        useHalf: useHalfPhoto,
      },
      {
        id: 'half-r',
        points: rectPoly(cx, topY, x1 + 8, y1 + 8),
        tx: gapPx * sp,
        ty: 0,
        rot: tiltDeg * sp,
        px: cx + pb.w * 0.25,
        py: cy,
        useHalf: useHalfPhoto,
      },
    );
    return out;
  };

  // Helper: trimmed ends detached + central body
  const trimmedBody = (endFrac = 0.11): { scraps: DynamicPiece[]; bx0: number; bx1: number } => {
    const bx0 = x0 + pb.w * endFrac;
    const bx1 = x1 - pb.w * endFrac;
    const scraps: DynamicPiece[] = [
      {
        id: 'scrap-l',
        points: rectPoly(x0 - 8, y0 - 8, bx0, y1 + 8),
        tx: -16 * sp,
        ty: -3 * sp,
        rot: -9 * sp,
        px: x0 + 10,
        py: cy,
        opacity: 0.36,
        isScrap: true,
      },
      {
        id: 'scrap-r',
        points: rectPoly(bx1, y0 - 8, x1 + 8, y1 + 8),
        tx: 16 * sp,
        ty: 3 * sp,
        rot: 9 * sp,
        px: x1 - 10,
        py: cy,
        opacity: 0.36,
        isScrap: true,
      },
    ];
    return { scraps, bx0, bx1 };
  };

  // Helper: 2D separated tile grid (for brunoise, dice-concasse, cheek-cube, mince-crush)
  const buildGrid = (
    gx0: number,
    gy0: number,
    gx1: number,
    gy1: number,
    cols: number,
    rows: number,
    gapX: number,
    gapY: number,
    useHalfPhoto: boolean,
    jitter = 0,
  ): DynamicPiece[] => {
    const out: DynamicPiece[] = [];
    const cw = (gx1 - gx0) / cols;
    const ch = (gy1 - gy0) / rows;
    const midC = (cols - 1) / 2;
    const midR = (rows - 1) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px0 = gx0 + c * cw;
        const py0 = gy0 + r * ch;
        const px1 = px0 + cw;
        const py1 = py0 + ch;
        const seed = ((r * 7 + c * 13) % 5) - 2;
        out.push({
          id: `tile-${r}-${c}`,
          points: rectPoly(px0, py0, px1, py1),
          tx: (c - midC) * gapX * sp + seed * jitter * 0.4 * sp,
          ty: (r - midR) * gapY * sp + (((c * 3 + r) % 3) - 1) * jitter * 0.4 * sp,
          rot: seed * jitter * sp,
          px: (px0 + px1) / 2,
          py: (py0 + py1) / 2,
          useHalf: useHalfPhoto,
        });
      }
    }
    return out;
  };

  // Helper: vertical slices spreading horizontally
  const buildVerticalSlices = (
    sx0: number,
    sx1: number,
    count: number,
    gap: number,
    useHalfPhoto: boolean,
    tilt = 0,
  ): DynamicPiece[] => {
    const out: DynamicPiece[] = [];
    const w = (sx1 - sx0) / count;
    const mid = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      const lx = sx0 + i * w;
      const rx = lx + w;
      out.push({
        id: `vslice-${i}`,
        points: rectPoly(lx, y0 - 8, rx, y1 + 8),
        tx: (i - mid) * gap * sp,
        ty: (i % 2 === 0 ? -1 : 1) * tilt * 0.5 * sp,
        rot: (i - mid) * tilt * 0.4 * sp,
        px: (lx + rx) / 2,
        py: cy,
        useHalf: useHalfPhoto,
      });
    }
    return out;
  };

  // Helper: horizontal planks/matchsticks spreading vertically
  const buildHorizontalSlices = (
    sx0: number,
    sx1: number,
    count: number,
    gap: number,
    useHalfPhoto: boolean,
  ): DynamicPiece[] => {
    const out: DynamicPiece[] = [];
    const h = pb.h / count;
    const mid = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      const ty0 = y0 + i * h;
      const ty1 = ty0 + h;
      out.push({
        id: `hslice-${i}`,
        points: rectPoly(sx0, ty0, sx1, ty1),
        tx: ((i % 2 === 0 ? -1 : 1) * 3) * sp,
        ty: (i - mid) * gap * sp,
        useHalf: useHalfPhoto,
      });
    }
    return out;
  };

  // Helper: slanted diagonal parallelogram slices (for bias)
  const buildBiasSlices = (sx0: number, sx1: number, count: number, gap: number): DynamicPiece[] => {
    const out: DynamicPiece[] = [];
    const w = (sx1 - sx0) / count;
    const skew = pb.h * 0.36;
    const mid = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      const lx = sx0 + i * w;
      const rx = lx + w;
      const pts = `${(lx + skew).toFixed(1)},${(y0 - 8).toFixed(1)} ${(rx + skew).toFixed(1)},${(y0 - 8).toFixed(1)} ${(rx - skew).toFixed(1)},${(y1 + 8).toFixed(1)} ${(lx - skew).toFixed(1)},${(y1 + 8).toFixed(1)}`;
      out.push({
        id: `bias-${i}`,
        points: pts,
        tx: (i - mid) * gap * sp,
        ty: (i - mid) * (gap * 0.14) * sp,
        rot: ((i % 2 === 0 ? 1 : -1) * 1.6) * sp,
        px: (lx + rx) / 2,
        py: cy,
      });
    }
    return out;
  };

  // Helper: alternating oblique trapezoidal chunks (authentic Japanese Rangiri!)
  const buildRangiriChunks = (sx0: number, sx1: number, count: number, gap: number): DynamicPiece[] => {
    const out: DynamicPiece[] = [];
    const w = (sx1 - sx0) / count;
    const slant = pb.h * 0.24;
    const mid = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      const lx = sx0 + i * w;
      const rx = lx + w;
      const lTop = i % 2 === 0 ? lx - slant : lx + slant;
      const lBot = i % 2 === 0 ? lx + slant : lx - slant;
      const rTop = (i + 1) % 2 === 0 ? rx - slant : rx + slant;
      const rBot = (i + 1) % 2 === 0 ? rx + slant : rx - slant;
      const pts = `${lTop.toFixed(1)},${(y0 - 8).toFixed(1)} ${rTop.toFixed(1)},${(y0 - 8).toFixed(1)} ${rBot.toFixed(1)},${(y1 + 8).toFixed(1)} ${lBot.toFixed(1)},${(y1 + 8).toFixed(1)}`;
      out.push({
        id: `rangiri-${i}`,
        points: pts,
        tx: (i - mid) * gap * sp,
        ty: (i % 2 === 0 ? -5.5 : 5.5) * sp,
        rot: (i % 2 === 0 ? -5 : 5) * sp,
        px: (lx + rx) / 2,
        py: cy,
      });
    }
    return out;
  };

  // Helper: radial wedge sectors fanning out from center (wedges)
  const buildWedges = (count: number, radiusPush: number, useHalfPhoto: boolean): DynamicPiece[] => {
    const out: DynamicPiece[] = [];
    const R = Math.max(pb.w, pb.h) * 0.85;
    for (let i = 0; i < count; i++) {
      const a0 = (-90 + (i * 360) / count) * (Math.PI / 180);
      const a1 = (-90 + ((i + 1) * 360) / count) * (Math.PI / 180);
      const aMid = (a0 + a1) / 2;
      const p1x = cx + Math.cos(a0) * R;
      const p1y = cy + Math.sin(a0) * R;
      const p2x = cx + Math.cos(a1) * R;
      const p2y = cy + Math.sin(a1) * R;
      // Add midpoint arc vertex so polygon covers corners generously
      const pmx = cx + Math.cos(aMid) * (R * 1.35);
      const pmy = cy + Math.sin(aMid) * (R * 1.35);
      const pts = `${cx.toFixed(1)},${cy.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${pmx.toFixed(1)},${pmy.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`;
      out.push({
        id: `wedge-${i}`,
        points: pts,
        tx: Math.cos(aMid) * radiusPush * sp,
        ty: Math.sin(aMid) * radiusPush * sp,
        useHalf: useHalfPhoto,
      });
    }
    return out;
  };

  // Helper: pole-to-pole radial petals pinned at root end (y1) & fanning wide at top!
  const buildPoleToPoleFan = (count: number, fanAngleDeg: number, useHalfPhoto: boolean): DynamicPiece[] => {
    const out: DynamicPiece[] = [];
    const rootX = cx;
    const rootY = y1 - 6;
    const R = Math.max(pb.w, pb.h) * 1.4;
    const startDeg = 195;
    const endDeg = 345;
    const stepDeg = (endDeg - startDeg) / count;
    const mid = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      const a0 = (startDeg + i * stepDeg) * (Math.PI / 180);
      const a1 = (startDeg + (i + 1) * stepDeg) * (Math.PI / 180);
      const aMid = (a0 + a1) / 2;
      const p1x = rootX + Math.cos(a0) * R;
      const p1y = rootY + Math.sin(a0) * R;
      const p2x = rootX + Math.cos(a1) * R;
      const p2y = rootY + Math.sin(a1) * R;
      const pmx = rootX + Math.cos(aMid) * (R * 1.2);
      const pmy = rootY + Math.sin(aMid) * (R * 1.2);
      const pts = `${rootX.toFixed(1)},${(rootY + 14).toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${pmx.toFixed(1)},${pmy.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`;
      out.push({
        id: `petal-${i}`,
        points: pts,
        tx: (i - mid) * 3.4 * sp,
        ty: -Math.abs(i - mid) * 0.6 * sp,
        rot: (i - mid) * fanAngleDeg * sp,
        px: rootX,
        py: rootY,
        useHalf: useHalfPhoto,
      });
    }
    return out;
  };

  // Dispatch by cut pattern & step (1 = halved/trimmed, 2 = primary cuts, 3 = target finish)
  switch (pattern) {
    case 'wedges':
      if (step === 1) return hasHalf ? twinOpenHalves(8, 0) : splitHalves(12, 2.5, false, true);
      if (step === 2) return hasHalf ? twinHalfWedges(3, 2.8, 3.2, true) : buildWedges(4, 10, false);
      return hasHalf ? twinHalfWedges(3, 5.2, 6.2, false) : buildWedges(6, 12, false);

    case 'pole-to-pole':
      if (step === 1) return hasHalf ? twinOpenHalves(8, 0) : splitHalves(12, 2.5, false, true);
      if (step === 2) return hasHalf ? twinHalfWedges(4, 2.2, 2.6, true) : buildPoleToPoleFan(5, 3.6, false);
      return hasHalf ? twinHalfWedges(4, 3.8, 4.6, false) : buildPoleToPoleFan(7, 4.4, false);

    case 'cross-section-sando':
      if (step === 1) return hasHalf ? twinOpenHalves(12, 2.5) : splitHalves(12, 2.5, false);
      if (step === 2) return hasHalf ? twinOpenHalves(18, 4.5) : splitHalves(18, 4.5, false);
      return hasHalf ? twinOpenHalves(22, 5) : splitHalves(22, 5, false);

    case 'cheek-cube':
      if (step === 1) return hasHalf ? twinOpenHalves(14, 3.5) : splitHalves(14, 3.5, false);
      if (step === 2) return buildVerticalSlices(x0, x1, 5, 6.5, hasHalf, 1.2);
      return buildGrid(x0, y0, x1, y1, 4, 4, 6.5, 6.5, hasHalf, 1.4);

    case 'brunoise':
    case 'dice-concasse': {
      if (hasHalf) {
        if (step === 1) return twinOpenHalves(12, 3);
        if (step === 2) return buildHorizontalSlices(x0, x1, 4, 6.5, true);
        return buildGrid(x0, y0, x1, y1, 5, 4, 6, 5.5, true, 1.5);
      }
      const { scraps, bx0, bx1 } = trimmedBody(0.11);
      if (step === 1) return [...scraps, ...buildHorizontalSlices(bx0, bx1, 3, 5, false)];
      if (step === 2) return [...scraps, ...buildHorizontalSlices(bx0, bx1, 4, 6.5, false)];
      return [...scraps, ...buildGrid(bx0, y0, bx1, y1, 6, 3, 5.5, 6, false, 1.6)];
    }

    case 'mince-crush':
      if (step === 1) return hasHalf ? twinOpenHalves(10, 3) : splitHalves(11, 4, false);
      if (step === 2) return buildGrid(x0, y0, x1, y1, 4, 3, 5.5, 5.5, hasHalf, 2.2);
      return buildGrid(x0, y0, x1, y1, 6, 4, 6, 6, hasHalf, 3.6);

    case 'julienne': {
      const { scraps, bx0, bx1 } = trimmedBody(0.11);
      if (step === 1) return [...scraps, ...buildHorizontalSlices(bx0, bx1, 3, 5.5, hasHalf)];
      if (step === 2) return [...scraps, ...buildHorizontalSlices(bx0, bx1, 5, 6.5, hasHalf)];
      return [...scraps, ...buildHorizontalSlices(bx0, bx1, 7, 7, hasHalf)];
    }

    case 'paysanne-rounds': {
      const { scraps, bx0, bx1 } = trimmedBody(0.11);
      if (step === 1) return [...scraps, ...buildVerticalSlices(bx0, bx1, 5, 5.5, hasHalf, 1.2)];
      if (step === 2) return [...scraps, ...buildVerticalSlices(bx0, bx1, 7, 6.2, hasHalf, 1.6)];
      return [...scraps, ...buildVerticalSlices(bx0, bx1, 9, 6.4, hasHalf, 2)];
    }

    case 'bias': {
      const { scraps, bx0, bx1 } = trimmedBody(0.1);
      if (step === 1) return [...scraps, ...buildBiasSlices(bx0, bx1, 4, 6.5)];
      if (step === 2) return [...scraps, ...buildBiasSlices(bx0, bx1, 6, 7.2)];
      return [...scraps, ...buildBiasSlices(bx0, bx1, 7, 7.8)];
    }

    case 'rangiri': {
      const { scraps, bx0, bx1 } = trimmedBody(0.1);
      if (step === 1) return [...scraps, ...buildRangiriChunks(bx0, bx1, 4, 7.5)];
      if (step === 2) return [...scraps, ...buildRangiriChunks(bx0, bx1, 5, 8.5)];
      return [...scraps, ...buildRangiriChunks(bx0, bx1, 6, 9.2)];
    }

    case 'chiffonade':
      if (step === 1) return buildHorizontalSlices(x0, x1, 2, 5, false);
      if (step === 2) return buildVerticalSlices(x0, x1, 6, 5.5, false, 1.5);
      return buildVerticalSlices(x0, x1, 9, 6, false, 2.2);

    case 'sengiri':
      if (step === 1) return splitHalves(12, 3, false);
      if (step === 2) return buildVerticalSlices(x0, x1, 6, 5.5, false, 1.4);
      return buildVerticalSlices(x0, x1, 10, 5.4, false, 1.8);

    case 'papaya-shred':
      if (step === 1) return splitHalves(12, 3, false);
      if (step === 2) return buildVerticalSlices(x0, x1, 6, 6, false, 1.6);
      return buildHorizontalSlices(x0, x1, 7, 6.5, false);

    case 'hangetsu': {
      // Lengthwise split into flat-bottomed half-moons, then cross-sliced!
      const { scraps, bx0, bx1 } = trimmedBody(0.09);
      if (step === 1) return [...scraps, ...buildHorizontalSlices(bx0, bx1, 2, 11, false)];
      const cols = step === 2 ? 6 : 8;
      const w = (bx1 - bx0) / cols;
      const mid = (cols - 1) / 2;
      const moons: DynamicPiece[] = [];
      for (let i = 0; i < cols; i++) {
        const lx = bx0 + i * w;
        const rx = lx + w;
        moons.push({
          id: `hm-top-${i}`,
          points: rectPoly(lx, y0 - 6, rx, cy),
          tx: (i - mid) * 5.8 * sp,
          ty: -6 * sp,
          rot: (i - mid) * 0.9 * sp,
          px: (lx + rx) / 2,
          py: cy - pb.h * 0.25,
        });
        moons.push({
          id: `hm-bot-${i}`,
          points: rectPoly(lx, cy, rx, y1 + 6),
          tx: (i - mid) * 5.8 * sp,
          ty: 6 * sp,
          rot: -(i - mid) * 0.9 * sp,
          px: (lx + rx) / 2,
          py: cy + pb.h * 0.25,
        });
      }
      return [...scraps, ...moons];
    }

    case 'ichogiri': {
      // Quartered lengthwise into 4 quadrants, then cross-sliced into ginkgo quarter-rounds!
      const { scraps, bx0, bx1 } = trimmedBody(0.09);
      if (step === 1) return [...scraps, ...buildHorizontalSlices(bx0, bx1, 4, 5.5, false)];
      return [...scraps, ...buildGrid(bx0, y0, bx1, y1, step === 2 ? 5 : 7, 3, 5.5, 6.2, false, 1.4)];
    }

    case 'tanzaku': {
      // Rectangular flat wish-strips (2 rows x 6 crisp domino tiles)
      const { scraps, bx0, bx1 } = trimmedBody(0.1);
      if (step === 1) return [...scraps, ...buildHorizontalSlices(bx0, bx1, 2, 7.5, false)];
      if (step === 2) return [...scraps, ...buildGrid(bx0, y0, bx1, y1, 4, 2, 7.5, 7, false, 0.6)];
      return [...scraps, ...buildGrid(bx0, y0, bx1, y1, 6, 3, 6.5, 6.8, false, 0.9)];
    }

    case 'pai-smash': {
      // Controlled flat-blade smash fracturing produce into craggy angled polygons!
      const { scraps, bx0, bx1 } = trimmedBody(0.08);
      if (step === 1) {
        return [
          ...scraps,
          { id: 'crack-top', points: rectPoly(bx0, y0 - 6, bx1, cy), tx: -3 * sp, ty: -8 * sp, rot: -2.2 * sp, px: cx, py: cy },
          { id: 'crack-bot', points: rectPoly(bx0, cy, bx1, y1 + 6), tx: 3 * sp, ty: 8 * sp, rot: 2.2 * sp, px: cx, py: cy },
        ];
      }
      const cols = step === 2 ? 4 : 6;
      const w = (bx1 - bx0) / cols;
      const mid = (cols - 1) / 2;
      const chunks: DynamicPiece[] = [];
      for (let i = 0; i < cols; i++) {
        const lx = bx0 + i * w;
        const rx = lx + w;
        const jag = (i % 2 === 0 ? 1 : -1) * 9;
        const topPts = `${lx.toFixed(1)},${(y0 - 6).toFixed(1)} ${rx.toFixed(1)},${(y0 - 6).toFixed(1)} ${(rx + jag).toFixed(1)},${cy.toFixed(1)} ${(lx - jag).toFixed(1)},${cy.toFixed(1)}`;
        const botPts = `${(lx - jag).toFixed(1)},${cy.toFixed(1)} ${(rx + jag).toFixed(1)},${cy.toFixed(1)} ${rx.toFixed(1)},${(y1 + 6).toFixed(1)} ${lx.toFixed(1)},${(y1 + 6).toFixed(1)}`;
        chunks.push({
          id: `smash-t-${i}`,
          points: topPts,
          tx: (i - mid) * 7.2 * sp,
          ty: (-8 - (i % 2) * 3) * sp,
          rot: (i % 2 === 0 ? -7 : 6) * sp,
          px: (lx + rx) / 2,
          py: cy - 16,
        });
        chunks.push({
          id: `smash-b-${i}`,
          points: botPts,
          tx: (i - mid) * 7.2 * sp,
          ty: (8 + ((i + 1) % 2) * 3) * sp,
          rot: (i % 2 === 0 ? 6 : -8) * sp,
          px: (lx + rx) / 2,
          py: cy + 16,
        });
      }
      return [...scraps, ...chunks];
    }

    case 'supreme': {
      // Poles trimmed -> peeled citrus cross-section -> radial membrane-free crescents fanning cleanly!
      if (step === 1) {
        return [
          { id: 'pole-t', points: rectPoly(x0 - 6, y0 - 6, x1 + 6, y0 + pb.h * 0.14), tx: 0, ty: -14 * sp, opacity: 0.36, isScrap: true },
          { id: 'pole-b', points: rectPoly(x0 - 6, y1 - pb.h * 0.14, x1 + 6, y1 + 6), tx: 0, ty: 14 * sp, opacity: 0.36, isScrap: true },
          { id: 'peeled-body', points: rectPoly(x0 - 6, y0 + pb.h * 0.14, x1 + 6, y1 - pb.h * 0.14), tx: 0, ty: 0, useHalf: hasHalf },
        ];
      }
      return buildWedges(step === 2 ? 6 : 8, step === 2 ? 12 : 16, hasHalf);
    }

    case 'lozenge': {
      // Parallel strips -> 45-degree diamond rhombus tiles!
      if (step === 1) return buildHorizontalSlices(x0, x1, 4, 5.5, hasHalf);
      const rows = 3;
      const cols = step === 2 ? 4 : 5;
      const rh = pb.h / rows;
      const cw = pb.w / cols;
      const skew = rh * 0.45;
      const midR = (rows - 1) / 2;
      const midC = (cols - 1) / 2;
      const diamonds: DynamicPiece[] = [];
      for (let r = 0; r < rows; r++) {
        const ty0 = y0 + r * rh;
        const ty1 = ty0 + rh;
        for (let c = 0; c < cols; c++) {
          const lx = x0 + c * cw;
          const rx = lx + cw;
          const pts = `${(lx + skew).toFixed(1)},${ty0.toFixed(1)} ${(rx + skew).toFixed(1)},${ty0.toFixed(1)} ${(rx - skew).toFixed(1)},${ty1.toFixed(1)} ${(lx - skew).toFixed(1)},${ty1.toFixed(1)}`;
          diamonds.push({
            id: `loz-${r}-${c}`,
            points: pts,
            tx: (c - midC) * 7.2 * sp + (r - midR) * 2.5 * sp,
            ty: (r - midR) * 7.2 * sp,
            useHalf: hasHalf,
          });
        }
      }
      return diamonds;
    }

    case 'hasselback': {
      // Accordion slices hinged tightly at bottom edge (py = y1) while fanning dramatically open at top!
      const slices = step === 1 ? 6 : step === 2 ? 9 : 11;
      const w = pb.w / slices;
      const mid = (slices - 1) / 2;
      const fins: DynamicPiece[] = [];
      for (let i = 0; i < slices; i++) {
        const lx = x0 + i * w;
        const rx = lx + w;
        const fanDeg = (i - mid) * (step === 1 ? 1.8 : step === 2 ? 2.8 : 3.6) * sp;
        fins.push({
          id: `hb-${i}`,
          points: rectPoly(lx, y0 - 8, rx, y1 + 8),
          tx: (i - mid) * (step === 1 ? 1.6 : 2.8) * sp,
          ty: -Math.abs(i - mid) * 0.4 * sp,
          rot: fanDeg,
          px: (lx + rx) / 2,
          py: y1 - 8,
        });
      }
      return fins;
    }

    case 'pont-neuf': {
      // Square brick trimming off top/bottom rounded peels -> bold thick 20 mm batons!
      const topTrim = y0 + pb.h * 0.14;
      const botTrim = y1 - pb.h * 0.14;
      const trimScraps: DynamicPiece[] = [
        { id: 'pn-t', points: rectPoly(x0 - 8, y0 - 8, x1 + 8, topTrim), tx: 0, ty: -14 * sp, opacity: 0.36, isScrap: true },
        { id: 'pn-b', points: rectPoly(x0 - 8, botTrim, x1 + 8, y1 + 8), tx: 0, ty: 14 * sp, opacity: 0.36, isScrap: true },
      ];
      const count = step === 1 ? 2 : step === 2 ? 3 : 4;
      const bh = (botTrim - topTrim) / count;
      const mid = (count - 1) / 2;
      const batons: DynamicPiece[] = [];
      for (let i = 0; i < count; i++) {
        const by0 = topTrim + i * bh;
        const by1 = by0 + bh;
        batons.push({
          id: `pn-${i}`,
          points: rectPoly(x0 + 8, by0, x1 - 8, by1),
          tx: ((i % 2 === 0 ? -1 : 1) * 3) * sp,
          ty: (i - mid) * 7.5 * sp,
        });
      }
      return [...trimScraps, ...batons];
    }

    case 'katsuramuki': {
      // Continuous paper-thin rotary peel ribbons unrolling smoothly downward/across!
      const { scraps, bx0, bx1 } = trimmedBody(0.1);
      const bands = step === 1 ? 3 : step === 2 ? 5 : 7;
      const bh = pb.h / bands;
      const sheets: DynamicPiece[] = [];
      for (let i = 0; i < bands; i++) {
        const sy0 = y0 + i * bh;
        const sy1 = sy0 + bh;
        sheets.push({
          id: `katsu-${i}`,
          points: rectPoly(bx0, sy0, bx1, sy1),
          tx: i * 4.2 * sp - (bands * 2) * sp,
          ty: (i - (bands - 1) / 2) * 7.5 * sp,
          rot: (i - (bands - 1) / 2) * 1.1 * sp,
          px: cx,
          py: (sy0 + sy1) / 2,
          opacity: i === 0 ? 1 : 0.94,
        });
      }
      return [...scraps, ...sheets];
    }

    case 'tourne': {
      // Escoffier 7-sided sculpted barrel: curved outer trimmings peel away leaving a sleek faceted football!
      const { scraps, bx0, bx1 } = trimmedBody(0.14);
      const midTop = y0 + pb.h * 0.22;
      const midBot = y1 - pb.h * 0.22;
      const peelPush = step === 1 ? 7 : step === 2 ? 12 : 16;
      const facets: DynamicPiece[] = [
        {
          id: 'tourne-shave-top',
          points: `${bx0.toFixed(1)},${(y0 - 6).toFixed(1)} ${bx1.toFixed(1)},${(y0 - 6).toFixed(1)} ${bx1.toFixed(1)},${midTop.toFixed(1)} ${bx0.toFixed(1)},${midTop.toFixed(1)}`,
          tx: 0,
          ty: -peelPush * sp,
          rot: -3 * sp,
          px: cx,
          py: midTop,
          opacity: step === 1 ? 0.65 : 0.34,
          isScrap: true,
        },
        {
          id: 'tourne-shave-bot',
          points: `${bx0.toFixed(1)},${midBot.toFixed(1)} ${bx1.toFixed(1)},${midBot.toFixed(1)} ${bx1.toFixed(1)},${(y1 + 6).toFixed(1)} ${bx0.toFixed(1)},${(y1 + 6).toFixed(1)}`,
          tx: 0,
          ty: peelPush * sp,
          rot: 3 * sp,
          px: cx,
          py: midBot,
          opacity: step === 1 ? 0.65 : 0.34,
          isScrap: true,
        },
        {
          id: 'tourne-barrel',
          points: `${(bx0 + 12).toFixed(1)},${midTop.toFixed(1)} ${(bx1 - 12).toFixed(1)},${midTop.toFixed(1)} ${bx1.toFixed(1)},${cy.toFixed(1)} ${(bx1 - 12).toFixed(1)},${midBot.toFixed(1)} ${(bx0 + 12).toFixed(1)},${midBot.toFixed(1)} ${bx0.toFixed(1)},${cy.toFixed(1)}`,
          tx: 0,
          ty: 0,
        },
      ];
      return [...scraps, ...facets];
    }

    default:
      return splitHalves(12, 3, hasHalf);
  }
}

export const shapeFill = (k: IngredientShapeKey) => (SHAPES[k] ?? SHAPES.onion).fill;

export function parseMm(targetMm: string): number {
  const m = targetMm.match(/\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : 5;
}

const clampNum = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function polygonCenter(pts: string, fallback: { x: number; y: number }): { x: number; y: number } {
  const pairs = pts.trim().split(/\s+/);
  let sx = 0;
  let sy = 0;
  let n = 0;
  for (const pair of pairs) {
    const [xs, ys] = pair.split(',');
    const x = Number(xs);
    const y = Number(ys);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      sx += x;
      sy += y;
      n += 1;
    }
  }
  return n > 0 ? { x: sx / n, y: sy / n } : fallback;
}

interface GroundedRig {
  kx: number;
  ky: number;
  knifeDeg: number;
  hx: number;
  hy: number;
  handDeg: number;
  handFlip: boolean;
  showHand: boolean;
  isParked: boolean;
  lead: Line | null;
}

/**
 * Computes decoupled, viewport-clamped, anatomically grounded knife & guide-hand
 * coordinates inside the 400x264 cutting board so:
 *  - The knife handle always stays in the ergonomic lower-right quadrant (never upside-down or over the ruler)
 *  - The claw hand always rests physically ON the intact produce body (never floating over empty maple)
 *  - On step >= 3 (finished), the knife parks neatly along the right rail while the hand clears out of view
 */
function computeGroundedRig(
  current: Line[],
  pb: PhotoBox,
  step: number,
  motionFamily: MotionFamily,
): GroundedRig {
  const pbCx = pb.x + pb.w / 2;
  const pbCy = pb.y + pb.h / 2;

  if (step >= 3 || current.length === 0) {
    return {
      kx: 346,
      ky: 112,
      knifeDeg: 0,
      hx: pbCx - 24,
      hy: pbCy,
      handDeg: 0,
      handFlip: false,
      showHand: false,
      isParked: true,
      lead: null,
    };
  }

  const lead = current[Math.floor(current.length / 2)];
  let dx = lead.x2 - lead.x1;
  let dy = lead.y2 - lead.y1;
  const len = Math.hypot(dx, dy) || 1;
  let ux = dx / len;
  let uy = dy / len;

  // Orient blade vector away from cook (uy <= 0); horizontal lines slice right-to-left (ux = -1)
  if (Math.abs(uy) < 0.14) {
    ux = -1;
    uy = 0;
  } else if (uy > 0) {
    ux = -ux;
    uy = -uy;
  }

  const rawDeg = (Math.atan2(ux, -uy) * 180) / Math.PI;
  const knifeDeg = clampNum(rawDeg, -72, 22);
  const rad = (knifeDeg * Math.PI) / 180;

  // Anchor cutting belly onto the active cut line (use real line midpoint so Step 2 stays on RIGHT twin half!)
  const midX = (lead.x1 + lead.x2) / 2;
  const midY = (lead.y1 + lead.y2) / 2;
  const padY = Math.min(18, pb.h * 0.18);
  let kx = clampNum(midX, 58, 342);
  let ky = clampNum(midY, Math.max(68, pb.y + padY), Math.min(162, pb.y + pb.h - padY));

  // Guard blade tip (-50 along blade) and handle butt (+58 along handle) strictly below y=48 pills & above y=212 ruler
  const tipX = kx + 48 * Math.sin(rad);
  const tipY = ky - 48 * Math.cos(rad);
  const buttX = kx - 58 * Math.sin(rad);
  const buttY = ky + 58 * Math.cos(rad);

  if (tipY < 48) ky += 48 - tipY;
  if (buttY > 208) ky -= buttY - 208;
  if (tipX < 28) kx += 28 - tipX;
  if (buttX > 372) kx -= buttX - 372;
  kx = clampNum(kx, 58, 342);
  ky = clampNum(ky, 68, 158);

  // Minimalist Safe-Grip reticle anchor: always placed calmly INSIDE the intact produce body,
  // well below the top pills (y >= 68) and cleanly separated from the active blade line!
  let hx: number;
  let hy: number;
  const handDeg = 0;
  const handFlip = false;

  if (motionFamily === 'flat-smash') {
    hx = clampNum(kx + 18 * Math.cos(rad), 64, 336);
    hy = clampNum(ky + 14 * Math.sin(rad), 74, 178);
  } else if (knifeDeg < -50) {
    // Near-horizontal stem trim (Step 0): place Safe-Grip reticle cleanly ON the onion belly below the cut!
    hx = clampNum(pbCx, 72, 328);
    hy = clampNum(ky + 46, 108, 176);
  } else if (kx > 232) {
    // Active cut on RIGHT twin half (Step 2 wedges / pole-to-pole): anchor calmly on intact LEFT half!
    hx = 134;
    hy = clampNum(pbCy + 8, 96, 168);
  } else if (kx < pb.x + pb.w * 0.3) {
    // Far-left trim cut: anchor on the sturdy right side of the produce body
    hx = clampNum(kx + 48, 72, 328);
    hy = clampNum(ky + 6, 86, 172);
  } else {
    // Centered split (Step 1): anchor calmly on the intact left half well clear of the vertical blade
    hx = clampNum(kx - 52, 72, 328);
    hy = clampNum(ky + 6, 86, 172);
  }

  return { kx, ky, knifeDeg, hx, hy, handDeg, handFlip, showHand: true, isParked: false, lead };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface CuttingBoardProps {
  shapeKey: IngredientShapeKey;
  patternKey: CutPatternKey;
  /** 0 = whole/trim, 1 = halved/primary, 2 = cross/sliced, 3 = finished */
  step: number;
  targetMm: string;
  bladeAngleDeg?: number;
  /** Recommended knife label from dish/technique data (selects authentic blade silhouette) */
  knife?: string;
  showGuides?: boolean;
  showGrid?: boolean;
  compact?: boolean;
  label?: string;
  leftHanded?: boolean;
  viewStyle?: 'photo' | 'blueprint';
  /** Dynamic piece separation multiplier (0 = tight together, 1 = cleanly separated) */
  spread?: number;
  /** Enable slow cut-and-sort choreography (defaults to true on full boards, false on compact cards) */
  animateCut?: boolean;
  /** Slow-motion 0.5x cadence for calm visual learning */
  speed?: 'normal' | 'slow';
  /** Show subtle wood-etched SCRAPS & READY board staging areas and sort pieces into them */
  showZones?: boolean;
  /** Increment to explicitly replay the cut-and-sort animation without remounting the board */
  animNonce?: number;
  /** Optional click handler so tapping the full board replays or advances the cut */
  onBoardClick?: () => void;
}

export function CuttingBoardSVG({
  shapeKey,
  patternKey,
  step,
  targetMm,
  bladeAngleDeg = 90,
  knife,
  showGuides = true,
  showGrid = false,
  compact = false,
  label,
  leftHanded = false,
  viewStyle = 'photo',
  spread = 1,
  animateCut,
  speed = 'normal',
  showZones,
  animNonce = 0,
  onBoardClick,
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
  const doAnimate = animateCut ?? !compact;
  const doZones = showZones ?? !compact;
  const durScale = speed === 'slow' ? 1.85 : 1;

  const knifeType = resolveKnifeType(knife, patternKey);
  const knifeLabel = resolveKnifeLabel(knifeType, patternKey);
  const motionFamily = resolveMotionFamily(patternKey);

  const photoBox = shape.photoBox;
  // Build canonical spread=1 base geometry so scrubbing the slider applies a clean delta without re-triggering animations
  const pieces = isPhoto ? buildDynamicPieces(shapeKey, patternKey, step, photoBox, 1, compact) : [];
  const hasScraps = pieces.some((p) => p.isScrap);

  const rig = computeGroundedRig(current, photoBox, step, motionFamily);

  const clipId = `clip-${uid}`;
  const gridId = `grid-${uid}`;
  const grainId = `grain-${uid}`;
  const woodGradId = `wood-${uid}`;
  const shadowId = `shadow-${uid}`;
  const bladeGradId = `blade-${uid}`;
  const handleGradId = `hdl-${uid}`;
  const woodLiteGradId = `wlt-${uid}`;
  const brassGradId = `brs-${uid}`;
  const walnutFrameGradId = `wfr-${uid}`;
  const photoClipId = `pclip-${uid}`;

  // @es:upd:step-cut-crossfade preserve previous step state during blade pass t=261230-0814Z s=001
  const prevStepRef = useRef<number>(step);
  const prevKeyRef = useRef<string>(`${shapeKey}:${patternKey}`);
  const prevNonceRef = useRef<number>(animNonce);
  const [ghostStep, setGhostStep] = useState<number | null>(null);
  const [activeCutSeq, setActiveCutSeq] = useState<number>(0);

  useEffect(() => {
    const comboKey = `${shapeKey}:${patternKey}`;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const sameCombo = prevKeyRef.current === comboKey;
    const stepChanged = prevStepRef.current !== step;
    const nonceChanged = prevNonceRef.current !== animNonce;

    let clearId: number | undefined;
    if (doAnimate && !compact && isPhoto && !reduced && ((sameCombo && stepChanged && step >= 1) || (nonceChanged && step >= 1))) {
      const fromStep = sameCombo && stepChanged ? prevStepRef.current : Math.max(0, step - 1);
      setGhostStep(fromStep);
      setActiveCutSeq((n) => n + 1);
      clearId = window.setTimeout(() => setGhostStep(null), Math.round(1450 * durScale));
    } else if (!sameCombo || step === 0) {
      setGhostStep(null);
    }

    prevStepRef.current = step;
    prevKeyRef.current = comboKey;
    prevNonceRef.current = animNonce;

    return () => {
      if (clearId !== undefined) window.clearTimeout(clearId);
    };
  }, [step, animNonce, shapeKey, patternKey, doAnimate, compact, isPhoto, durScale]);

  const ghostPieces =
    ghostStep !== null && isPhoto && !compact
      ? buildDynamicPieces(shapeKey, patternKey, ghostStep, photoBox, 1, compact)
      : [];

  // Sequential active cut lines (up to 3 kerf sweeps so multi-slice steps read unmistakably!)
  const sweepLines: Line[] = (() => {
    if (!current.length) return [];
    if (current.length <= 3) return current;
    const mid = Math.floor(current.length / 2);
    return [current[0], current[mid], current[current.length - 1]];
  })();

  const showRootAnchor =
    !compact && (shapeKey === 'onion' || shapeKey === 'shallot') && (patternKey === 'pole-to-pole' || patternKey === 'wedges');

  const isHalvedCross =
    HALF_PHOTO_KEYS.has(shapeKey) &&
    (patternKey === 'wedges' ||
      patternKey === 'pole-to-pole' ||
      patternKey === 'cross-section-sando' ||
      patternKey === 'cheek-cube');

  const stageWord =
    step === 0
      ? 'Trim'
      : step === 1
        ? isHalvedCross
          ? 'Halved'
          : 'Step 2 / 4'
        : step === 2
          ? 'Slice · 3 / 4'
          : `${mm} mm · ${sizeAnalogy(mm)}`;

  const angleKnifeText = `${bladeAngleDeg}° · ${knifeLabel}`;
  const anglePillW = Math.max(104, Math.min(156, Math.round(44 + angleKnifeText.length * 6.5)));
  const stagePillW = Math.max(82, Math.min(162, Math.round((finished ? 40 : 34) + stageWord.length * 6.6)));
  const stagePillX = 382 - stagePillW;

  // Precompute piece centroids, blade-crossing release delays, and SCRAPS / READY staging coordinates
  const usableFallback = { x: photoBox.x + photoBox.w / 2, y: photoBox.y + photoBox.h / 2 };
  let scrapCursor = 0;
  const enrichedPieces = pieces.map((p, idx) => {
    const center = polygonCenter(p.points, usableFallback);
    // Normalize crossing order (0..1) along the primary produce dimension so slices release sequentially behind the blade
    const normX = clampNum((center.x - photoBox.x) / Math.max(photoBox.w, 1), 0, 1);
    const normY = clampNum((center.y - photoBox.y) / Math.max(photoBox.h, 1), 0, 1);
    const cutT =
      motionFamily === 'halve-fan' || motionFamily === 'flat-smash'
        ? Math.abs(normX - 0.5) * 1.4
        : motionFamily === 'peel-carve'
          ? normY
          : normX;

    let toTx = p.tx;
    let toTy = p.ty;
    let toRot = p.rot ?? 0;
    let toOpacity = p.opacity ?? 1;

    // Respective Staging Areas when zones are enabled on full interactive boards:
    //  - Trimmed scraps glide neatly up into the top-left SCRAPS tray
    //  - Finished usable pieces settle cleanly into the center-right READY bench
    if (doZones && !compact && step >= 1) {
      if (p.isScrap) {
        const slot = scrapCursor++;
        const targetX = 46 + (slot % 2) * 28;
        const targetY = 66 + Math.floor(slot / 2) * 16;
        toTx = clampNum(targetX - center.x, -310, 120);
        toTy = clampNum(targetY - center.y, -90, 60);
        toRot = (slot % 2 === 0 ? -12 : 11);
        toOpacity = 0.48;
      } else if (finished) {
        // Nudge finished ready pile cleanly center-right when scraps occupy top-left
        const readyShiftX = hasScraps ? 14 : 0;
        const safeMaxShiftY = 196 - (center.y + p.ty);
        const safeMinShiftY = 54 - (center.y + p.ty);
        toTx = p.tx + readyShiftX;
        toTy = p.ty + clampNum(0, safeMinShiftY, safeMaxShiftY);
      }
    }

    // @es:upd:opt1-oob-clamp clamp spread=1.4 pieces inside board safe band t=261230-0728Z s=001
    const spreadDelta = spread - 1;
    const rawSpreadTx = p.isScrap && doZones && !compact ? 0 : p.tx * spreadDelta;
    const rawSpreadTy = p.isScrap && doZones && !compact ? 0 : p.ty * spreadDelta;
    const spreadRot = p.isScrap && doZones && !compact ? 0 : (p.rot ?? 0) * spreadDelta;

    let spreadTx = rawSpreadTx;
    let spreadTy = rawSpreadTy;
    if (!compact && !p.isScrap) {
      const maxYBound = showRootAnchor ? 188 : 202;
      const finalX = center.x + toTx + rawSpreadTx;
      const finalY = center.y + toTy + rawSpreadTy;
      spreadTx = clampNum(finalX, 24, 376) - (center.x + toTx);
      spreadTy = clampNum(finalY, 52, maxYBound) - (center.y + toTy);
    }

    const delayMs = doAnimate && step >= 1
      ? Math.round((260 + cutT * 620 + (p.isScrap ? 120 : 0)) * durScale)
      : 0;
    const glideMs = Math.round((1080 + Math.min(idx * 24, 220)) * durScale);

    return {
      ...p,
      center,
      toTx,
      toTy,
      toRot,
      toOpacity,
      spreadTx,
      spreadTy,
      spreadRot,
      delayMs,
      glideMs,
    };
  });

  return (
    <svg
      className={`board-svg${compact ? ' is-compact' : ''}${isPhoto ? ' is-photo' : ' is-blueprint'}${doAnimate ? ' is-animated' : ''}${speed === 'slow' ? ' is-slow' : ''}${onBoardClick ? ' is-clickable' : ''}`}
      viewBox={compact ? '36 16 328 196' : '0 0 400 264'}
      role={onBoardClick ? 'button' : 'img'}
      tabIndex={onBoardClick ? 0 : undefined}
      onClick={onBoardClick}
      onKeyDown={
        onBoardClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onBoardClick();
              }
            }
          : undefined
      }
      aria-label={label ?? `Cutting board tutorial: ${shapeKey} ${patternKey} cut with ${knifeLabel}, step ${step + 1} of 4`}
      style={{ '--dur-scale': durScale } as CSSProperties}
    >
      <defs>
        <clipPath id={clipId}>
          <ShapeOutline form={shape.form} />
        </clipPath>
        <clipPath id={photoClipId}>
          <rect x={photoBox.x - 16} y={photoBox.y - 16} width={photoBox.w + 32} height={photoBox.h + 32} rx="8" />
        </clipPath>
        {pieces.map((p) => (
          <clipPath key={`cp-${p.id}`} id={`pc-${uid}-${p.id}`}>
            <polygon points={p.points} />
          </clipPath>
        ))}
        {ghostPieces.map((p) => (
          <clipPath key={`gcp-${p.id}`} id={`gpc-${uid}-${p.id}`}>
            <polygon points={p.points} />
          </clipPath>
        ))}
        <linearGradient id={walnutFrameGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#352820" />
          <stop offset="50%" stopColor="#231A14" />
          <stop offset="100%" stopColor="#17110D" />
        </linearGradient>
        <linearGradient id={woodGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F1E4CD" />
          <stop offset="35%" stopColor="#E9D6B8" />
          <stop offset="72%" stopColor="#E2CAA5" />
          <stop offset="100%" stopColor="#D8BC93" />
        </linearGradient>
        <linearGradient id={bladeGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FAFBFB" />
          <stop offset="18%" stopColor="#E3E7EA" />
          <stop offset="55%" stopColor="#C1CAD1" />
          <stop offset="88%" stopColor="#94A0A8" />
          <stop offset="100%" stopColor="#727E87" />
        </linearGradient>
        <linearGradient id={handleGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4F3524" />
          <stop offset="48%" stopColor="#312016" />
          <stop offset="100%" stopColor="#1D120C" />
        </linearGradient>
        <linearGradient id={woodLiteGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E6D2B2" />
          <stop offset="55%" stopColor="#D1B288" />
          <stop offset="100%" stopColor="#B18E62" />
        </linearGradient>
        <linearGradient id={brassGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4D38C" />
          <stop offset="50%" stopColor="#C99733" />
          <stop offset="100%" stopColor="#8E6419" />
        </linearGradient>
        <filter id={shadowId} x="-22%" y="-22%" width="144%" height="148%">
          <feDropShadow dx="0" dy="4.5" stdDeviation="3.5" floodColor="#4E351B" floodOpacity="0.28" />
        </filter>
        <pattern id={gridId} width={PX_PER_MM * 10} height={PX_PER_MM * 10} patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#7A5A36" strokeOpacity="0.32" strokeWidth="0.8" />
          {range(4, 40, 4).map((v) => (
            <path key={v} d={`M${v} 0V40M0 ${v}H40`} stroke="#7A5A36" strokeOpacity="0.1" strokeWidth="0.5" />
          ))}
        </pattern>
        <pattern id={grainId} width="400" height="44" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0.5" x2="400" y2="0.5" stroke="#BA9B72" strokeOpacity="0.26" strokeWidth="1" />
          <path d="M0 11 C85 6 155 16 245 10 S350 15 400 9" fill="none" stroke="#BE9F76" strokeOpacity="0.34" strokeWidth="1.1" />
          <path d="M0 28 C110 33 190 22 290 29 S365 24 400 28" fill="none" stroke="#C9AE87" strokeOpacity="0.28" strokeWidth="0.9" />
        </pattern>
      </defs>

      {/* Heirloom Jazz Studio Butcher Block: Laminated Maple × Brass Inlay (outer espresso bezel owned by .board-frame) */}
      {!compact && (
        <rect x="0" y="0" width="400" height="264" fill={`url(#${walnutFrameGradId})`} />
      )}
      <rect
        x={compact ? 4 : 8}
        y={compact ? 4 : 8}
        width={compact ? 392 : 384}
        height={compact ? 256 : 248}
        rx={compact ? 18 : 12}
        fill={`url(#${woodGradId})`}
      />
      {/* Subtle laminated maple butcher-block plank seams */}
      {!compact && (
        <g style={{ pointerEvents: 'none' }} aria-hidden="true">
          <rect x="6" y="48" width="388" height="42" fill="#8C673A" fillOpacity="0.035" />
          <rect x="6" y="132" width="388" height="42" fill="#8C673A" fillOpacity="0.04" />
          <rect x="6" y="216" width="388" height="40" fill="#8C673A" fillOpacity="0.03" />
          {[48, 90, 132, 174, 216].map((py) => (
            <line key={py} x1="6" y1={py} x2="394" y2={py} stroke="#9E7B4E" strokeOpacity="0.16" strokeWidth="0.7" />
          ))}
        </g>
      )}
      <rect
        x={compact ? 4 : 6}
        y={compact ? 4 : 6}
        width={compact ? 392 : 388}
        height={compact ? 256 : 252}
        rx={compact ? 18 : 16}
        fill={`url(#${grainId})`}
      />
      {!compact && (
        <>
          {/* Fine antique-brass perimeter juice groove inlay */}
          <rect
            x="13"
            y="13"
            width="374"
            height="238"
            rx="9.5"
            fill="none"
            stroke={`url(#${brassGradId})`}
            strokeOpacity="0.5"
            strokeWidth="1.1"
          />
          {/* Subtle brass corner miter accents */}
          <circle cx="15" cy="15" r="1.4" fill="#D4A84F" fillOpacity="0.72" />
          <circle cx="385" cy="15" r="1.4" fill="#D4A84F" fillOpacity="0.72" />
          <circle cx="15" cy="249" r="1.4" fill="#D4A84F" fillOpacity="0.72" />
          <circle cx="385" cy="249" r="1.4" fill="#D4A84F" fillOpacity="0.72" />
        </>
      )}
      <rect
        x={compact ? 4.5 : 6.5}
        y={compact ? 4.5 : 6.5}
        width={compact ? 391 : 387}
        height={compact ? 255 : 251}
        rx={compact ? 17.5 : 15.5}
        fill="none"
        stroke="#B89362"
        strokeOpacity={compact ? 0.55 : 0.45}
      />
      {showGrid && <rect x="12" y="12" width="376" height="200" rx="12" fill={`url(#${gridId})`} />}

      {/* Subtle wood-etched staging zones (unmirrored text stays readable in both RH & LH modes) */}
      {doZones && !compact && hasScraps && step >= 1 && (
        <g className="board-zone board-zone-scraps" aria-hidden="true">
          <rect
            x={leftHanded ? 294 : 18}
            y="48"
            width="88"
            height="46"
            rx="8"
            fill="#8A6A42"
            fillOpacity="0.06"
            stroke="#8A6A42"
            strokeOpacity="0.34"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x={leftHanded ? 302 : 26}
            y="60"
            className="board-zone-label"
          >
            SCRAPS
          </text>
        </g>
      )}
      {doZones && !compact && finished && (
        <g className="board-zone board-zone-ready" aria-hidden="true">
          <rect
            x={hasScraps ? (leftHanded ? 72 : 118) : (leftHanded ? 66 : 44)}
            y="48"
            width={hasScraps ? 210 : 290}
            height={showRootAnchor ? 144 : 150}
            rx="12"
            fill="#355E47"
            fillOpacity="0.045"
            stroke="#355E47"
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x={hasScraps ? (leftHanded ? 80 : 126) : (leftHanded ? 74 : 52)}
            y="60"
            className="board-zone-label is-ready"
          >
            READY AREA
          </text>
        </g>
      )}

      {/* Mirror only the board work area (produce, guides, knife & claw) so ruler & text stay readable */}
      <g transform={leftHanded ? 'translate(400 0) scale(-1 1)' : undefined}>
        {/* Crisp natural shadows handled per-state without muddy center oval */}
        {/* Previous-step ghost layer: visibly stays under the blade & cross-dissolves behind the cut! */}
        {ghostStep !== null && ghostPieces.length > 0 && (
          <g
            key={`ghost-${activeCutSeq}-${ghostStep}`}
            className="board-ghost-layer"
            style={{ pointerEvents: 'none' }}
            aria-hidden="true"
          >
            {ghostPieces.map((gp) => {
              const gBox = gp.imgBox ?? photoBox;
              const gImgCx = gBox.x + gBox.w / 2;
              const gPx = gp.px ?? photoBox.x + photoBox.w / 2;
              const gPy = gp.py ?? photoBox.y + photoBox.h / 2;
              const gRot = gp.rot ? ` rotate(${gp.rot.toFixed(2)} ${gPx.toFixed(1)} ${gPy.toFixed(1)})` : '';
              return (
                <g
                  key={`g-${gp.id}`}
                  transform={`translate(${gp.tx.toFixed(1)} ${gp.ty.toFixed(1)})${gRot}`}
                  opacity={gp.opacity ?? 1}
                >
                  <g clipPath={`url(#gpc-${uid}-${gp.id})`}>
                    <image
                      href={produceImageSrc(shapeKey, Boolean(gp.useHalf))}
                      x={gBox.x}
                      y={gBox.y}
                      width={gBox.w}
                      height={gBox.h}
                      preserveAspectRatio="xMidYMid meet"
                      transform={gp.flipX ? `translate(${(gImgCx * 2).toFixed(1)} 0) scale(-1 1)` : undefined}
                    />
                  </g>
                </g>
              );
            })}
          </g>
        )}

        {/* Real-Life Dynamic Sliced Produce Pieces OR Botanical Blueprint Diagram */}
        <g
          className={`board-produce${ghostStep !== null ? ' is-revealing' : ''}`}
          filter={isPhoto && (compact || step <= 1) ? `url(#${shadowId})` : undefined}
        >
          {isPhoto ? (
            enrichedPieces.map((p) => {
              const box = p.imgBox ?? photoBox;
              const imgCx = box.x + box.w / 2;
              const px = p.px ?? p.center.x;
              const py = p.py ?? p.center.y;
              const href = produceImageSrc(shapeKey, Boolean(p.useHalf));

              const staticRot = p.toRot ? ` rotate(${p.toRot.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})` : '';
              const staticTransform = `translate(${p.toTx.toFixed(1)} ${p.toTy.toFixed(1)})${staticRot}`;

              const spreadRotPart = p.spreadRot
                ? ` rotate(${p.spreadRot.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})`
                : '';
              const spreadTransform =
                Math.abs(p.spreadTx) > 0.05 || Math.abs(p.spreadTy) > 0.05 || Math.abs(p.spreadRot) > 0.05
                  ? `translate(${p.spreadTx.toFixed(1)} ${p.spreadTy.toFixed(1)})${spreadRotPart}`
                  : undefined;

              if (doAnimate && step >= 1) {
                const animStyle = {
                  '--to-x': `${p.toTx.toFixed(1)}px`,
                  '--to-y': `${p.toTy.toFixed(1)}px`,
                  '--to-rot': `${p.toRot.toFixed(2)}deg`,
                  '--to-op': `${p.toOpacity}`,
                  '--piece-delay': `${p.delayMs}ms`,
                  '--glide-dur': `${p.glideMs}ms`,
                  transformOrigin: `${px.toFixed(1)}px ${py.toFixed(1)}px`,
                } as CSSProperties;

                return (
                  <g
                    key={`${patternKey}-${shapeKey}-${step}-${animNonce}-${p.id}`}
                    className={`board-piece-glide${p.isScrap ? ' is-scrap' : ''}`}
                    style={animStyle}
                  >
                    <g className="board-piece-spread" transform={spreadTransform}>
                      <g clipPath={`url(#pc-${uid}-${p.id})`}>
                        <image
                          href={href}
                          x={box.x}
                          y={box.y}
                          width={box.w}
                          height={box.h}
                          preserveAspectRatio="xMidYMid meet"
                          transform={p.flipX ? `translate(${(imgCx * 2).toFixed(1)} 0) scale(-1 1)` : undefined}
                          className="board-produce-photo"
                        />
                      </g>
                    </g>
                  </g>
                );
              }

              return (
                <g
                  key={`${step}-${p.id}`}
                  className={`board-piece${p.isScrap ? ' is-scrap' : ''}`}
                  transform={staticTransform}
                  opacity={p.toOpacity}
                >
                  <g transform={spreadTransform}>
                    <g clipPath={`url(#pc-${uid}-${p.id})`}>
                      <image
                        href={href}
                        x={box.x}
                        y={box.y}
                        width={box.w}
                        height={box.h}
                        preserveAspectRatio="xMidYMid meet"
                        transform={p.flipX ? `translate(${(imgCx * 2).toFixed(1)} 0) scale(-1 1)` : undefined}
                        className="board-produce-photo"
                      />
                    </g>
                  </g>
                </g>
              );
            })
          ) : (
            <>
              <ShapeOutline form={shape.form} fill={shape.fill} />
              <g clipPath={`url(#${clipId})`}>
                <ellipse cx={b.cx - 30} cy={b.y0 + 18} rx={(b.x1 - b.x0) / 3} ry="10" fill="#fff" opacity="0.18" />
                <BlueprintBotanicalDetail shapeKey={shapeKey} cx={b.cx} cy={b.cy} />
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

        {/* Sequential warm-brass & ivory blade-pass kerf gleams tracing active cuts */}
        {!compact && doAnimate && sweepLines.length > 0 && (
          <g key={`kerfs-${patternKey}-${step}-${animNonce}`} style={{ pointerEvents: 'none' }} aria-hidden="true">
            {sweepLines.map((kl, idx) => {
              const len = Math.max(24, Math.hypot(kl.x2 - kl.x1, kl.y2 - kl.y1));
              return (
                <g key={`kf-${idx}`}>
                  <line
                    x1={kl.x1}
                    y1={kl.y1}
                    x2={kl.x2}
                    y2={kl.y2}
                    className="board-kerf-brass"
                    strokeDasharray={len}
                    style={{ '--kerf-len': len, animationDelay: `${Math.round((90 + idx * 185) * durScale)}ms` } as CSSProperties}
                  />
                  <line
                    x1={kl.x1}
                    y1={kl.y1}
                    x2={kl.x2}
                    y2={kl.y2}
                    className="board-kerf-gleam"
                    strokeDasharray={len}
                    style={{ '--kerf-len': len, animationDelay: `${Math.round((120 + idx * 185) * durScale)}ms` } as CSSProperties}
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* Anatomical anchor badge for root-intact onion/shallot cuts */}
        {showRootAnchor && (
          <g transform={`translate(${b.cx} ${b.y1 + 2})`} className="board-anchor-pin">
            <circle cx="0" cy="0" r="4.5" fill="#355E47" stroke="#FAF6F0" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="9" fill="none" stroke="#355E47" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="2 2" />
          </g>
        )}

        {/* Decoupled Grounded Claw-Hand Rig (anchored strictly onto the produce body — never floating) */}
        {!compact && (
          <g
            className={`board-claw-rig${rig.showHand ? '' : ' is-hidden'}`}
            style={{
              transform: `translate(${rig.hx.toFixed(1)}px, ${rig.hy.toFixed(1)}px) rotate(${rig.handDeg.toFixed(1)}deg)`,
            }}
          >
            <g
              key={`claw-m-${patternKey}-${step}-${animNonce}`}
              className={doAnimate && rig.showHand ? `claw-motion claw-${motionFamily}` : undefined}
            >
              <g transform={rig.handFlip ? 'scale(-1 1)' : undefined}>
                <GroundedClawHandSVG motionFamily={motionFamily} />
              </g>
            </g>
          </g>
        )}

        {/* Decoupled Authentic Knife Silhouette Rig (cut-specific blade + ergonomic angle + safe step-3 park) */}
        {!compact && (
          <g
            className={`board-knife-rig${rig.isParked ? ' is-parked' : ''}`}
            style={{
              transform: `translate(${rig.kx.toFixed(1)}px, ${rig.ky.toFixed(1)}px) rotate(${rig.knifeDeg.toFixed(1)}deg)`,
            }}
          >
            <g
              key={`knife-m-${patternKey}-${step}-${animNonce}`}
              className={doAnimate && !rig.isParked ? `knife-motion knife-${motionFamily}` : undefined}
            >
              <KnifeBladeSVG
                type={knifeType}
                patternKey={patternKey}
                bladeGradId={bladeGradId}
                handleGradId={handleGradId}
                woodLiteGradId={woodLiteGradId}
                brassGradId={brassGradId}
              />
            </g>
          </g>
        )}
      </g>

      {!compact && leftHanded && (
        <g transform={`translate(${18 + anglePillW + 7} 18)`}>
          <rect width="34" height="24" rx="12" fill="#355E47" />
          <text x="17" y="16" className="board-chip-text" textAnchor="middle">
            LH
          </text>
        </g>
      )}

      {!compact && (
        <>
          {/* Combined Angle + Authentic Knife Type pill (zero extra pill clutter) */}
          <g transform="translate(18 18)">
            <rect width={anglePillW} height="24" rx="12" fill="#1C1917" fillOpacity="0.92" />
            <path d="M13 16 L24 16 M13 16 L21 8.5" stroke="#E0664A" strokeWidth="1.9" strokeLinecap="round" />
            <text x="30" y="16" className="board-chip-text">
              {angleKnifeText}
            </text>
          </g>

          {/* Right-anchored dynamic State / Target Finish Chip (never clips!) */}
          <g transform={`translate(${stagePillX} 18)`} className="board-target">
            <rect width={stagePillW} height="24" rx="12" fill={finished ? '#355E47' : '#1C1917'} fillOpacity={finished ? 1 : 0.88} />
            {finished ? (
              <rect
                x="11"
                y={12 - Math.min(s, 11) / 2}
                width={Math.min(s, 11)}
                height={Math.min(s, 11)}
                rx="1.5"
                fill={shape.fill}
                stroke="#FAF6F0"
                strokeWidth="1"
              />
            ) : (
              <circle cx="14" cy="12" r="3.4" fill="#E0664A" />
            )}
            <text x={finished ? 28 : 24} y="16" className="board-chip-text">
              {stageWord}
            </text>
          </g>

          {/* Root intact label */}
          {showRootAnchor && (
            <g transform="translate(160 198)">
              <rect width="80" height="15" rx="7.5" fill="#355E47" />
              <text x="40" y="10.5" className="board-micro-text" textAnchor="middle">
                KEEP ROOT
              </text>
            </g>
          )}

          {/* Editorial Espresso-Walnut & Antique-Brass Millimetre Caliper Ruler (padded 0..80 mm, zero edge clipping) */}
          <g transform="translate(20 218)" style={{ pointerEvents: 'none' }}>
            <rect width="360" height="31" rx="7" fill="#1C1917" stroke="#B9821E" strokeOpacity="0.48" strokeWidth="0.9" />
            {range(0, 321, PX_PER_MM).map((x) => {
              const mmVal = x / PX_PER_MM;
              const h = mmVal % 10 === 0 ? 11.5 : mmVal % 5 === 0 ? 7.5 : 3.8;
              return (
                <line
                  key={x}
                  x1={x + 20}
                  x2={x + 20}
                  y1="0"
                  y2={h}
                  stroke={mmVal % 10 === 0 ? '#F4D38C' : '#FAF6F0'}
                  strokeOpacity={mmVal % 10 === 0 ? 0.88 : 0.34}
                  strokeWidth={mmVal % 10 === 0 ? 0.9 : 0.65}
                />
              );
            })}
            {/* Antique-brass target thickness indicator bar aligned directly at 0..mm */}
            <rect
              x="20"
              y="0"
              width={Math.min(Math.max(mm * PX_PER_MM, 4), 320)}
              height="4.2"
              rx="1.2"
              fill={`url(#${brassGradId})`}
            />
            {range(40, 321, 40).map((x) => (
              <text key={x} x={x + 20} y="24.5" className="board-ruler-text is-brass" textAnchor="middle">
                {x / PX_PER_MM}
              </text>
            ))}
            <text x="12" y="24.5" className="board-ruler-text is-brass" textAnchor="start">mm</text>
          </g>
        </>
      )}
    </svg>
  );
}
