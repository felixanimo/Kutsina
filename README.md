# Kutsina

**Kutsina** (*kusina* + *kutsilyo*) is an interactive web and mobile-first culinary studio designed to teach **how to handle a knife safely**, **climb a structured training ladder**, and **practice real knife skills by cooking dishes built on blade work**.

Built in React 19, TypeScript, Vite 6, handcrafted SVG cutting boards, and pure CSS + Web Audio APIs with zero bloat.

## Core Connected Loop

Every tab connects directly to the next — zero dead ends:

1. **`Home`** — 6-screen scroll-locked editorial showcase (*Hero · Featured Spotlight · Built-For Audience Tabs · 6-Cuisine Journey · Technique Arsenal · 5-Column Portal Grid*).
2. **`Cook`** — **14 knife-first dishes** across **6 cuisines** (Filipino, Japanese, French, Mexican, Thai, Italian). Every dish runs the complete **`Intro → Prep Mode → Stovetop Cook & Plate`** loop with serving scaler (`2 / 4 / 6`), flavor bars, cultural story, *Aha Mistake vs. Chef Fix*, scrap reuse, forgiving swaps, **Save Dinner** rescue tips, **Screen Wake Lock**, **Voice Read-Aloud**, and **1-tap Bubblehead timers**.
3. **`Train` (Knife Training Ground)** — 4-tier curriculum (**Level 1 Foundation → Level 4 Line-Cook Mastery**) using affordable practice produce, a 3-check safety gate, live **SVG Mastery Ring**, **schematic `mm` tolerance self-check ruler**, **5 Handling & Body-Mechanics drills**, **4-dimension self-scoring rubric**, **Rhythm Pacer**, and **printable scorecard**.
4. **`Ingredients`** — Cross-cuisine comparator showing how one vegetable, fruit, herb, or aromatic transforms across dishes, linked straight to both the **Dish Cut** and matching **Technique Guide**.
5. **`Techniques`** — **16 visual knife cuts** ordered strictly **easiest → hardest** (`01 Mince & Crush` → `16 Fine Brunoise`) with live SVG cutting-board previews, difficulty tiers (`T1–T3`), millimeter scales, **Left-Handed Mirror Mode**, **Voice Read-Aloud**, and adaptive **Rhythm Pacer**.
6. **`My Board`** — Unified personal kitchen hub surfacing **Module 0 Safety Warmup** status, **Training Ground** drill & rubric mastery, active dish progress, **Bubblehead** alert test, and the left-hand-aware knife instinct quiz.

## Cross-Cutting Features

- **Module 0: Safe Knife Handling & Blade Care** — 5-point 1-minute warmup (damp towel anchor, pinch grip, claw fence, sharp vs. dull / safe park, joint-friendly swaps), honing & bevel-angle specs (`20°` Western / `15°` Japanese), and printable sheet.
- **Learner Lenses (`Home` · `Student` · `Comfort 55+`)** — persisted in `localStorage`; adapts typography, tap target size (`50px` in Comfort), auto-step cadence (`1.9s / 2.6s / 4.2s`), `mm` grid auto-on, and Rhythm Pacer range.
- **Messenger-Style Floating Bubblehead** — draggable circle that snaps to left/right edge, tracks parallel timers with an SVG progress ring, pulses with a speech toast, double copper-pot Web Audio chime, `aria-live` alert, and optional OS notifications.
- **Left-Handed Mirror Mode** — mirrors produce, cut guides, knife, and claw cleanly while keeping ruler & chip labels readable.
- **Top-Left Live Search** — positioned beside `Home` and filters dishes/cuts live across the catalog.
- **9-Layer CSS Z-Index Architecture** — explicit `--z-*` tokens with `isolation: isolate` and `prefers-reduced-motion` safety.

## Getting Started

### Option A — One-Click Windows Launcher
Double-click **`Start-Kutsina-5173.bat`** to start the dev server on `http://localhost:5173/` in an independent window that stays open even if your editor closes.

### Option B — Command Line
```bash
npm install
npm run dev -- --port 5173
```

Build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```text
Kutsina/
├── Start-Kutsina-5173.bat
├── public/
│   ├── kutsina-icon.svg
│   └── manifest.webmanifest
├── src/
│   ├── components/
│   │   ├── BubbleheadDock.tsx      # Draggable floating timer companion
│   │   ├── CutLibrary.tsx          # 16 visual cuts easiest -> hardest
│   │   ├── CuttingBoardSVG.tsx     # Interactive SVG board + LH mirror
│   │   ├── DishStudio.tsx          # Compact Cook catalog + Intro/Prep/Cook flow
│   │   ├── GuidedCut.tsx           # Step player, Voice Read-Aloud & LH toggle
│   │   ├── HomeShowcase.tsx        # 6-screen WWM-inspired editorial Home
│   │   ├── IngredientCompare.tsx   # Cross-cuisine ingredient matrix
│   │   ├── KnifeBasics.tsx         # Module 0 safety warmup & blade care
│   │   ├── PrepAndQuiz.tsx         # Unified My Board hub & instinct quiz
│   │   ├── RhythmPacer.tsx         # Adaptive Web Audio cadence guide
│   │   └── TrainingGround.tsx      # L1-L4 drills, tolerance ruler & rubric
│   ├── data/
│   │   ├── dishGuides.ts           # All 14 dish guides, stories & cook steps
│   │   └── kutsinaData.ts          # Cuisines, dishes, 16 cuts, produce & quiz
│   ├── styles/app.css              # Unified theme, 9-layer stack & print CSS
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── index.html
├── package.json
└── vite.config.ts
```
