---
name: jj-web-taste
description: >-
  Anti-AI-slop visual design system covering deliberate aesthetic direction,
  typography pairing, color restraint, asymmetric layout rhythm, and a
  pre-ship Tab Test audit. Use when designing, building, or redesigning any
  web UI, landing page, or app interface.
---

# JJ Web Taste (Anti-AI-Slop Design System)

Distilled from `Leonxlnx/taste-skill`, `pbakaus/impeccable`, and `anthropics/skills/frontend-design`.

## 1. Commit to a Visual Thesis First
Read the domain and pick **one** clear aesthetic lane before coding:
- **Editorial / Print**: Warm paper or stark white/ink, expressive serif display + crisp sans body, thin hairlines (`1px`), generous margins, asymmetric columns.
- **Swiss / Industrial Tool**: High-contrast monochrome + one razor accent, tight grid discipline, tabular numerals (`font-variant-numeric: tabular-nums`), sharp `0–4px` corners.
- **Warm Studio / Tactile**: Warm stone/sand/espresso neutrals, subtle grain or layered surface depth, calm whitespace, restrained organic radii.
- **High-Craft Dark Studio**: True charcoal/obsidian surfaces (never generic `slate-900` + purple glow), crisp border luminance (`rgba(255,255,255,0.08)`), restrained single accent.

## 2. Hard Anti-Slop Banlist
Never ship these unless the user explicitly asks for them:
- Purple/indigo/blue radial glows behind headlines or gradient-clipped display text.
- Floating pill badges with sparkle/star icons above every section heading.
- Cookie-cutter 3-column identical `rounded-2xl` feature cards with centered icon-in-circle headers.
- Default `Inter` / `Roboto` / `Open Sans` alone without deliberate pairing and weight contrast.
- Status-chip soup (colored pills on every row), generic `"Acme Corp"` logos, or invented vanity stats (`+240%`, `99.99%`).
- Uniform heavy drop shadows on every container (`shadow-lg` everywhere).

## 3. Typography, Color & Layout Discipline
- **Typography**: Pair a distinct display font (e.g., *Instrument Serif*, *Fraunces*, *Syne*, *Space Grotesk*, *Plus Jakarta Sans*, *Newsreader*, *JetBrains Mono*) with a readable body face. Use tight headline tracking (`-0.02em` to `-0.04em`), tight display line-height (`1.05–1.15`), and comfortable prose width (`60–70ch`).
- **Color**: 90% neutral surfaces/text, 1 dominant brand tone, max 1 sharp accent. Derive shades deliberately rather than grabbing random Tailwind primaries.
- **Layout**: Vary section rhythm (full-bleed hero -> editorial split -> structured list/table -> focused CTA). Use whitespace and alignment instead of boxing every paragraph in a card.
- **Radius Cohesion**: Choose a clear corner language (e.g., sharp `0–2px` containers + pill buttons, OR consistent `8px` architectural geometry) rather than `rounded-2xl` on everything.

## 4. Pre-Ship Anti-Slop Gate
Before finishing any UI, run four quick checks:
1. **The Tab Test**: Placed next to five generic AI SaaS sites, would this stand out immediately? If not, break symmetry, sharpen typography, or shift surface tone.
2. **Radius & Shadow Audit**: Remove redundant wrappers, nested cards, and mushy shadows.
3. **Color Audit**: Confirm zero stray `indigo-500/600` or rainbow badge clutter.
4. **Content Realism**: Replace filler fluff with concise, domain-authentic copy.
