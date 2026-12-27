import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Carrot, ChefHat, ClipboardCheck, GraduationCap, HeartHandshake, Home, Search, Sparkles, X } from 'lucide-react';
import type { AppMode, CuisineId, KitchenTimer, LearnerMode } from './types';
import { DISHES } from './data/kutsinaData';
import { HomeShowcase } from './components/HomeShowcase';
import { DishStudio, sortedIngredients } from './components/DishStudio';
import { IngredientCompare } from './components/IngredientCompare';
import { CutLibrary } from './components/CutLibrary';
import { PrepAndQuiz } from './components/PrepAndQuiz';
import { BubbleheadDock } from './components/BubbleheadDock';

const STORAGE_KEY = 'kutsina.checked.v1';
const LENS_STORAGE_KEY = 'kutsina.learnerMode.v1';

const NAV: { id: AppMode; label: string; icon: typeof ChefHat }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'cook', label: 'Cook', icon: ChefHat },
  { id: 'ingredient', label: 'Ingredients', icon: Carrot },
  { id: 'library', label: 'Techniques', icon: BookOpen },
  { id: 'prep', label: 'My Board', icon: ClipboardCheck },
];

const LENSES: { id: LearnerMode; label: string; icon: typeof Sparkles; hint: string }[] = [
  { id: 'home', label: 'Home', icon: Sparkles, hint: 'Warm & encouraging' },
  { id: 'student', label: 'Student', icon: GraduationCap, hint: 'Specs, mm grid & drill pace' },
  { id: 'comfort', label: 'Comfort', icon: HeartHandshake, hint: 'Larger type & calm pace (55+)' },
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
  const [timers, setTimers] = useState<KitchenTimer[]>([]);
  const [globalQuery, setGlobalQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState<CuisineId | 'all'>('all');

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const selectDish = (id: string | null) => {
    setDishId(id);
    const dish = id ? DISHES.find((d) => d.id === id) : undefined;
    setIngredientId(dish ? sortedIngredients(dish)[0].id : null);
  };

  const openDish = (id: string, ingId?: string) => {
    selectDish(id);
    if (ingId) setIngredientId(ingId);
    setMode('cook');
  };

  const openCut = (id: string) => {
    setCutId(id);
    setMode('library');
  };

  const goTo = (m: AppMode) => {
    if (m === mode) {
      if (m === 'cook') selectDish(null);
      if (m === 'library') setCutId(null);
    }
    setMode(m);
  };

  const openCuisine = (c: CuisineId) => {
    setCuisineFilter(c);
    selectDish(null);
    setMode('cook');
  };

  const handleGlobalSearch = (value: string) => {
    setGlobalQuery(value);
    if (value.trim() && mode !== 'cook') {
      selectDish(null);
      setMode('cook');
    } else if (value.trim() && dishId) {
      selectDish(null);
    }
  };

  const activeDish = dishId ? DISHES.find((d) => d.id === dishId) : undefined;

  return (
    <div className={`app${mode === 'home' ? ' is-home-view' : ''}`} data-learner-mode={learnerMode}>
      <header className={`topbar topbar-v2${mode === 'home' ? ' is-home-top' : ''}`}>
        <div className="topbar-left">
          <button
            className="brand"
            onClick={() => {
              selectDish(null);
              setCutId(null);
              setMode('home');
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

        <nav className="topnav" aria-label="Primary">
          {NAV.map(({ id, label }) => (
            <button key={id} className="topnav-link" aria-current={mode === id ? 'page' : undefined} onClick={() => goTo(id)}>
              {label}
            </button>
          ))}
        </nav>

        <div className="lens-switch" role="group" aria-label="Learning mode">
          {LENSES.map(({ id, label, icon: Icon, hint }) => (
            <button
              key={id}
              className={`lens-btn${learnerMode === id ? ' is-active' : ''}`}
              aria-pressed={learnerMode === id}
              title={hint}
              onClick={() => setLearnerMode(id)}
            >
              <Icon size={13} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </header>

      <main className={`main${mode === 'home' ? ' main-home-flush' : ''}`}>
        {mode === 'home' && (
          <HomeShowcase
            learnerMode={learnerMode}
            onNavigate={(m) => {
              if (m === 'cook') selectDish(null);
              if (m === 'library') setCutId(null);
              setMode(m);
            }}
            onOpenDish={(id) => openDish(id)}
            onOpenCuisine={openCuisine}
            onOpenCut={openCut}
            onSelectLens={setLearnerMode}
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
            globalQuery={globalQuery}
            cuisineFilter={cuisineFilter}
            onChangeCuisine={setCuisineFilter}
            onSelectDish={selectDish}
            onSelectIngredient={setIngredientId}
            onToggleChecked={toggleChecked}
            onAddTimer={addTimer}
          />
        )}
        {mode === 'ingredient' && <IngredientCompare onOpenDish={openDish} />}
        {mode === 'library' && <CutLibrary cutId={cutId} onSelectCut={setCutId} learnerMode={learnerMode} />}
        {mode === 'prep' && (
          <PrepAndQuiz checked={checked} onOpenDish={openDish} onOpenCut={openCut} onResetChecked={() => setChecked(new Set())} />
        )}
      </main>

      <nav className="tabbar" aria-label="Primary">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button key={id} className="tab" aria-current={mode === id ? 'page' : undefined} onClick={() => goTo(id)}>
            <Icon size={21} strokeWidth={mode === id ? 2.2 : 1.7} aria-hidden="true" />
            <span>{label}</span>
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
    </div>
  );
}
