# Kutsina Agents Plugin (`jj-cook` & `jj-web`)

This branch packages the custom Antigravity subagents and skills used to build **Kutsina** so collaborators can test and extend them directly inside the repository.

## What's Included

- **Subagents (`agents/`)**
  - **`jj-cook`** — Culinary craft, global knife-skills pedagogy, produce anatomy, and dynamic sliced-produce visual design.
  - **`jj-web`** — Anti-AI-slop design engineering, editorial web craft, GPU micro-interactions, and React/a11y engineering.
- **Skills (`skills/`)**
  - `jj-cook-knife` — Produce anatomy, grain rules, millimeter scale analogies, cuisine cut taxonomy, and safety posture.
  - `jj-cook-visuals` — Overhead produce photography standards, clean transparent cutout pipeline, cross-section cut states, and SVG polygon piece-splitting physics.
  - `jj-web-taste` — Deliberate visual direction, typography, color restraint, layout rhythm, and anti-slop audits.
  - `jj-web-motion` — Tactile micro-interactions, GPU-only transforms, natural curves, and reduced-motion accessibility.
  - `jj-web-perf` — React/Vite bundle hygiene, semantic HTML, responsive design, and WCAG accessibility.
- **Workspace Routing (`rules/AGENTS.md`)** — Automatically routes culinary and frontend tasks to `jj-cook` and `jj-web`.

## How Collaborators Can Test Them

1. **Checkout this branch and open Kutsina as your workspace in Antigravity:**
   ```bash
   git fetch origin agents
   git checkout agents
   ```
   Antigravity automatically discovers `.agents/plugins/kutsina-agents/` from the workspace root — no extra setup needed.

2. **Try sample prompts:**
   - *"Have `jj-cook` add Korean Bibimbap with julienne zucchini and matchstick carrots, including full dish guide steps."*
   - *"Have `jj-cook` audit our onion and garlic cuts for culinary accuracy and grain direction."*
   - *"Have `jj-web` polish the mobile layout and animations on the Techniques detail view."*

3. **Optional — Install globally across all your projects:**
   Copy `.agents/plugins/kutsina-agents/` into `~/.gemini/config/plugins/kutsina-agents/` and restart Antigravity.
