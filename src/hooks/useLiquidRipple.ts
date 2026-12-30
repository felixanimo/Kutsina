import { useEffect } from 'react';

export type RippleShape = 'pill' | 'card' | 'circle';

const SHAPE_SELECTORS: Array<{ shape: RippleShape; selector: string }> = [
  {
    shape: 'circle',
    selector: '.bubble-head, .icon-btn, .topbar-search-clear, .bubble-icon-btn, .home-route-dot-shell',
  },
  {
    shape: 'pill',
    selector:
      '.pill, .topnav-link, .lens-btn, .home-cta-primary, .home-cta-secondary, .home-cta-gold, .primary-btn, .ghost-btn, .play-btn, .toggle-btn, .jazz-seg-btn, .ice-sample-tab, .tomato-3d-cam, .stage-timer-chip, .tab, .basics-pill-btn',
  },
  {
    shape: 'card',
    selector:
      '.dish-card, .cut-card, .compare-card, .ice-path-row, .jazz-feature-card, .jazz-cut-tile, .jazz-note-tab, .jazz-dish-row, .home-cuisine-preview, .prep-item-main, .step-item, .hub-tile',
  },
];

function resolveRippleTarget(start: Element | null): { el: HTMLElement; shape: RippleShape } | null {
  if (!start) return null;
  const optOut = start.closest<HTMLElement>('[data-ripple="off"]');
  if (optOut) return null;

  const explicit = start.closest<HTMLElement>('[data-ripple]');
  if (explicit) {
    const val = explicit.getAttribute('data-ripple');
    if (val === 'pill' || val === 'card' || val === 'circle') {
      return { el: explicit, shape: val };
    }
  }

  for (const entry of SHAPE_SELECTORS) {
    const match = start.closest<HTMLElement>(entry.selector);
    if (match) return { el: match, shape: entry.shape };
  }
  return null;
}

function spawnRipple(el: HTMLElement, shape: RippleShape, clientX: number, clientY: number, isKeyboard = false) {
  if (el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true') return;

  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  // Ensure clipping host matches the element's exact border-radius without touching layout
  if (!el.hasAttribute('data-lg-ripple-host')) {
    el.setAttribute('data-lg-ripple-host', shape);
  }
  let layer = el.querySelector<HTMLSpanElement>(':scope > .lg-ripple-layer');
  if (!layer) {
    layer = document.createElement('span');
    layer.className = `lg-ripple-layer lg-ripple-${shape}`;
    layer.setAttribute('aria-hidden', 'true');
    el.prepend(layer);
  }

  // Circle ripples ALWAYS stay strictly centered inside 50% radius
  const localX = shape === 'circle' || isKeyboard ? rect.width / 2 : clientX - rect.left;
  const localY = shape === 'circle' || isKeyboard ? rect.height / 2 : clientY - rect.top;

  // Compute exact farthest-corner radius so the wave fills every corner smoothly
  const dx = Math.max(localX, rect.width - localX);
  const dy = Math.max(localY, rect.height - localY);
  const diameter =
    shape === 'circle'
      ? Math.max(rect.width, rect.height) * 1.15
      : Math.hypot(dx, dy) * 2.15;

  const wave = document.createElement('span');
  wave.className = `lg-ripple-wave is-${shape}`;
  wave.style.width = `${diameter.toFixed(1)}px`;
  wave.style.height = `${diameter.toFixed(1)}px`;
  wave.style.left = `${(localX - diameter / 2).toFixed(1)}px`;
  wave.style.top = `${(localY - diameter / 2).toFixed(1)}px`;

  // Subtle rim-glow pulse fitted to rounded card border
  if (shape === 'card' || shape === 'pill') {
    el.classList.remove('is-lg-pulsing');
    // Trigger CSS restart cleanly without layout thrash on sibling elements
    el.setAttribute('data-lg-pulse', el.getAttribute('data-lg-pulse') === '1' ? '2' : '1');
  }

  // Keep max 2 concurrent waves per surface so rapid taps stay crisp at 60 FPS
  while (layer.childElementCount >= 2) {
    layer.firstElementChild?.remove();
  }
  layer.appendChild(wave);
  wave.addEventListener(
    'animationend',
    () => {
      wave.remove();
    },
    { once: true },
  );
}

/**
 * Delegated root-level Liquid Glass engine:
 *  1. Shape-matched refractive ripples (pill / card / circle) with zero React re-renders
 *  2. Pointer-follow specular highlight (--lg-x, --lg-y) across interactive glass surfaces
 *  3. Full keyboard accessibility & prefers-reduced-motion bypass
 */
export function useLiquidRipple() {
  // @es:upd:liquid-ripple shape-matched liquid glass ripple & specular sheen t=261230-0935Z s=001
  useEffect(() => {
    const reduced = () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let lastSheenEl: HTMLElement | null = null;
    let sheenRaf = 0;
    let pendingX = 0;
    let pendingY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (reduced() || e.button > 0) return;
      const target = resolveRippleTarget(e.target instanceof Element ? e.target : null);
      if (!target) return;
      spawnRipple(target.el, target.shape, e.clientX, e.clientY, false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (reduced() || (e.key !== 'Enter' && e.key !== ' ')) return;
      const target = resolveRippleTarget(e.target instanceof Element ? e.target : null);
      if (!target) return;
      spawnRipple(target.el, target.shape, 0, 0, true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduced() || e.pointerType === 'touch') return;
      const target = resolveRippleTarget(e.target instanceof Element ? e.target : null);
      if (!target || target.shape === 'circle') {
        if (lastSheenEl) {
          lastSheenEl.style.removeProperty('--lg-x');
          lastSheenEl.style.removeProperty('--lg-y');
          lastSheenEl = null;
        }
        return;
      }
      lastSheenEl = target.el;
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (!sheenRaf) {
        sheenRaf = window.requestAnimationFrame(() => {
          sheenRaf = 0;
          if (!lastSheenEl) return;
          const r = lastSheenEl.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return;
          const px = Math.max(0, Math.min(100, ((pendingX - r.left) / r.width) * 100));
          const py = Math.max(0, Math.min(100, ((pendingY - r.top) / r.height) * 100));
          lastSheenEl.style.setProperty('--lg-x', `${px.toFixed(1)}%`);
          lastSheenEl.style.setProperty('--lg-y', `${py.toFixed(1)}%`);
        });
      }
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown, { passive: true });
    document.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      if (sheenRaf) window.cancelAnimationFrame(sheenRaf);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointermove', onPointerMove);
    };
  }, []);
}
