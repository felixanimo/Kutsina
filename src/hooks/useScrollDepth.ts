import { useEffect } from 'react';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Shared passive rAF scroll-depth zoom engine (zero React setState per scroll tick).
 * Any element marked with [data-scroll-zoom] smoothly breathes in & out as you scroll:
 *  - Approaches center: gently zooms IN  (0.945 -> 1.000)
 *  - Leaves viewport:   gently zooms OUT (1.000 -> 0.962)
 *  - Background orbs/planes drift inversely for crisp cinematic depth.
 * Strictly honors prefers-reduced-motion.
 */
export function useScrollDepth(activeKey: string) {
  // @es:upd:scroll-depth cinema-lens scroll zoom-in/out GPU engine t=261230-0936Z s=001
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const els = () => Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-zoom]'));

    if (reduced) {
      for (const el of els()) {
        el.style.setProperty('--sz-scale', '1');
        el.style.setProperty('--sz-y', '0px');
        el.style.setProperty('--sz-op', '1');
        el.style.setProperty('--sz-bg-scale', '1');
      }
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const vh = window.innerHeight || 1;
      const nodes = els();

      for (const el of nodes) {
        const mode = el.getAttribute('data-scroll-zoom') || 'band';
        const r = el.getBoundingClientRect();
        const center = r.top + r.height * 0.5;
        // dist = 0 when element center aligns with viewport center, -1 above, +1 below
        const dist = (center - vh * 0.5) / Math.max(vh * 0.72, 1);
        const absD = Math.min(1.25, Math.abs(dist));
        const p = clamp01(1 - absD);

        if (mode === 'hero') {
          // Opening hero subtly zooms out as you scroll downward into the studio
          const exitT = clamp01(-r.top / Math.max(vh * 0.85, 1));
          const scale = 1 - exitT * 0.048;
          const y = exitT * 28;
          const op = 1 - exitT * 0.32;
          const bgScale = 1 + exitT * 0.09;
          el.style.setProperty('--sz-scale', scale.toFixed(4));
          el.style.setProperty('--sz-y', `${y.toFixed(1)}px`);
          el.style.setProperty('--sz-op', op.toFixed(3));
          el.style.setProperty('--sz-bg-scale', bgScale.toFixed(4));
        } else {
          // Smooth bell-curve zoom: 0.942 at edges -> 1.000 centered -> 0.962 leaving
          const smoothP = p * p * (3 - 2 * p);
          const scale = dist > 0 ? 0.942 + smoothP * 0.058 : 0.962 + smoothP * 0.038;
          const y = dist * 22;
          const op = 0.74 + smoothP * 0.26;
          const bgScale = 1.06 - smoothP * 0.06;
          el.style.setProperty('--sz-scale', scale.toFixed(4));
          el.style.setProperty('--sz-y', `${y.toFixed(1)}px`);
          el.style.setProperty('--sz-op', op.toFixed(3));
          el.style.setProperty('--sz-bg-scale', bgScale.toFixed(4));
        }
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    // Re-sample once after lazy content / fonts settle
    const settleId = window.setTimeout(update, 180);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [activeKey]);
}
