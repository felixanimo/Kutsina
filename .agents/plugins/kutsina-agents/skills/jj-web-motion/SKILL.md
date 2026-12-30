---
name: jj-web-motion
description: >-
  Design-engineering rules for tactile micro-interactions, GPU-accelerated
  animations, natural easing curves, origin-aware overlays, and reduced-motion
  accessibility. Use when adding transitions, interactive controls, modals,
  drawers, or scroll choreography to web UIs.
---

# JJ Web Motion & Micro-Interactions

Distilled from `emilkowalski/skills` (`emil-design-eng`, `animate`) and `pbakaus/impeccable`.

## 1. Performance & Compositing
- Animate **only** GPU-composited properties: `transform`, `opacity`, and `clip-path`.
- Never transition layout-thrashing properties (`width`, `height`, `top`, `left`, `margin`, `padding`).
- Avoid `transition: all`; name exact properties (`transition: transform 180ms ..., opacity 180ms ...`).

## 2. Easing & Timing Discipline
- **UI entrances & overlays**: Fast, decisive ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`) at `160–240ms`. Never use `linear` or sluggish `500ms+` fades for standard controls.
- **Exits**: Slightly faster than entrances (`120–160ms`) so the UI feels responsive, not sticky.
- **Interactive feedback**: Snappy `100–150ms` response; subtle press depression (`active:scale-[0.98]`) on clickable buttons gives tactile weight without gimmickry.
- **Springs**: Use critically damped or lightly underdamped springs (no cartoonish wobble) for drawers, tabs, and segmented indicators.

## 3. Invisible Craft Details
- **Transform Origin**: Popovers, menus, and dropdowns should scale (`0.96 -> 1`) from their trigger edge, never out of thin air at `50% 50%`.
- **Hover Hygiene**: Wrap hover-only effects in `@media (hover: hover) and (pointer: fine)` so touch devices don't get stuck hover states.
- **Tooltips**: Use an initial warmup delay (~300ms) on the first tooltip, then instant switching between adjacent tooltips.
- **Choreography Restraint**: Stagger initial hero elements lightly (`40–60ms` intervals, total under `400ms`). Never lock content behind slow scroll-reveal animations that delay reading.

## 4. Accessibility (Mandatory)
- Always honor `@media (prefers-reduced-motion: reduce)` by disabling spatial transforms/parallax and falling back to instant or brief opacity transitions.
- Never hide or strip `:focus-visible` indicators during custom styling.
