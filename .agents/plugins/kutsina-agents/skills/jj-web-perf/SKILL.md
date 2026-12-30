---
name: jj-web-perf
description: >-
  Production web engineering standards covering React/Next.js performance,
  waterfall elimination, bundle hygiene, semantic HTML, responsive layout, and
  WCAG accessibility. Use when building, refactoring, or auditing web
  applications and components.
---

# JJ Web Engineering, Performance & A11y

Distilled from `vercel-labs/agent-skills` (`react-best-practices`, `web-design-guidelines`) and `addyosmani/agent-skills`.

## 1. React & Frontend Performance
- **Kill Async Waterfalls**: Run independent fetches in parallel (`Promise.all`) instead of sequential `await` chains.
- **Keep Client Bundles Lean**: Prefer Server Components / static markup where interactivity isn't needed; lazy-load heavy charts, editors, or modals dynamically.
- **Avoid Wasted Renders**: Keep state local to the component that needs it; derive values during render instead of syncing state with `useEffect`.
- **Zero Layout Shift (CLS)**: Set explicit `width`/`height` or `aspect-ratio` on images/media, reserve space for async skeletons, and load fonts with `display: swap`.

## 2. Semantic HTML & Accessibility
- Use native controls: `<button>` for actions, `<a href>` for navigation — never clickable `<div>`s without full keyboard semantics.
- Structure landmarks properly (`<header>`, `<nav>`, `<main>`, `<footer>`) and keep a single logical `<h1>` -> `<h2>` -> `<h3>` outline.
- Ensure every form field has an explicit `<label>`, every icon-only button has an `aria-label`, and modals trap focus + close on `Escape`.
- Verify readable contrast (>= 4.5:1 for body text, >= 3:1 for large headings and UI boundaries) and visible `:focus-visible` outlines.

## 3. Production Completeness
- Verify responsiveness cleanly at `375px` (mobile), `768px` (tablet), and `1280px+` (desktop) — zero horizontal overflow.
- Design real **empty, loading, and error states** rather than leaving blank boxes or unhandled promises.
- Run build / typecheck / lint before declaring done and fix any console warnings or broken assets.
