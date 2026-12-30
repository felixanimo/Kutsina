import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  Bell,
  BellOff,
  ChefHat,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Smartphone,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { KitchenTimer, LearnerMode } from '../types';

interface BubbleheadDockProps {
  timers: KitchenTimer[];
  learnerMode: LearnerMode;
  activeDishName?: string;
  activeDishId?: string | null;
  onAddTimer: (label: string, seconds: number, dishId?: string, dishName?: string) => void;
  onToggleTimer: (id: string) => void;
  onExtendTimer: (id: string, extraSeconds: number) => void;
  onResetTimer: (id: string) => void;
  onRemoveTimer: (id: string) => void;
  onAckDone: () => void;
  onJumpToDish?: (dishId: string) => void;
}

const BUBBLE_SIZE = 58;
const EDGE_MARGIN = 14;
const TOP_SAFE = 78;
const BOTTOM_SAFE = 86;

const QUICK_PRESETS = [
  { label: 'Quick test', seconds: 5 },
  { label: 'Rest meat / veg', seconds: 120 },
  { label: 'Simmer check', seconds: 360 },
  { label: 'Broth boil', seconds: 600 },
] as const;

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.ceil(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function playCopperChime(ctxRef: { current: AudioContext | null }) {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!ctxRef.current) ctxRef.current = new Ctor();
    const ctx = ctxRef.current;
    void ctx.resume();

    // Warm double chime inspired by a copper kitchen bell
    [0, 0.22].forEach((offset, idx) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 587.33 : 880, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.22, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  } catch {
    /* audio blocked — visual pulse and aria-live remain active */
  }
}

export function BubbleheadDock({
  timers,
  learnerMode,
  activeDishName,
  activeDishId,
  onAddTimer,
  onToggleTimer,
  onExtendTimer,
  onResetTimer,
  onRemoveTimer,
  onAckDone,
  onJumpToDish,
}: BubbleheadDockProps) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<'left' | 'right'>('right');
  const [posY, setPosY] = useState(210);
  const [dragging, setDragging] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const audioCtxRef = useRef<AudioContext | null>(null);
  const prevDoneIdsRef = useRef<Set<string>>(new Set());
  const dragStartRef = useRef<{ x: number; y: number; startX: number; startY: number; moved: boolean } | null>(null);

  const doneTimers = timers.filter((t) => t.done);
  const activeTimers = timers.filter((t) => t.running && !t.done);
  const featured = doneTimers[0] ?? activeTimers[0] ?? timers[0];
  const hasDone = doneTimers.length > 0;

  // Keep bubble safely clamped on viewport resize
  useEffect(() => {
    const clampY = () => {
      const maxY = Math.max(TOP_SAFE, window.innerHeight - BOTTOM_SAFE - BUBBLE_SIZE);
      setPosY((y) => Math.min(Math.max(y, TOP_SAFE), maxY));
    };
    clampY();
    window.addEventListener('resize', clampY);
    return () => window.removeEventListener('resize', clampY);
  }, []);

  // Close drawer with Escape for keyboard accessibility
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Trigger audio chime + OS notification when a new timer hits 0
  useEffect(() => {
    const newlyDone = doneTimers.filter((t) => !prevDoneIdsRef.current.has(t.id));
    if (newlyDone.length > 0) {
      if (soundOn) playCopperChime(audioCtxRef);
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        const first = newlyDone[0];
        try {
          new Notification(`Kutsina · ${first.label} done`, {
            body: first.dishName ? `Ready for your next step in ${first.dishName}.` : 'Your kitchen wait timer finished.',
            icon: '/kutsina-icon.svg',
            tag: first.id,
          });
        } catch {
          /* notification API unavailable in current browsing context */
        }
      }
    }
    prevDoneIdsRef.current = new Set(doneTimers.map((t) => t.id));
  }, [doneTimers, soundOn]);

  useEffect(() => () => void audioCtxRef.current?.close(), []);

  const requestNotif = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPerm('unsupported');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPerm(perm);
    } catch {
      /* user dismissed or unsupported */
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startX: rect.left,
      startY: rect.top,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragStartRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    const maxX = Math.max(EDGE_MARGIN, window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN);
    const maxY = Math.max(TOP_SAFE, window.innerHeight - BOTTOM_SAFE - BUBBLE_SIZE);
    setDragPos({
      x: Math.min(Math.max(d.startX + dx, EDGE_MARGIN), maxX),
      y: Math.min(Math.max(d.startY + dy, TOP_SAFE), maxY),
    });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragStartRef.current;
    dragStartRef.current = null;
    setDragging(false);
    if (!d) return;

    if (d.moved) {
      const snapSide: 'left' | 'right' = e.clientX < window.innerWidth / 2 ? 'left' : 'right';
      const maxY = Math.max(TOP_SAFE, window.innerHeight - BOTTOM_SAFE - BUBBLE_SIZE);
      setSide(snapSide);
      setPosY(Math.min(Math.max(e.clientY - BUBBLE_SIZE / 2, TOP_SAFE), maxY));
    } else {
      setOpen((prev) => !prev);
      if (hasDone) onAckDone();
    }
    setDragPos(null);
  };

  // Ring progress calculation
  const pct = featured && featured.totalSeconds > 0
    ? Math.max(0, Math.min(1, 1 - featured.remainingSeconds / featured.totalSeconds))
    : 0;
  const r = 25;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - pct);

  const computedStyle = dragPos
    ? { left: `${dragPos.x}px`, top: `${dragPos.y}px`, right: 'auto' as const }
    : side === 'right'
      ? { right: `${EDGE_MARGIN}px`, top: `${posY}px`, left: 'auto' as const }
      : { left: `${EDGE_MARGIN}px`, top: `${posY}px`, right: 'auto' as const };

  return (
    <div
      className={`bubble-dock bubble-side-${side}${open ? ' is-open' : ''}${hasDone ? ' is-done' : ''}${dragging ? ' is-dragging' : ''}`}
      style={computedStyle}
      aria-label="Floating Kitchen Bubblehead Companion"
    >
      {/* Screen-reader alert when a timer completes */}
      <div className="sr-only" aria-live="assertive">
        {hasDone ? `${doneTimers[0].label} finished. Tap the Kutsina bubblehead to check.` : ''}
      </div>

      {/* Messenger-style speech notification toast pinned beside the bubble */}
      {!open && hasDone && (
        <button
          className="bubble-toast"
          onClick={() => {
            setOpen(true);
            onAckDone();
          }}
        >
          <span className="bubble-toast-dot" aria-hidden="true" />
          <span className="bubble-toast-body">
            <strong>{doneTimers[0].label} ready!</strong>
            <span>{doneTimers[0].dishName ? `Back to ${doneTimers[0].dishName}` : 'Tap to open timer'}</span>
          </span>
        </button>
      )}

      {/* Mini stacked satellite bubbles when multiple timers exist */}
      {!open && timers.length > 1 && (
        <span className="bubble-stack-pip mono" aria-hidden="true">
          +{timers.length - 1}
        </span>
      )}

      {/* Main Draggable Messenger-Style Bubblehead */}
      <button
        className={`bubble-head${activeTimers.length > 0 ? ' is-running' : ''}${hasDone ? ' is-alert' : ''}${timers.length === 0 && !open ? ' is-idle' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        aria-expanded={open}
        aria-label={
          hasDone
            ? `${doneTimers.length} timer finished. Tap to open Kutsina bubblehead.`
            : activeTimers.length > 0
              ? `${activeTimers.length} active timer running. Drag to move or tap to open.`
              : 'Open Kutsina floating timer bubblehead'
        }
      >
        <svg className="bubble-ring" viewBox="0 0 58 58" aria-hidden="true">
          <circle className="bubble-ring-track" cx="29" cy="29" r={r} />
          {(activeTimers.length > 0 || hasDone) && (
            <circle
              className="bubble-ring-fill"
              cx="29"
              cy="29"
              r={r}
              strokeDasharray={circ}
              strokeDashoffset={hasDone ? 0 : dashOffset}
            />
          )}
        </svg>

        <span className="bubble-core">
          {hasDone ? (
            <Bell size={22} className="bubble-bell" aria-hidden="true" />
          ) : featured && featured.running ? (
            <span className="bubble-clock mono">{formatClock(featured.remainingSeconds)}</span>
          ) : (
            <ChefHat size={23} aria-hidden="true" />
          )}
        </span>

        {timers.length > 0 && (
          <span className={`bubble-badge mono${hasDone ? ' is-alert' : ''}`}>
            {hasDone ? '!' : timers.length}
          </span>
        )}
      </button>

      {/* Expandable Floating Companion Drawer */}
      {open && (
        <section className="bubble-panel stage-enter" role="dialog" aria-label="Kitchen companion & timers">
          <header className="bubble-panel-head">
            <div>
              <p className="eyebrow">Kitchen Bubblehead</p>
              <h2>
                {hasDone
                  ? 'Waiting step finished!'
                  : activeTimers.length > 0
                    ? `${activeTimers.length} timer${activeTimers.length > 1 ? 's' : ''} ticking`
                    : 'Your station companion'}
              </h2>
            </div>
            <div className="bubble-head-actions">
              <button
                className="bubble-icon-btn"
                onClick={() => setSoundOn((s) => !s)}
                aria-label={soundOn ? 'Mute timer chime' : 'Enable timer chime'}
                aria-pressed={soundOn}
              >
                {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <button className="bubble-icon-btn" onClick={() => setOpen(false)} aria-label="Minimize bubblehead">
                <X size={17} />
              </button>
            </div>
          </header>

          {activeDishId && activeDishName && onJumpToDish && (
            <button
              className="bubble-jump-btn"
              onClick={() => {
                onJumpToDish(activeDishId);
                setOpen(false);
              }}
            >
              <ChefHat size={15} aria-hidden="true" /> Jump back to <strong>{activeDishName}</strong>
            </button>
          )}

          {/* Active & finished timer queue */}
          <div className="bubble-timers">
            {timers.length === 0 ? (
              <p className="bubble-empty">
                {learnerMode === 'comfort'
                  ? 'No timers running yet. Tap a button below — I will chime and light up when time is up.'
                  : learnerMode === 'student'
                    ? 'Pin stage timers from any dish or fire a quick station check below.'
                    : 'Start a timer from any dish or tap a preset below — drag this bubble anywhere on screen!'}
              </p>
            ) : (
              <ul className="bubble-timer-list">
                {timers.map((t) => (
                  <li key={t.id} className={`bubble-timer-row${t.done ? ' is-done' : ''}`}>
                    <div className="bubble-timer-meta">
                      <strong>{t.label}</strong>
                      <span className="mono">{t.done ? 'DONE — check pot!' : formatClock(t.remainingSeconds)}</span>
                    </div>
                    <div className="bubble-timer-btns">
                      {!t.done && (
                        <button className="bubble-mini-btn" onClick={() => onToggleTimer(t.id)} aria-label={t.running ? 'Pause timer' : 'Start timer'}>
                          {t.running ? <Pause size={13} /> : <Play size={13} />}
                        </button>
                      )}
                      <button className="bubble-mini-btn mono" onClick={() => onExtendTimer(t.id, 60)} aria-label="Add 1 minute">
                        +1m
                      </button>
                      {t.done && (
                        <button className="bubble-mini-btn" onClick={() => onResetTimer(t.id)} aria-label="Restart timer">
                          <RotateCcw size={13} />
                        </button>
                      )}
                      <button className="bubble-mini-btn is-danger" onClick={() => onRemoveTimer(t.id)} aria-label={`Dismiss ${t.label}`}>
                        <X size={13} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick Add Presets */}
          <div className="bubble-presets">
            <p className="eyebrow"><Timer size={12} aria-hidden="true" /> Quick timers</p>
            <div className="bubble-preset-grid">
              {QUICK_PRESETS.map((p) => (
                <button
                  key={p.label}
                  className={`bubble-preset-chip${p.seconds === 5 ? ' is-test' : ''}`}
                  onClick={() => onAddTimer(p.label, p.seconds, activeDishId ?? undefined, activeDishName)}
                >
                  <Plus size={12} aria-hidden="true" />
                  <span>{p.label}</span>
                  <span className="mono muted">{p.seconds < 60 ? `${p.seconds}s` : `${p.seconds / 60}m`}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Web-to-Mobile Integration Bridge */}
          <footer className="bubble-bridge">
            <div className="bubble-bridge-copy">
              <Smartphone size={14} aria-hidden="true" />
              <span>
                <strong>Web → Mobile Ready:</strong>{' '}
                {notifPerm === 'granted'
                  ? 'Alerts enabled (PWA + OS notifications).'
                  : notifPerm === 'denied'
                    ? 'Notifications blocked in browser settings.'
                    : 'Enable alerts so finished timers ping your phone.'}
              </span>
            </div>
            {notifPerm === 'default' && (
              <button className="bubble-notif-btn" onClick={requestNotif}>
                <Bell size={12} aria-hidden="true" /> Allow Alerts
              </button>
            )}
            {notifPerm === 'denied' && (
              <span className="bubble-notif-off">
                <BellOff size={12} aria-hidden="true" /> Blocked
              </span>
            )}
          </footer>
        </section>
      )}
    </div>
  );
}
