import { useId, type SVGProps } from 'react';
import type { CutPatternKey, IngredientShapeKey } from '../types';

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
]);

const SHAPES: Record<
  IngredientShapeKey,
  { form: Form; fill: string; edge: string; flesh: string; photoBox: PhotoBox }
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
  cucumber: { form: 'long', fill: '#3E7A38', edge: '#214A1E', flesh: '#D8ECC4', photoBox: { x: 50, y: 66, w: 300, h: 92 } },
  orange: { form: 'round', fill: '#F08C1E', edge: '#B65B0A', flesh: '#FFA834', photoBox: { x: 112, y: 24, w: 176, h: 176 } },
  ginger: { form: 'long', fill: '#D4B07A', edge: '#967444', flesh: '#F4E4A8', photoBox: { x: 74, y: 52, w: 252, h: 120 } },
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

  // Helper: twin cut-open halves side-by-side showing real cross-section photo (e.g. halved onion!)
  const twinOpenHalves = (gapPx: number, tiltDeg: number): DynamicPiece[] => {
    const hw = pb.w * 0.78;
    const hh = pb.h * 0.84;
    const hy = cy - hh / 2;
    const leftBox: PhotoBox = { x: cx - hw - 4, y: hy, w: hw, h: hh };
    const rightBox: PhotoBox = { x: cx + 4, y: hy, w: hw, h: hh };
    return [
      {
        id: 'open-half-l',
        points: rectPoly(leftBox.x - 6, leftBox.y - 6, leftBox.x + leftBox.w + 6, leftBox.y + leftBox.h + 6),
        tx: -gapPx * sp,
        ty: 0,
        rot: -tiltDeg * sp,
        px: leftBox.x + leftBox.w / 2,
        py: cy,
        useHalf: true,
        imgBox: leftBox,
      },
      {
        id: 'open-half-r',
        points: rectPoly(rightBox.x - 6, rightBox.y - 6, rightBox.x + rightBox.w + 6, rightBox.y + rightBox.h + 6),
        tx: gapPx * sp,
        ty: 0,
        rot: tiltDeg * sp,
        px: rightBox.x + rightBox.w / 2,
        py: cy,
        useHalf: true,
        imgBox: rightBox,
        flipX: true,
      },
    ];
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
      if (step === 1) return hasHalf ? twinOpenHalves(12, 3.5) : splitHalves(13, 3.5, false, true);
      if (step === 2) return buildWedges(4, 12, hasHalf);
      return buildWedges(6, 15, hasHalf);

    case 'pole-to-pole':
      if (step === 1) return hasHalf ? twinOpenHalves(12, 3) : splitHalves(12, 3, false, true);
      if (step === 2) return buildPoleToPoleFan(5, 3.6, hasHalf);
      return buildPoleToPoleFan(7, 4.4, hasHalf);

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
  showGuides?: boolean;
  showGrid?: boolean;
  compact?: boolean;
  label?: string;
  leftHanded?: boolean;
  viewStyle?: 'photo' | 'blueprint';
  /** Dynamic piece separation multiplier (0 = tight together, 1 = cleanly separated) */
  spread?: number;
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
  spread = 1,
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

  const photoBox = shape.photoBox;
  const pieces = isPhoto ? buildDynamicPieces(shapeKey, patternKey, step, photoBox, spread, compact) : [];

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

  const stageWord =
    step === 0
      ? 'Whole · Trim'
      : step === 1
        ? HALF_PHOTO_KEYS.has(shapeKey) &&
          (patternKey === 'wedges' ||
            patternKey === 'pole-to-pole' ||
            patternKey === 'cross-section-sando' ||
            patternKey === 'cheek-cube')
          ? 'Halved · Cross-section'
          : 'Step 2 / 4'
        : step === 2
          ? 'Slicing · Step 3 / 4'
          : `${mm} mm · ${sizeAnalogy(mm)}`;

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
          <rect x={photoBox.x - 16} y={photoBox.y - 16} width={photoBox.w + 32} height={photoBox.h + 32} rx="8" />
        </clipPath>
        {pieces.map((p) => (
          <clipPath key={`cp-${p.id}`} id={`pc-${uid}-${p.id}`}>
            <polygon points={p.points} />
          </clipPath>
        ))}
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
        <filter id={shadowId} x="-18%" y="-18%" width="136%" height="140%">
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

      {/* Maple Butcher Block Board */}
      <rect x="4" y="4" width="392" height="256" rx="18" fill={`url(#${woodGradId})`} />
      <rect x="4" y="4" width="392" height="256" rx="18" fill={`url(#${grainId})`} />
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
        {/* Real-Life Dynamic Sliced Produce Pieces OR Blueprint Diagram */}
        <g className="board-produce" filter={isPhoto ? `url(#${shadowId})` : undefined}>
          {isPhoto ? (
            pieces.map((p, idx) => {
              const box = p.imgBox ?? photoBox;
              const imgCx = box.x + box.w / 2;
              const rotPart =
                p.rot && p.px !== undefined && p.py !== undefined
                  ? ` rotate(${p.rot.toFixed(2)} ${p.px.toFixed(1)} ${p.py.toFixed(1)})`
                  : '';
              const transformStr = `translate(${p.tx.toFixed(1)} ${p.ty.toFixed(1)})${rotPart}`;
              const href = produceImageSrc(shapeKey, Boolean(p.useHalf));
              return (
                <g
                  key={`${step}-${p.id}`}
                  className={`board-piece${p.isScrap ? ' is-scrap' : ''}`}
                  transform={transformStr}
                  opacity={p.opacity ?? 1}
                  style={{ animationDelay: `${Math.min(idx * 22, 260)}ms` }}
                >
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
              );
            })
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
            <path d="M3 -96 L3 -4 L18 -4 L18 -76 Q15 -92 3 -96 Z" fill="#2A1B0E" opacity="0.18" />
            <path
              d="M0 -98 L0 -6 L16 -6 L16 -76 Q14 -92 0 -98 Z"
              fill={`url(#${bladeGradId})`}
              stroke="#525C64"
              strokeWidth="1.1"
            />
            <line x1="1.5" y1="-93" x2="1.5" y2="-8" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1" />
            <rect x="0.5" y="-8" width="15" height="6" rx="1.5" fill="#7D878F" stroke="#4D565E" strokeWidth="0.8" />
            <rect x="1.8" y="-2" width="12.4" height="42" rx="4.5" fill="#3B271B" stroke="#24160E" strokeWidth="0.9" />
            <line x1="4.5" y1="2" x2="4.5" y2="36" stroke="#5B3F2E" strokeWidth="1" opacity="0.55" />
            <circle cx="8" cy="8" r="1.7" fill="#DEC48C" />
            <circle cx="8" cy="20" r="1.7" fill="#DEC48C" />
            <circle cx="8" cy="32" r="1.7" fill="#DEC48C" />

            {/* Anatomical Tucked Claw Hand */}
            <g transform="translate(-32 -46)" className="board-claw-hand">
              <ellipse cx="4" cy="18" rx="22" ry="28" fill="#355E47" opacity="0.1" />
              <path
                d="M-16 0 C-22 10 -22 28 -15 38 C-8 44 6 42 12 36 L14 4 C8 -3 -8 -5 -16 0 Z"
                fill="#E8B992"
                stroke="#9C6A44"
                strokeWidth="1.2"
              />
              <rect x="-2" y="1" width="18" height="10" rx="5" fill="#F0C6A2" stroke="#9C6A44" strokeWidth="1.15" />
              <rect x="0" y="12" width="19" height="10.5" rx="5.2" fill="#F4CCA9" stroke="#9C6A44" strokeWidth="1.15" />
              <rect x="-1" y="23.5" width="17.5" height="9.8" rx="4.8" fill="#EBBF99" stroke="#9C6A44" strokeWidth="1.15" />
              <line x1="8" y1="3.5" x2="8" y2="8.5" stroke="#B68058" strokeWidth="0.9" opacity="0.7" />
              <line x1="10" y1="14.5" x2="10" y2="20" stroke="#B68058" strokeWidth="0.9" opacity="0.7" />
              <line x1="8" y1="26" x2="8" y2="31" stroke="#B68058" strokeWidth="0.9" opacity="0.7" />
              <ellipse cx="-11" cy="36" rx="7" ry="4.5" fill="#DDA980" stroke="#9C6A44" strokeWidth="1" />
            </g>
          </g>
        )}
      </g>

      {!compact && leftHanded && (
        <g transform="translate(114 18)">
          <rect width="54" height="24" rx="12" fill="#355E47" />
          <text x="27" y="16" className="board-chip-text" textAnchor="middle">
            LH
          </text>
        </g>
      )}

      {!compact && (
        <>
          {/* Angle chip */}
          <g transform="translate(18 18)">
            <rect width="88" height="24" rx="12" fill="#1C1917" fillOpacity="0.92" />
            <path d="M14 16 L28 16 M14 16 L24 7" stroke="#E0664A" strokeWidth="2" strokeLinecap="round" />
            <text x="36" y="16" className="board-chip-text">
              {bladeAngleDeg}°
            </text>
          </g>

          {/* Dynamic State / Target Finish Chip */}
          <g transform={finished ? 'translate(242 18)' : 'translate(232 18)'} className="board-target">
            <rect width={finished ? 140 : 150} height="24" rx="12" fill={finished ? '#355E47' : '#1C1917'} fillOpacity={finished ? 1 : 0.86} />
            {finished ? (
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
            ) : (
              <circle cx="14" cy="12" r="3.5" fill="#E0664A" />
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
