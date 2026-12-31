import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Carrot, ChefHat, ClipboardCheck, GraduationCap, HeartHandshake, Home, Moon, Search, Sun, Utensils, X } from 'lucide-react';
import type { AppMode, CuisineId, KitchenTimer, LearnerMode } from './types';
import { DISHES } from './data/kutsinaData';
import { HomeShowcase } from './components/HomeShowcase';
import { DishStudio, sortedIngredients } from './components/DishStudio';
import { IngredientCompare } from './components/IngredientCompare';
import { CutLibrary } from './components/CutLibrary';
import { PrepAndQuiz } from './components/PrepAndQuiz';
import { BubbleheadDock } from './components/BubbleheadDock';
import { KnifeBasicsDrawer } from './components/KnifeBasics';
import { useMagneticPill } from './hooks/useMagneticPill';
import { useLiquidRipple } from './hooks/useLiquidRipple';
import { useScrollDepth } from './hooks/useScrollDepth';
import { initClickOriginTracker, runCircleTransition } from './utils/circleTransition';

const STORAGE_KEY = 'kutsina.checked.v1';
const LENS_STORAGE_KEY = 'kutsina.learnerMode.v1';
const LH_STORAGE_KEY = 'kutsina.leftHanded.v1';
const THEME_STORAGE_KEY = 'kutsina.theme.v1';

const NAV: { id: AppMode; label: string; short: string; icon: typeof ChefHat }[] = [
  { id: 'home', label: 'Home', short: 'Home', icon: Home },
  { id: 'cook', label: 'Cook', short: 'Cook', icon: ChefHat },
  { id: 'ingredient', label: 'Ingredients', short: 'Produce', icon: Carrot },
  { id: 'library', label: 'Techniques', short: 'Cuts', icon: BookOpen },
  { id: 'prep', label: 'My Board', short: 'Board', icon: ClipboardCheck },
];

const LENSES: { id: LearnerMode; label: string; icon: typeof Utensils; hint: string }[] = [
  { id: 'home', label: 'Everyday', icon: Utensils, hint: 'Calm, everyday home cooking' },
  { id: 'student', label: 'Student', icon: GraduationCap, hint: 'Specs, mm grid & drill pace' },
  { id: 'comfort', label: 'Comfort', icon: HeartHandshake, hint: 'High-contrast reading & calm pace (55+)' },
];

function loadChecked(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function loadLearnerMode(): LearnerMode {
  try {
    const raw = localStorage.getItem(LENS_STORAGE_KEY);
    if (raw === 'home' || raw === 'student' || raw === 'comfort') return raw;
  } catch {
    /* ignore */
  }
  return 'home';
}

export default function App() {
  const [mode, setMode] = useState<AppMode>('home');
  const [dishId, setDishId] = useState<string | null>(null);
  const [ingredientId, setIngredientId] = useState<string | null>(null);
  const [cutId, setCutId] = useState<string | null>(null);
  const [checked, setChecked] = useState<Set<string>>(loadChecked);
  const [learnerMode, setLearnerMode] = useState<LearnerMode>(loadLearnerMode);
  const [leftHanded, setLeftHanded] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LH_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [basicsOpen, setBasicsOpen] = useState(false);
  const [timers, setTimers] = useState<KitchenTimer[]>([]);
  const [globalQuery, setGlobalQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState<CuisineId | 'all'>('all');
  const [navDir, setNavDir] = useState<'forward' | 'backward'>('forward');
  const prevModeRef = useRef<AppMode>('home');

  const topPill = useMagneticPill<HTMLElement>(mode);
  const bottomPill = useMagneticPill<HTMLElement>(mode);
  const lensPill = useMagneticPill<HTMLDivElement>(learnerMode);
  useLiquidRipple();
  useScrollDepth(mode);

  useEffect(() => initClickOriginTracker(), []);

  // Track directional delta whenever mode changes (even via buttons/portals/search)
  useEffect(() => {
    const prev = prevModeRef.current;
    if (prev !== mode) {
      const prevIdx = NAV.findIndex((n) => n.id === prev);
      const nextIdx = NAV.findIndex((n) => n.id === mode);
      setNavDir(nextIdx >= prevIdx ? 'forward' : 'backward');
      prevModeRef.current = mode;
    }
  }, [mode]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(LH_STORAGE_KEY, leftHanded ? '1' : '0');
    } catch {
      /* session-only */
    }
  }, [leftHanded]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...checked]));
    } catch {
      /* storage unavailable — progress is session-only */
    }
  }, [checked]);

  useEffect(() => {
    try {
      localStorage.setItem(LENS_STORAGE_KEY, learnerMode);
    } catch {
      /* storage unavailable */
    }
  }, [learnerMode]);

  // Global 1-second tick for Messenger-style Bubblehead timers
  useEffect(() => {
    const hasRunning = timers.some((t) => t.running && !t.done);
    if (!hasRunning) return;
    const id = window.setInterval(() => {
      setTimers((prev) =>
        prev.map((t) => {
          if (!t.running || t.done) return t;
          const next = t.remainingSeconds - 1;
          if (next <= 0) {
            return { ...t, remainingSeconds: 0, running: false, done: true };
          }
          return { ...t, remainingSeconds: next };
        })
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [timers]);

  useEffect(() => {
    // Instant scroll reset on tab change prevents smooth-scroll fighting the horizontal entrance animation
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [mode, dishId, cutId]);

  const toggleChecked = useCallback((id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const addTimer = useCallback((label: string, seconds: number, targetDishId?: string, dishName?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setTimers((prev) => [
      {
        id,
        label,
        dishId: targetDishId,
        dishName,
        totalSeconds: seconds,
        remainingSeconds: seconds,
        running: true,
        done: false,
      },
      ...prev.slice(0, 5),
    ]);
  }, []);

  const toggleTimer = useCallback((id: string) => {
    setTimers((prev) =>
      prev.map((t) => (t.id === id && !t.done ? { ...t, running: !t.running } : t))
    );
  }, []);

  const extendTimer = useCallback((id: string, extraSeconds: number) => {
    setTimers((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              totalSeconds: Math.max(t.totalSeconds, t.remainingSeconds + extraSeconds),
              remainingSeconds: t.remainingSeconds + extraSeconds,
              done: false,
              running: true,
            }
          : t
      )
    );
  }, []);

  const resetTimer = useCallback((id: string) => {
    setTimers((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, remainingSeconds: t.totalSeconds, done: false, running: true } : t
      )
    );
  }, []);

  const removeTimer = useCallback((id: string) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const ackDone = useCallback(() => {
    /* keep completed timer visible in panel until user dismisses or restarts */
  }, []);

  const applySelectDish = (id: string | null) => {
    setDishId(id);
    const dish = id ? DISHES.find((d) => d.id === id) : undefined;
    setIngredientId(dish ? sortedIngredients(dish)[0].id : null);
  };

  const selectDish = (id: string | null) => {
    runCircleTransition(() => applySelectDish(id));
  };

  const openDish = (id: string, ingId?: string) => {
    runCircleTransition(() => {
      applySelectDish(id);
      if (ingId) setIngredientId(ingId);
      setMode('cook');
    });
  };

  const openCut = (id: string) => {
    runCircleTransition(() => {
      setCutId(id);
      setMode('library');
    });
  };

  const goTo = (m: AppMode) => {
    if (m === mode && dishId === null && cutId === null) return;
    runCircleTransition(() => {
      if (m === mode) {
        if (m === 'cook') applySelectDish(null);
        if (m === 'library') setCutId(null);
      }
      setMode(m);
    });
  };

  const openCuisine = (c: CuisineId) => {
    runCircleTransition(() => {
      setCuisineFilter(c);
      applySelectDish(null);
      setMode('cook');
    });
  };

  const handleGlobalSearch = (value: string) => {
    setGlobalQuery(value);
    if (value.trim() && mode !== 'cook') {
      applySelectDish(null);
      setMode('cook');
    } else if (value.trim() && dishId) {
      applySelectDish(null);
    }
  };

  const activeDish = dishId ? DISHES.find((d) => d.id === dishId) : undefined;

  return (
    <div className={`app${mode === 'home' ? ' is-home-view' : ''}`} data-learner-mode={learnerMode} data-theme={theme}>
      <div className="atelier-backdrop" aria-hidden="true">
        <span className="atelier-orb atelier-orb-brass" />
        <span className="atelier-orb atelier-orb-chili" />
        <span className="atelier-orb atelier-orb-sage" />
        <span className="atelier-grain" />
      </div>
      <header className={`topbar topbar-v2${mode === 'home' ? ' is-home-top' : ''}`}>
        <div className="topbar-left">
          <button
            className="brand"
            onClick={() => {
              runCircleTransition(() => {
                applySelectDish(null);
                setCutId(null);
                setMode('home');
              });
            }}
            aria-label="Kutsina home"
          >
            <img src="/kutsina-icon.svg" alt="" width={30} height={30} />
            <span className="brand-word">Kutsina</span>
          </button>

          <label className="topbar-search" aria-label="Search dishes or ingredients">
            <Search size={14} aria-hidden="true" />
            <input
              type="search"
              value={globalQuery}
              onChange={(e) => handleGlobalSearch(e.target.value)}
              placeholder="Search dishes, cuts…"
            />
            {globalQuery && (
              <button
                type="button"
                className="topbar-search-clear"
                onClick={() => setGlobalQuery('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </label>
        </div>

        <nav className="topnav mag-nav" aria-label="Primary" ref={topPill.containerRef}>
          <span
            className={`mag-pill mag-pill-top${topPill.pill.ready ? ' is-ready' : ''}${topPill.pill.instant ? ' is-instant' : ''}`}
            aria-hidden="true"
            style={{
              width: `${topPill.pill.width}px`,
              transform: `translate3d(${topPill.pill.x}px, 0, 0)`,
            }}
          />
          {NAV.map(({ id, label }) => (
            <button
              key={id}
              ref={topPill.register(id)}
              className="topnav-link mag-item"
              aria-current={mode === id ? 'page' : undefined}
              onClick={() => goTo(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="lens-switch mag-nav" role="group" aria-label="Learning mode" ref={lensPill.containerRef}>
          <span
            className={`mag-pill mag-pill-lens${lensPill.pill.ready ? ' is-ready' : ''}${lensPill.pill.instant ? ' is-instant' : ''}`}
            aria-hidden="true"
            style={{
              width: `${lensPill.pill.width}px`,
              transform: `translate3d(${lensPill.pill.x}px, 0, 0)`,
            }}
          />
          {LENSES.map(({ id, label, icon: Icon, hint }) => (
            <button
              key={id}
              ref={lensPill.register(id)}
              className={`lens-btn mag-item${learnerMode === id ? ' is-active' : ''}`}
              aria-pressed={learnerMode === id}
              title={hint}
              onClick={() => setLearnerMode(id)}
            >
              <Icon size={13} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="theme-toggle-btn"
          aria-pressed={theme === 'dark'}
          aria-label={theme === 'dark' ? 'Switch to Light Linen theme' : 'Switch to Dark Atelier theme'}
          title={theme === 'dark' ? 'Switch to Light Linen theme' : 'Dark Atelier mode for evening kitchens'}
          onClick={() => runCircleTransition(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')))}
        >
          {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
        </button>

      </header>

      <main className={`main${mode === 'home' ? ' main-home-flush' : ''}`}>
        <div key={mode} className={`tab-stage tab-stage-${navDir}`}>
        {mode === 'home' && (
          <HomeShowcase
            learnerMode={learnerMode}
            onNavigate={(m) => {
              runCircleTransition(() => {
                if (m === 'cook') applySelectDish(null);
                if (m === 'library') setCutId(null);
                setMode(m);
              });
            }}
            onOpenDish={(id) => openDish(id)}
            onOpenCuisine={openCuisine}
            onOpenCut={openCut}
            onSelectLens={setLearnerMode}
            onOpenBasics={() => setBasicsOpen(true)}
            onTriggerDemoTimer={() =>
              addTimer('Quick test', 5, 'sinigang-na-baboy', 'Sinigang na Baboy')
            }
          />
        )}
        {mode === 'cook' && (
          <DishStudio
            dishId={dishId}
            ingredientId={ingredientId}
            checked={checked}
            learnerMode={learnerMode}
            leftHanded={leftHanded}
            globalQuery={globalQuery}
            cuisineFilter={cuisineFilter}
            onChangeCuisine={setCuisineFilter}
            onSelectDish={selectDish}
            onSelectIngredient={setIngredientId}
            onToggleChecked={toggleChecked}
            onToggleLeftHanded={() => setLeftHanded((v) => !v)}
            onOpenBasics={() => setBasicsOpen(true)}
            onAddTimer={addTimer}
          />
        )}
        {mode === 'ingredient' && (
          <IngredientCompare
            leftHanded={leftHanded}
            onOpenDish={openDish}
            onOpenCut={openCut}
            onOpenBasics={() => setBasicsOpen(true)}
          />
        )}
        {mode === 'library' && (
          <CutLibrary
            cutId={cutId}
            onSelectCut={(id) => runCircleTransition(() => setCutId(id))}
            learnerMode={learnerMode}
            leftHanded={leftHanded}
            onToggleLeftHanded={() => setLeftHanded((v) => !v)}
            onOpenBasics={() => setBasicsOpen(true)}
            onOpenDish={openDish}
          />
        )}
        {mode === 'prep' && (
          <PrepAndQuiz
            checked={checked}
            leftHanded={leftHanded}
            onOpenDish={openDish}
            onOpenCut={openCut}
            onOpenBasics={() => setBasicsOpen(true)}
            onTriggerDemoTimer={() =>
              addTimer('Quick test', 5, 'sinigang-na-baboy', 'Sinigang na Baboy')
            }
            onResetChecked={() => setChecked(new Set())}
          />
        )}
        </div>
      </main>

      <nav className="tabbar mag-nav" aria-label="Primary" ref={bottomPill.containerRef}>
        <span
          className={`mag-pill mag-pill-bottom${bottomPill.pill.ready ? ' is-ready' : ''}${bottomPill.pill.instant ? ' is-instant' : ''}`}
          aria-hidden="true"
          style={{
            width: `${bottomPill.pill.width}px`,
            transform: `translate3d(${bottomPill.pill.x}px, 0, 0)`,
          }}
        />
        {NAV.map(({ id, label, short, icon: Icon }) => (
          <button
            key={id}
            ref={bottomPill.register(id)}
            className="tab mag-item"
            aria-current={mode === id ? 'page' : undefined}
            aria-label={label}
            onClick={() => goTo(id)}
          >
            <Icon size={20} strokeWidth={mode === id ? 2.2 : 1.7} aria-hidden="true" />
            <span>{short}</span>
          </button>
        ))}
      </nav>

      <BubbleheadDock
        timers={timers}
        learnerMode={learnerMode}
        activeDishId={dishId}
        activeDishName={activeDish?.name}
        onAddTimer={addTimer}
        onToggleTimer={toggleTimer}
        onExtendTimer={extendTimer}
        onResetTimer={resetTimer}
        onRemoveTimer={removeTimer}
        onAckDone={ackDone}
        onJumpToDish={(id) => openDish(id)}
      />

      {basicsOpen && (
        <KnifeBasicsDrawer
          learnerMode={learnerMode}
          leftHanded={leftHanded}
          onToggleLeftHanded={() => setLeftHanded((v) => !v)}
          onClose={() => setBasicsOpen(false)}
        />
      )}
    </div>
  );
}
