import { useCallback, useLayoutEffect, useRef, useState } from 'react';

interface PillState {
  x: number;
  width: number;
  ready: boolean;
  /** True on initial mount or when recovering from display:none (prevents flying from x=0, w=0). */
  instant: boolean;
}

/**
 * GPU-compositor-only sliding pill measurement hook (zero Framer Motion).
 * Batches getBoundingClientRect reads inside requestAnimationFrame and exposes
 * transform: translate3d(x, 0, 0) scaleX(width) from a 1px unit pill.
 */
export function useMagneticPill<T extends HTMLElement>(activeKey: string) {
  const containerRef = useRef<T | null>(null);
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const rafRef = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);
  const hasPlacedRef = useRef(false);
  const [pill, setPill] = useState<PillState>({ x: 0, width: 0, ready: false, instant: true });

  const register = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (el) itemRefs.current.set(key, el);
      else itemRefs.current.delete(key);
    },
    []
  );

  const measure = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const container = containerRef.current;
      const target = itemRefs.current.get(activeKey);
      if (!container || !target) return;

      // Batch both layout reads before writing state
      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();

      // Hidden container (e.g. .topnav is display:none on mobile) -> reset placement cleanly
      if (cRect.width === 0 || tRect.width === 0) {
        hasPlacedRef.current = false;
        setPill((prev) => (prev.ready ? { x: 0, width: 0, ready: false, instant: true } : prev));
        return;
      }

      const x = tRect.left - cRect.left + container.scrollLeft;
      const width = tRect.width;
      const instant = !hasPlacedRef.current;
      hasPlacedRef.current = true;

      setPill((prev) => {
        if (
          Math.abs(prev.x - x) < 0.25 &&
          Math.abs(prev.width - width) < 0.25 &&
          prev.ready &&
          prev.instant === instant
        ) {
          return prev;
        }
        return { x, width, ready: true, instant };
      });

      // Clear the one-shot instant flag on the next frame so subsequent clicks slide smoothly
      if (instant) {
        if (raf2Ref.current !== null) cancelAnimationFrame(raf2Ref.current);
        raf2Ref.current = requestAnimationFrame(() => {
          raf2Ref.current = null;
          setPill((prev) => (prev.instant ? { ...prev, instant: false } : prev));
        });
      }
    });
  }, [activeKey]);

  useLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(measure);
    ro.observe(container);
    const activeEl = itemRefs.current.get(activeKey);
    if (activeEl) ro.observe(activeEl);

    const onScroll = () => measure();
    container.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);

    let mounted = true;
    document.fonts?.ready?.then(() => {
      if (mounted) measure();
    });

    return () => {
      mounted = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (raf2Ref.current !== null) cancelAnimationFrame(raf2Ref.current);
      ro.disconnect();
      container.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [activeKey, measure]);

  return { containerRef, register, pill };
}
