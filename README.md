# Kutsina

**Kutsina** (*kusina* + *kutsilyo*) is an interactive web and mobile prototype that teaches **how and why** to slice vegetables, fruits, aromatics, and herbs based on **what cuisine** and **what dish** you are cooking.

Instead of teaching knife cuts in isolation, Kutsina connects every cut directly to heat transfer, texture, flavor release, and culinary tradition — from diagonal bias-cut green beans in Filipino *Sinigang* and oblique *rangiri* carrots in Japanese stews, to pole-to-pole sliced onions for French onion soup and diced mango cheeks for Mexican ceviche.

## Key Features

- **Cook by Cuisine & Dish**: Browse curated dishes across Filipino, Japanese, French, Mexican, Thai, and Italian cuisines with complete ingredient prep breakdowns.
- **Ingredient-First Comparator**: Pick any vegetable, fruit, herb, or aromatic (e.g., onion, carrot, mango, tomato, garlic, ginger, scallion, daikon, avocado, bell pepper) and compare how different dishes demand different cuts.
- **Interactive Cutting Board Visualizer**: Custom SVG board diagrams with millimeter geometry, blade angles, cut guide overlays, and step-by-step progression from whole produce to finished cut.
- **Culinary "Why" & Safety Cues**: Explains cell-wall chemistry, surface-area browning, recommended knife type (Chef's, Santoku, Nakiri, Paring), claw-grip posture, and common mistakes to avoid.
- **Dish Prep Checklist & Hands-Free Guided Steps**: Step through every ingredient in a dish in proper kitchen prep order, checking off cuts as you go.
- **Cut Library & Rhythm Trainer**: Filterable knife-cut reference with millimeter scale + a visual cadence pacer for steady, safe knife strokes.
- **Mobile-First PWA Shell**: Designed for a phone propped next to your cutting board (bottom navigation, high-contrast touch targets, `manifest.webmanifest`) and responsive on desktop.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Tech Stack

- **React 19** + **TypeScript** + **Vite 6**
- Custom modular CSS design system (no runtime CSS-in-JS overhead)
- Handcrafted interactive SVG cutting-board diagrams & `lucide-react` icons

## Project Structure

```text
Kutsina/
├── public/
│   ├── kutsina-icon.svg
│   └── manifest.webmanifest
├── src/
│   ├── data/            # Cuisines, dishes, ingredients, and knife-cut taxonomy
│   ├── components/      # Interactive cutting board, dish views, cut library, rhythm trainer
│   ├── styles/          # Editorial culinary design tokens & responsive layout
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```
