import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CreditCard,
  Grid2x2,
  Lock,
  Ruler,
  Slash,
  AlignJustify,
  Unlock,
  X,
} from 'lucide-react';

export interface ArRulerModalProps {
  targetMm: string;
  title: string;
  onClose: () => void;
}

type OverlayPattern = 'parallel' | 'grid' | 'bias45';
type CalibrationRef = 'card' | 'blade';

const STORAGE_KEY = 'kutsina.arPxPerMm.v1';
const DEFAULT_PX_PER_MM = 4.6;
const MIN_PX_PER_MM = 2.5;
const MAX_PX_PER_MM = 9.0;

function parseTargetMm(raw: string): number {
  const cleaned = raw.replace(/,/g, '.');
  const rangeMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*[-–—to]+\s*(\d+(?:\.\d+)?)/i);
  if (rangeMatch) {
    const a = parseFloat(rangeMatch[1]);
    const b = parseFloat(rangeMatch[2]);
    if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0) {
      return Number(((a + b) / 2).toFixed(1));
    }
  }
  const singleMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (singleMatch) {
    const v = parseFloat(singleMatch[1]);
    if (Number.isFinite(v) && v > 0) {
      return Number(v.toFixed(1));
    }
  }
  return 6;
}

function readStoredScale(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PX_PER_MM;
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed) && parsed >= MIN_PX_PER_MM && parsed <= MAX_PX_PER_MM) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PX_PER_MM;
}

export const ArRulerModal: React.FC<ArRulerModalProps> = ({
  targetMm,
  title,
  onClose,
}) => {
  const parsedMm = useMemo(() => parseTargetMm(targetMm), [targetMm]);

  const [pxPerMm, setPxPerMm] = useState<number>(readStoredScale);
  const [pattern, setPattern] = useState<OverlayPattern>('parallel');
  const [calRef, setCalRef] = useState<CalibrationRef>('card');
  const [locked, setLocked] = useState(false);

  const [cameraState, setCameraState] = useState<
    'idle' | 'requesting' | 'live' | 'fallback'
  >('idle');
  const [cameraNotice, setCameraNotice] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const [stageSize, setStageSize] = useState({ width: 640, height: 360 });

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraState('idle');
    setCameraNotice('');
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraState('fallback');
      setCameraNotice(
        'Camera access is unavailable in this browser. You can still calibrate and hold produce directly over the butcher-block ruler.'
      );
      return;
    }
    setCameraState('requesting');
    setCameraNotice('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCameraState('live');
    } catch {
      setCameraState('fallback');
      setCameraNotice(
        'Camera permission was declined or no rear camera was found. Calibrate below to use the on-screen cutting guide.'
      );
    }
  }, []);

  // Persist pxPerMm smoothly
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(pxPerMm));
    } catch {
      // ignore storage errors
    }
  }, [pxPerMm]);

  // Measure actual stage pixels so millimeter spacing is true 1:1 CSS pixels
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    update();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(update);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Keyboard escape & cleanup camera on unmount
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const spacingPx = Math.max(8, parsedMm * pxPerMm);
  const { width, height } = stageSize;

  // Generate line coordinates for parallel, grid, and 45° bias modes
  const overlayLines = useMemo(() => {
    const centerX = width / 2;
    const centerY = height / 2;

    const vertical: number[] = [];
    for (let x = centerX; x <= width; x += spacingPx) vertical.push(x);
    for (let x = centerX - spacingPx; x >= 0; x -= spacingPx) vertical.push(x);

    const horizontal: number[] = [];
    for (let y = centerY; y <= height; y += spacingPx) horizontal.push(y);
    for (let y = centerY - spacingPx; y >= 0; y -= spacingPx) horizontal.push(y);

    // 45-degree bias lines: perpendicular spacing = spacingPx => offset along x+y is spacingPx * sqrt(2)
    const diagStep = spacingPx * Math.SQRT2;
    const diagOffsets: number[] = [];
    const maxSpan = width + height;
    const mid = (width + height) / 2;
    for (let c = mid; c <= maxSpan + diagStep; c += diagStep) diagOffsets.push(c);
    for (let c = mid - diagStep; c >= -diagStep; c -= diagStep) diagOffsets.push(c);

    // Top millimeter ruler ticks (1 mm minor, 5 mm medium, 10 mm major)
    const ticks: { x: number; mm: number; major: boolean; mid: boolean }[] = [];
    const maxMm = Math.floor(width / pxPerMm);
    const stepMm = pxPerMm < 3.2 ? 2 : 1;
    for (let mm = 0; mm <= maxMm; mm += stepMm) {
      ticks.push({
        x: mm * pxPerMm,
        mm,
        major: mm % 10 === 0,
        mid: mm % 5 === 0 && mm % 10 !== 0,
      });
    }

    return { vertical, horizontal, diagOffsets, ticks };
  }, [width, height, spacingPx, pxPerMm]);

  const refMm = calRef === 'card' ? 85.6 : 45;
  const refBarWidthPx = Math.round(refMm * pxPerMm);

  return (
    <div
      className="ar-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ar-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ar-sheet">
        <header className="ar-header">
          <div className="ar-header-copy">
            <span className="ar-eyebrow">Millimeter Gauge &amp; Camera Overlay</span>
            <h2 id="ar-modal-title" className="ar-title">
              {title}
            </h2>
          </div>

          <div className="ar-header-actions">
            <span className="ar-target-badge" title="Parsed cut spacing">
              <Ruler size={14} aria-hidden="true" />
              <span>{targetMm}</span>
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              className="ar-close"
              onClick={onClose}
              aria-label="Close millimeter overlay"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Live Camera or Butcher-Block Preview Stage */}
        <div className="ar-stage" ref={stageRef}>
          <video
            ref={videoRef}
            className={`ar-video ${cameraState === 'live' ? 'is-live' : ''}`}
            playsInline
            muted
          />

          {cameraState !== 'live' ? (
            <div className="ar-board-preview" aria-hidden="true">
              <div className="ar-board-grain" />
              <div className="ar-board-crosshair" />
            </div>
          ) : null}

          {/* Exact 1:1 CSS-pixel SVG Millimeter Overlay */}
          <svg
            className="ar-svg"
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            aria-label={`Millimeter overlay spaced at ${parsedMm} millimeters`}
          >
            {/* Top hairline millimeter ruler */}
            <rect x="0" y="0" width={width} height="28" className="ar-ruler-band" />
            {overlayLines.ticks.map((t) => (
              <g key={t.mm}>
                <line
                  x1={t.x}
                  y1={0}
                  x2={t.x}
                  y2={t.major ? 16 : t.mid ? 11 : 7}
                  className={t.major ? 'ar-tick-major' : 'ar-tick-minor'}
                />
                {t.major && t.mm > 0 ? (
                  <text x={t.x + 3} y={24} className="ar-tick-label">
                    {t.mm}
                  </text>
                ) : null}
              </g>
            ))}

            {/* Pattern lines */}
            {pattern === 'parallel' || pattern === 'grid'
              ? overlayLines.vertical.map((x, idx) => (
                  <line
                    key={`v-${idx}`}
                    x1={x}
                    y1={28}
                    x2={x}
                    y2={height}
                    className="ar-guide-line"
                  />
                ))
              : null}

            {pattern === 'grid'
              ? overlayLines.horizontal.map((y, idx) => (
                  <line
                    key={`h-${idx}`}
                    x1={0}
                    y1={y}
                    x2={width}
                    y2={y}
                    className="ar-guide-line"
                  />
                ))
              : null}

            {pattern === 'bias45'
              ? overlayLines.diagOffsets.map((c, idx) => (
                  <line
                    key={`d-${idx}`}
                    x1={c}
                    y1={0}
                    x2={c - height}
                    y2={height}
                    className="ar-guide-line"
                  />
                ))
              : null}

            {/* Highlighted single interval caliper in the center */}
            {pattern !== 'bias45' ? (
              <g className="ar-caliper">
                <line
                  x1={width / 2}
                  y1={height / 2}
                  x2={width / 2 + spacingPx}
                  y2={height / 2}
                  className="ar-caliper-bar"
                />
                <line
                  x1={width / 2}
                  y1={height / 2 - 8}
                  x2={width / 2}
                  y2={height / 2 + 8}
                  className="ar-caliper-tick"
                />
                <line
                  x1={width / 2 + spacingPx}
                  y1={height / 2 - 8}
                  x2={width / 2 + spacingPx}
                  y2={height / 2 + 8}
                  className="ar-caliper-tick"
                />
                <rect
                  x={width / 2 + spacingPx / 2 - 30}
                  y={height / 2 - 26}
                  width="60"
                  height="20"
                  rx="6"
                  className="ar-caliper-pill"
                />
                <text
                  x={width / 2 + spacingPx / 2}
                  y={height / 2 - 12}
                  textAnchor="middle"
                  className="ar-caliper-text"
                >
                  {parsedMm} mm
                </text>
              </g>
            ) : (
              <g className="ar-caliper">
                <rect
                  x={width / 2 - 44}
                  y={height / 2 - 14}
                  width="88"
                  height="26"
                  rx="7"
                  className="ar-caliper-pill"
                />
                <text
                  x={width / 2}
                  y={height / 2 + 3}
                  textAnchor="middle"
                  className="ar-caliper-text"
                >
                  45° · {parsedMm} mm
                </text>
              </g>
            )}
          </svg>

          {/* Floating camera toggle & status */}
          <div className="ar-stage-bar">
            {cameraState === 'live' ? (
              <button
                type="button"
                className="ar-cam-btn is-live"
                onClick={stopCamera}
              >
                <CameraOff size={15} aria-hidden="true" />
                <span>Stop Camera</span>
              </button>
            ) : (
              <button
                type="button"
                className="ar-cam-btn"
                onClick={startCamera}
                disabled={cameraState === 'requesting'}
              >
                <Camera size={15} aria-hidden="true" />
                <span>
                  {cameraState === 'requesting'
                    ? 'Starting Camera…'
                    : 'Start Camera'}
                </span>
              </button>
            )}

            <div className="ar-pattern-seg" role="group" aria-label="Guide pattern">
              <button
                type="button"
                className={`ar-seg-btn ${pattern === 'parallel' ? 'is-active' : ''}`}
                onClick={() => setPattern('parallel')}
                disabled={locked}
                aria-pressed={pattern === 'parallel'}
              >
                <AlignJustify size={14} aria-hidden="true" />
                <span>Parallel</span>
              </button>
              <button
                type="button"
                className={`ar-seg-btn ${pattern === 'grid' ? 'is-active' : ''}`}
                onClick={() => setPattern('grid')}
                disabled={locked}
                aria-pressed={pattern === 'grid'}
              >
                <Grid2x2 size={14} aria-hidden="true" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                className={`ar-seg-btn ${pattern === 'bias45' ? 'is-active' : ''}`}
                onClick={() => setPattern('bias45')}
                disabled={locked}
                aria-pressed={pattern === 'bias45'}
              >
                <Slash size={14} aria-hidden="true" />
                <span>45° Bias</span>
              </button>
            </div>
          </div>
        </div>

        {cameraNotice ? (
          <p className="ar-notice" role="status">
            {cameraNotice}
          </p>
        ) : null}

        {/* Calibration Bar */}
        <section className="ar-calibration" aria-label="Scale calibration">
          <div className="ar-cal-head">
            <p className="ar-cal-copy">
              Hold a standard credit card (85.6 mm) or 45 mm Chef&apos;s blade width
              against the brass guide and slide to match.
            </p>
            <button
              type="button"
              className={`ar-lock-btn ${locked ? 'is-locked' : ''}`}
              onClick={() => setLocked((prev) => !prev)}
              aria-pressed={locked}
            >
              {locked ? <Lock size={14} aria-hidden="true" /> : <Unlock size={14} aria-hidden="true" />}
              <span>{locked ? 'Locked' : 'Lock Scale'}</span>
            </button>
          </div>

          <div className="ar-cal-ref-row">
            <div className="ar-cal-toggle" role="group" aria-label="Reference object">
              <button
                type="button"
                className={`ar-ref-btn ${calRef === 'card' ? 'is-active' : ''}`}
                onClick={() => setCalRef('card')}
                disabled={locked}
              >
                <CreditCard size={13} aria-hidden="true" />
                <span>Card · 85.6 mm</span>
              </button>
              <button
                type="button"
                className={`ar-ref-btn ${calRef === 'blade' ? 'is-active' : ''}`}
                onClick={() => setCalRef('blade')}
                disabled={locked}
              >
                <Ruler size={13} aria-hidden="true" />
                <span>Blade · 45 mm</span>
              </button>
            </div>

            <span className="ar-scale-readout">
              {pxPerMm.toFixed(2)} px/mm
            </span>
          </div>

          {/* Physical brass calibration guide */}
          <div className="ar-brass-track">
            <div
              className="ar-brass-guide"
              style={{ width: `${refBarWidthPx}px` }}
              aria-label={`${refMm} millimeter calibration guide`}
            >
              <span className="ar-brass-end" />
              <span className="ar-brass-label">{refMm} mm</span>
              <span className="ar-brass-end" />
            </div>
          </div>

          <div className="ar-slider-row">
            <label htmlFor="ar-scale-slider" className="sr-only">
              Pixels per millimeter calibration
            </label>
            <span className="ar-slider-bound">2.5</span>
            <input
              id="ar-scale-slider"
              type="range"
              min={MIN_PX_PER_MM}
              max={MAX_PX_PER_MM}
              step={0.05}
              value={pxPerMm}
              disabled={locked}
              onChange={(e) => setPxPerMm(parseFloat(e.target.value))}
              className="ar-slider"
            />
            <span className="ar-slider-bound">9.0</span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ArRulerModal;
