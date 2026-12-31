import { flushSync } from 'react-dom';

let lastX = typeof window !== 'undefined' ? window.innerWidth / 2 : 0;
let lastY = typeof window !== 'undefined' ? window.innerHeight / 2 : 0;
let initialized = false;

/** Captures exact viewport click coordinates so circular page transitions always originate at the user's click. */
export function initClickOriginTracker(): () => void {
  if (typeof window === 'undefined' || initialized) return () => {};
  initialized = true;
  const onPointerDown = (e: PointerEvent) => {
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onClick = (e: MouseEvent) => {
    if (e.clientX || e.clientY) {
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (e.target instanceof HTMLElement) {
      const rect = e.target.getBoundingClientRect();
      if (rect.width || rect.height) {
        lastX = rect.left + rect.width / 2;
        lastY = rect.top + rect.height / 2;
      }
    }
  };
  window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
  window.addEventListener('click', onClick, { capture: true, passive: true });
  return () => {
    window.removeEventListener('pointerdown', onPointerDown, true);
    window.removeEventListener('click', onClick, true);
    initialized = false;
  };
}

function spawnCircleRing(x: number, y: number, radius: number) {
  if (typeof document === 'undefined') return;
  const ring = document.createElement('span');
  ring.className = 'vt-circle-ring';
  const size = Math.ceil(radius * 2);
  ring.style.width = `${size}px`;
  ring.style.height = `${size}px`;
  ring.style.left = `${x - radius}px`;
  ring.style.top = `${y - radius}px`;
  document.body.appendChild(ring);
  const cleanup = () => ring.remove();
  ring.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, 700);
}

/**
 * Transitions cleanly between pages using a circular iris reveal anchored at the user's click coordinates.
 * Uses native View Transitions API when available, with a smooth CSS clip-path fallback.
 */
export function runCircleTransition(updateDom: () => void): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    updateDom();
    return;
  }
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    updateDom();
    return;
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const x = Math.max(0, Math.min(vw, lastX || vw / 2));
  const y = Math.max(0, Math.min(vh, lastY || vh / 2));
  const maxR = Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)));

  const root = document.documentElement;
  root.style.setProperty('--vt-x', `${x}px`);
  root.style.setProperty('--vt-y', `${y}px`);
  root.style.setProperty('--vt-r', `${maxR}px`);

  spawnCircleRing(x, y, maxR);

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };

  if (typeof doc.startViewTransition === 'function') {
    root.classList.add('is-circle-vt');
    const vt = doc.startViewTransition(() => {
      flushSync(updateDom);
    });
    vt.finished.finally(() => {
      root.classList.remove('is-circle-vt');
    });
    return;
  }

  // Fallback circular clip-path reveal on main container
  flushSync(updateDom);
  const main = document.querySelector<HTMLElement>('.main');
  if (main) {
    main.classList.remove('is-circle-fallback');
    void main.offsetWidth;
    main.classList.add('is-circle-fallback');
    window.setTimeout(() => main.classList.remove('is-circle-fallback'), 560);
  }
}
