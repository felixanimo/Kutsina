import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Carrot,
  ChefHat,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Crosshair,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AppMode, CuisineId, LearnerMode } from '../types';
import { CUISINES, DISHES, KNIFE_CUTS, getCuisineMeta } from '../data/kutsinaData';
import { CuttingBoardSVG } from './CuttingBoardSVG';
import { sortedIngredients } from './DishStudio';

interface HomeShowcaseProps {
  learnerMode: LearnerMode;
  onNavigate: (mode: AppMode) => void;
  onOpenDish: (dishId: string) => void;
  onOpenCuisine: (cuisine: CuisineId) => void;
  onOpenCut: (cutId: string) => void;
  onSelectLens: (lens: LearnerMode) => void;
  onOpenBasics: () => void;
  onTriggerDemoTimer: () => void;
}

const SECTION_IDS = [
  { id: 'home-hero', label: 'Start' },
  { id: 'home-spotlight', label: 'Spotlight' },
  { id: 'home-philosophy', label: 'Built For' },
  { id: 'home-cuisines', label: 'Cuisines' },
  { id: 'home-arsenal', label: 'Arsenal' },
  { id: 'home-portals', label: 'Explore' },
] as const;

const STORY_TABS = [
  {
    num: '01',
    id: 'home' as const,
    tabLabel: 'Home Cooks',
    eyebrow: 'Curious beginners · everyday kitchens',
    headline: 'Stop guessing every slice.',
    body: 'See why a root-intact onion stays whole in Sinigang, why thick radish bias never turns to mush, and follow calm step-by-step cuts that build instant kitchen confidence.',
    cta: 'Use Home Cook Mode',
    icon: Sparkles,
  },
  {
    num: '02',
    id: 'student' as const,
    tabLabel: 'Culinary Students',
    eyebrow: 'Precision · bevels · mise en place',
    headline: 'Train muscle memory with mm discipline.',
    body: 'Switch on Student Mode to auto-lock the millimeter grid, speed up the drill cadence, and surface exact blade angles and ±2 mm exam practice bands across every classic cut.',
    cta: 'Use Student Mode',
    icon: GraduationCap,
  },
  {
    num: '03',
    id: 'comfort' as const,
    tabLabel: 'Comfort (55+)',
    eyebrow: 'Accessibility-first · zero rush',
    headline: 'New skills at a calm, readable pace.',
    body: 'Bigger Fraunces & Jakarta typography, high-contrast cues, generous 50px tap targets, and a gentle 4.2-second step cadence designed so anyone can learn comfortably on phone or tablet.',
    cta: 'Use Comfort Mode',
    icon: HeartHandshake,
  },
  {
    num: '04',
    id: 'bubble' as const,
    tabLabel: 'Bubblehead Alerts',
    eyebrow: 'Web-to-mobile · Messenger-style companion',
    headline: 'Never miss a simmer while you prep.',
    body: 'Pin waiting stages straight into the floating Bubblehead. Drag it to either edge — when time runs out, it pulses, chimes, and pops a speech notification right beside your thumb.',
    cta: 'Test 5s Bubblehead Alert',
    icon: Bell,
  },
] as const;

const PORTALS = [
  {
    mode: 'cook' as AppMode,
    eyebrow: '14 Knife-First Dishes',
    title: 'Cook by Dish',
    sub: 'Guided prep order & stovetop finish',
    icon: ChefHat,
    tone: 'cook',
  },
  {
    mode: 'train' as AppMode,
    eyebrow: 'Levels 1 → 4 · Drills',
    title: 'Training Ground',
    sub: 'Practice produce, mm ruler & rubrics',
    icon: Crosshair,
    tone: 'train',
  },
  {
    mode: 'ingredient' as AppMode,
    eyebrow: 'Cross-Cuisine Matrix',
    title: 'Ingredients',
    sub: 'One onion, four completely different cuts',
    icon: Carrot,
    tone: 'ingredient',
  },
  {
    mode: 'library' as AppMode,
    eyebrow: '16 Cuts · Easy to Hard',
    title: 'Techniques',
    sub: 'Visual ladder, mm specs, and rhythm drills',
    icon: BookOpen,
    tone: 'library',
  },
  {
    mode: 'prep' as AppMode,
    eyebrow: 'Progress & Instinct',
    title: 'My Board',
    sub: 'Track active dishes & test your knife eye',
    icon: ClipboardCheck,
    tone: 'prep',
  },
] as const;

export function HomeShowcase({
  learnerMode,
  onNavigate,
  onOpenDish,
  onOpenCuisine,
  onOpenCut,
  onSelectLens,
  onOpenBasics,
  onTriggerDemoTimer,
}: HomeShowcaseProps) {
  const [activeSec, setActiveSec] = useState<string>(SECTION_IDS[0].id);
  const [storyIdx, setStoryIdx] = useState(0);
  const [cuisineIdx, setCuisineIdx] = useState(0);
  const [cutIdx, setCutIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  const featuredDish = useMemo(
    () => DISHES.find((d) => d.id === 'sinigang-na-baboy') ?? DISHES[0],
    []
  );
  const spotlightGrid = useMemo(
    () =>
      ['tonkatsu-cabbage-slaw', 'french-onion-soup', 'pico-de-gallo', 'pad-thai']
        .map((id) => DISHES.find((d) => d.id === id))
        .filter((d): d is NonNullable<typeof d> => Boolean(d)),
    []
  );
  const arsenalCuts = useMemo(() => KNIFE_CUTS.slice(0, 7), []);

  const activeStory = STORY_TABS[storyIdx];
  const activeCuisine = CUISINES[cuisineIdx];
  const activeCut = arsenalCuts[cutIdx];
  const activeCuisineCount = useMemo(
    () => DISHES.filter((d) => d.cuisine === activeCuisine.id).length,
    [activeCuisine.id]
  );
  const activeCuisineSample = useMemo(
    () => DISHES.find((d) => d.cuisine === activeCuisine.id) ?? DISHES[0],
    [activeCuisine.id]
  );
  const activeCuisineHero = useMemo(
    () => sortedIngredients(activeCuisineSample)[1] ?? sortedIngredients(activeCuisineSample)[0],
    [activeCuisineSample]
  );

  // Sync vertical dot rail with currently visible scroll-snap screen
  useEffect(() => {
    const sections = SECTION_IDS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!sections.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best) setActiveSec(best.target.id);
      },
      { threshold: [0.35, 0.6, 0.85] }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const featuredHero = sortedIngredients(featuredDish)[2] ?? sortedIngredients(featuredDish)[0];

  return (
    <div className="home-snap-shell" ref={rootRef}>
      {/* Sleek vertical progress dot rail portaled to body so transforms never trap position:fixed */}
      {typeof document !== 'undefined' &&
        createPortal(
          <nav className="home-dot-rail" aria-label="Homepage sections">
            {SECTION_IDS.map((s, idx) => (
              <button
                key={s.id}
                className={`home-dot${activeSec === s.id ? ' is-active' : ''}`}
                onClick={() => scrollToSection(s.id)}
                aria-label={`Jump to ${s.label}`}
                title={s.label}
              >
                <span className="home-dot-pip" />
                <span className="home-dot-label mono">
                  {String(idx + 1).padStart(2, '0')} · {s.label}
                </span>
              </button>
            ))}
          </nav>,
          document.body
        )}

      {/* SCREEN 01 — Grand Hero (Where Winds Meet–inspired full viewport lock) */}
      <section id="home-hero" className="home-screen home-hero">
        <div className="home-hero-backdrop" aria-hidden="true">
          <div className="home-hero-board">
            <CuttingBoardSVG
              compact
              shapeKey="daikon"
              patternKey="bias"
              step={3}
              targetMm="8–10 mm"
              label="Hero backdrop diagram"
            />
          </div>
          <div className="home-hero-board home-hero-board-right">
            <CuttingBoardSVG
              compact
              shapeKey="tomato"
              patternKey="wedges"
              step={3}
              targetMm="14–16 mm"
              label="Hero backdrop diagram"
            />
          </div>
        </div>

        <div className="home-hero-inner">
          <p className="home-eyebrow mono">Learn to Handle a Knife · Cook Knife-First Dishes</p>
          <h1 className="home-display-title">
            <span className="home-script">Master the blade</span>
            <strong>KUTSINA</strong>
          </h1>
          <p className="home-hero-sub">
            Start with safe grip and board control, then practice real knife skills by cooking <strong>14 dishes</strong> built around blade work — from first chop to stovetop finish.
          </p>

          <div className="home-hero-ctas">
            <button className="home-cta-primary" onClick={() => onNavigate('train')}>
              <Crosshair size={18} aria-hidden="true" /> Open Training Ground
            </button>
            <button className="home-cta-secondary" onClick={() => onNavigate('cook')}>
              <ChefHat size={17} aria-hidden="true" /> Practice by Cooking
            </button>
            <button className="home-cta-secondary" onClick={onOpenBasics}>
              <ShieldCheck size={17} aria-hidden="true" /> Module 0: Safety
            </button>
          </div>

          <ul className="home-hero-metrics mono">
            <li>14 Knife-First Dishes</li>
            <li>16 Cuts (Easy → Hard)</li>
            <li>6 Cuisines</li>
            <li>Bubblehead Timers</li>
          </ul>
        </div>

        <button className="home-scroll-cue" onClick={() => scrollToSection('home-spotlight')}>
          <span className="mono">Scroll down to explore</span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      </section>

      {/* SCREEN 02 — Featured Dish Spotlight + 2×2 Preview Grid */}
      <section id="home-spotlight" className="home-screen home-spotlight">
        <div className="home-container">
          <button className="home-spotlight-banner" onClick={() => onOpenDish(featuredDish.id)}>
            <div className="home-spotlight-copy">
              <span className="home-banner-pill mono">All 14 Dishes · Intro → Prep → Cook</span>
              <h2>{featuredDish.name}</h2>
              <p>
                Every dish now walks you from safe grip &amp; scaled ingredients through guided knife cuts, flavor story, and stovetop finish synced to Bubblehead timers.
              </p>
              <span className="home-inline-cta">
                Open interactive guide <ArrowRight size={16} aria-hidden="true" />
              </span>
            </div>
            <div className="home-spotlight-art">
              <CuttingBoardSVG
                compact
                shapeKey={featuredHero.shapeKey}
                patternKey={featuredHero.patternKey}
                step={3}
                targetMm={featuredHero.targetMm}
                label={`${featuredDish.name} preview`}
              />
            </div>
          </button>

          <div className="home-section-head">
            <span className="home-section-tab mono">Featured Prep Guides</span>
            <button className="home-more-btn" onClick={() => onNavigate('cook')}>
              More dishes <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="home-spotlight-grid">
            {spotlightGrid.map((d) => (
              <button key={d.id} className="home-news-card" onClick={() => onOpenDish(d.id)}>
                <div className="home-news-meta mono">
                  <span className={`dot dot-${d.cuisine}`} aria-hidden="true" />
                  <span>{getCuisineMeta(d.cuisine).name}</span>
                  <span>·</span>
                  <span><Clock size={12} aria-hidden="true" /> {d.prepMinutes}m</span>
                </div>
                <h3>{d.name}</h3>
                <p>{d.localSubtitle}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SCREEN 03 — Dark Editorial Philosophy + 01–04 Bottom Tabs */}
      <section id="home-philosophy" className="home-screen home-dark home-philosophy">
        <div className="home-container home-phil-inner">
          <div className="home-phil-copy" key={activeStory.id}>
            <p className="home-eyebrow mono">{activeStory.eyebrow}</p>
            <h2>{activeStory.headline}</h2>
            <p className="home-phil-body">{activeStory.body}</p>
            <div className="home-phil-actions">
              <button
                className="home-cta-gold"
                onClick={() => {
                  if (activeStory.id === 'bubble') onTriggerDemoTimer();
                  else onSelectLens(activeStory.id);
                }}
              >
                <activeStory.icon size={16} aria-hidden="true" />
                {activeStory.id !== 'bubble' && learnerMode === activeStory.id
                  ? `${activeStory.tabLabel} Active`
                  : activeStory.cta}
              </button>
              <button className="home-cta-ghost-dark" onClick={() => onNavigate('cook')}>
                Browse dishes <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="home-phil-emblem" aria-hidden="true">
            <div className="home-phil-ring">
              <activeStory.icon size={64} strokeWidth={1.3} />
              <span className="mono">{activeStory.num}</span>
            </div>
          </div>
        </div>

        <div className="home-story-tabs" role="tablist" aria-label="Who Kutsina is built for">
          {STORY_TABS.map((t, i) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={storyIdx === i}
              className={`home-story-tab${storyIdx === i ? ' is-active' : ''}`}
              onClick={() => setStoryIdx(i)}
            >
              <span className="mono home-story-num">{t.num}</span>
              <span className="home-story-name">{t.tabLabel}</span>
            </button>
          ))}
        </div>
      </section>

      {/* SCREEN 04 — Interactive 6-Cuisine Journey Route */}
      <section id="home-cuisines" className="home-screen home-cuisines">
        <div className="home-container home-cuisines-inner">
          <div className="home-cuisines-grid" key={activeCuisine.id}>
            <div className="home-cuisine-card">
              <p className="home-eyebrow mono">
                <span className={`dot dot-${activeCuisine.id}`} aria-hidden="true" />
                Cuisine Journey · {activeCuisine.signatureBlade}
              </p>
              <h2>{activeCuisine.name} Knife Philosophy</h2>
              <p className="home-cuisine-desc">{activeCuisine.knifePhilosophy}</p>
              <button className="home-cta-primary" onClick={() => onOpenCuisine(activeCuisine.id)}>
                Explore {activeCuisineCount} {activeCuisine.name} {activeCuisineCount === 1 ? 'dish' : 'dishes'} <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>

            <button
              className="home-cuisine-preview"
              onClick={() => onOpenDish(activeCuisineSample.id)}
              aria-label={`Open ${activeCuisineSample.name}`}
            >
              <div className="home-cuisine-preview-board">
                <CuttingBoardSVG
                  compact
                  shapeKey={activeCuisineHero.shapeKey}
                  patternKey={activeCuisineHero.patternKey}
                  step={3}
                  targetMm={activeCuisineHero.targetMm}
                  label={`${activeCuisineSample.name} cut preview`}
                />
                <span className={`cuisine-badge badge-${activeCuisine.id}`}>
                  Signature Dish
                </span>
              </div>
              <div className="home-cuisine-preview-body">
                <p className="mono home-cuisine-preview-meta">
                  {activeCuisineSample.ingredients.length} cuts · {activeCuisineSample.prepMinutes} min · {activeCuisineSample.difficulty}
                </p>
                <h3>{activeCuisineSample.name}</h3>
                <p>{activeCuisineSample.localSubtitle}</p>
                <span className="home-inline-cta-dark">
                  Inspect dish <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>
        </div>

        <div className="home-route-wrap">
          <div className="home-route-line" aria-hidden="true" />
          <div className="home-route-nodes" role="tablist" aria-label="Cuisine journey stops">
            {CUISINES.map((c, i) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={cuisineIdx === i}
                className={`home-route-node${cuisineIdx === i ? ' is-active' : ''}`}
                onClick={() => setCuisineIdx(i)}
              >
                <span className="home-route-dot-shell" aria-hidden="true">
                  <span className={`home-route-dot dot-${c.id}`} />
                </span>
                <span className="home-route-label">{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SCREEN 05 — Knife & Technique Arsenal Selector */}
      <section id="home-arsenal" className="home-screen home-dark home-arsenal">
        <div className="home-container home-arsenal-main" key={activeCut.id}>
          <div className="home-arsenal-copy">
            <p className="home-eyebrow mono">
              Technique Arsenal · {activeCut.targetMm} · {activeCut.bladeAngleDeg}° bevel
            </p>
            <h2>{activeCut.name}</h2>
            <p className="home-arsenal-desc">{activeCut.whyItMatters}</p>
            <div className="home-arsenal-specs mono">
              <span>{activeCut.recommendedKnife}</span>
              <span>·</span>
              <span>{activeCut.motion}</span>
            </div>
            <button className="home-cta-gold" onClick={() => onOpenCut(activeCut.id)}>
              Practice {activeCut.name} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="home-arsenal-preview">
            <CuttingBoardSVG
              compact
              shapeKey={activeCut.demoShapeKey}
              patternKey={activeCut.patternKey}
              step={3}
              targetMm={activeCut.targetMm}
              bladeAngleDeg={activeCut.bladeAngleDeg}
              label={`${activeCut.name} cut diagram`}
            />
          </div>
        </div>

        <div className="home-arsenal-strip" role="tablist" aria-label="Select knife technique">
          {arsenalCuts.map((c, i) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cutIdx === i}
              className={`home-arsenal-tile${cutIdx === i ? ' is-active' : ''}`}
              onClick={() => setCutIdx(i)}
            >
              <span className="mono">{c.targetMm}</span>
              <strong>{c.name}</strong>
            </button>
          ))}
        </div>
      </section>

      {/* SCREEN 06 — 4-Column Vertical Split Feature Portals */}
      <section id="home-portals" className="home-screen home-portals">
        <div className="home-portal-grid">
          {PORTALS.map((p) => (
            <button
              key={p.mode}
              className={`home-portal-col portal-${p.tone}`}
              onClick={() => onNavigate(p.mode)}
            >
              <div className="home-portal-content">
                <span className="home-portal-icon">
                  <p.icon size={28} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <p className="mono home-portal-eyebrow">{p.eyebrow}</p>
                <h2>{p.title}</h2>
                <p className="home-portal-sub">{p.sub}</p>
                <span className="home-portal-cta mono">
                  Open <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
