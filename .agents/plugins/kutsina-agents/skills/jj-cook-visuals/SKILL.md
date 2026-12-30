---
name: jj-cook-visuals
description: >-
  Pipeline for creating dynamic, interactive food-cutting visuals: overhead
  real-life produce photography, cross-section cut states, transparent PNG
  cutouts, and SVG polygon piece-splitting physics on an interactive cutting
  board.
---

# JJ-Cook Interactive Food Visuals Pipeline

## 1. Real-Life Produce Sprite Standards
- **Camera**: Strictly 90° flat-lay top-down overhead macro food photography on a solid pure-white (`#FFFFFF`) seamless backdrop, soft diffused daylight, zero text, zero grid lines.
- **Anatomical Alignment** (mandatory so cut guides match real geometry):
  - Alliums (`onion`, `shallot`): stem tip pointing **UP**, fuzzy root disc pointing **DOWN**.
  - Roots, stalks, beans, herbs (`carrot`, `daikon`, `celery`, `zucchini`, `eggplant`, `jalapeno`, `long-bean`, `scallion`, `chive`, `basil`, `cilantro`): oriented **strictly horizontally left-to-right**.
  - Cross-section halves (`*-half.png`): laid flat cut-side **UP** in the exact same orientation as their whole counterpart so step transitions feel continuous.
- **Clean Cutout**:
  - Remove exterior white/neutral-gray background via border BFS flood-fill using normalized HSV saturation (`(max - min) / max`) so vibrant produce loses 100% of studio floor shadow while pale produce (`daikon`, `garlic`, `scallion`, `cabbage`) preserves crisp white/ivory skin and converts only exterior neutral shadow to soft translucent alpha.
  - Trim transparent padding tightly and resize max dimension to ~520px PNG for Retina crispness at lean file sizes.

## 2. Dynamic Piece-Splitting Architecture (4-Step Visual Physics)
Never render a cut as a static line painted over an unchanging image. Drive real visual transformation across steps:
- **Step 0 (Whole / Trim)**: Render the intact whole photograph with high-contrast double-stroked cut guides (cream halo + animated vermilion dashes) showing the trim or primary split line.
- **Step 1 (Trimmed / Halved)**:
  - Swap to the **real cross-section photo** (`<key>-half.png`) whenever available for halved produce (`onion`, `tomato`, `mango`, `avocado`, `strawberry`, `kiwi`, `lemon`, `bell-pepper`).
  - Physically **detach trimmed waste ends** (offset + slight rotation + dimmed opacity) or **separate left/right halves** along the split axis using clipped `<g>` SVG fragments with smooth GPU `transform` transitions.
- **Step 2 (Primary Slices / Planks)**:
  - Split the produce photograph into individual `<clipPath>` strip/wedge/cheek fragments and fan them smoothly apart along the cut normal so each slice visibly separates on the board.
- **Step 3 (Target Finish)**:
  - **2D dice/cubes** (`brunoise`, `dice-concasse`, `cheek-cube`, `mince-crush`): clip into a 2D grid of individual photo tiles that expand outward cleanly from the center with micro-angles and inner-flesh rim strokes.
  - **Radial cuts** (`wedges`, `pole-to-pole`): clip into angular wedge sectors. For `pole-to-pole`, keep the root end anchored closer while fanning the outer tips so users visually grasp why the root holds onion layers together.
  - **Oblique / Bias / Strips** (`bias`, `rangiri`, `julienne`, `paysanne-rounds`, `chiffonade`, `sengiri`): clip into slanted or parallel bands that fan neatly apart along the cutting board.

## 3. Legibility & Tactile Polish
- Always stroke active cut guides with a warm-white outer halo (`#FFFDF9`) underneath the vermilion dashed stroke so guides read cleanly over dark eggplant, crimson tomato, and pale daikon alike.
- Use realistic brushed-steel knife gradients and an anatomical tucked claw hand (never abstract circles) positioned on the safe side of the active cut line.
- Honor `prefers-reduced-motion` and keep an optional `Photo / Blueprint` toggle for high-contrast study.
