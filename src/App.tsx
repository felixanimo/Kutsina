import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Carrot, ChefHat, ClipboardCheck } from 'lucide-react';
import type { AppMode } from './types';
import { DISHES } from './data/kutsinaData';
import { DishStudio, sortedIngredients } from './components/DishStudio';
import { IngredientCompare } from './components/IngredientCompare';
import { CutLibrary } from './components/CutLibrary';
import { PrepAndQuiz } from './components/PrepAndQuiz';

const STORAGE_KEY = 'kutsina.checked.v1';

const NAV: { id: AppMode; label: string; icon: typeof ChefHat }[] = [
  { id: 'cook', label: 'Cook', icon: ChefHat },
  { id: 'ingredient', label: 'Ingredients', icon: Carrot },
  { id: 'library', label: 'Techniques', icon: BookOpen },
  { id: 'prep', label: 'My Board', icon: ClipboardCheck },
];

function loadChecked(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export default function App() {
  const [mode, setMode] = useState<AppMode>('cook');
  const [dishId, setDishId] = useState<string | null>(null);
  const [ingredientId, setIngredientId] = useState<string | null>(null);
  const [cutId, setCutId] = useState<string | null>(null);
  const [checked, setChecked] = useState<Set<string>>(loadChecked);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...checked]));
    } catch {
      /* storage unavailable — progress is session-only */
    }
  }, [checked]);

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

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => { selectDish(null); setCutId(null); setMode('cook'); }} aria-label="Kutsina home">
          <img src="/kutsina-icon.svg" alt="" width={32} height={32} />
          <span className="brand-word">Kutsina</span>
        </button>
        <nav className="topnav" aria-label="Primary">
          {NAV.map(({ id, label }) => (
            <button key={id} className="topnav-link" aria-current={mode === id ? 'page' : undefined} onClick={() => goTo(id)}>
              {label}
            </button>
          ))}
        </nav>
        <span className="topbar-tag mono">prototype · v0.1</span>
      </header>

      <main className="main">
        {mode === 'cook' && (
          <DishStudio
            dishId={dishId}
            ingredientId={ingredientId}
            checked={checked}
            onSelectDish={selectDish}
            onSelectIngredient={setIngredientId}
            onToggleChecked={toggleChecked}
          />
        )}
        {mode === 'ingredient' && <IngredientCompare onOpenDish={openDish} />}
        {mode === 'library' && <CutLibrary cutId={cutId} onSelectCut={setCutId} />}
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
    </div>
  );
}
