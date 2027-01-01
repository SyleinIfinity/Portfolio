import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import { usePortfolio } from './portfolio-context';

export const AI_INTRO_DURATION_MS = 10500;
const PLAYBACK_SPEED = 1.45;
const DATA_HOLD_MS = 2100;
const MAX_DT_MS = 40;

export function shouldPlayAiIntro(): boolean {
  if (typeof window === 'undefined') return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

type Listener = (elapsed: number, dt: number) => void;

interface AiIntroContextValue {
  active: boolean;
  skip: () => void;
  getElapsed: () => number;
  subscribe: (fn: Listener) => () => void;
}

const AiIntroContext = createContext<AiIntroContextValue | null>(null);

export function AiIntroProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { data, error } = usePortfolio();

  const [active, setActive] = useState<boolean>(
    () => location.pathname === '/' && shouldPlayAiIntro(),
  );

  const elapsedRef = useRef(0);
  const listenersRef = useRef<Set<Listener>>(new Set());
  const dataReadyRef = useRef(Boolean(data || error));

  useEffect(() => {
    dataReadyRef.current = Boolean(data || error);
  }, [data, error]);

  const subscribe = useCallback((fn: Listener) => {
    listenersRef.current.add(fn);
    return () => {
      listenersRef.current.delete(fn);
    };
  }, []);

  const getElapsed = useCallback(() => elapsedRef.current, []);

  const skip = useCallback(() => {
    elapsedRef.current = AI_INTRO_DURATION_MS;
    setActive(false);
  }, []);

  // Stop immediately if user navigates away from '/'
  useEffect(() => {
    if (location.pathname !== '/' && active) {
      skip();
    }
  }, [location.pathname, active, skip]);

  // Allow ESC to cleanly skip the intro anytime
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, skip]);

  // Single 60fps requestAnimationFrame timeline loop (~7.2s wall time at 1.45x speed)
  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const rawDt = now - lastTs;
      lastTs = now;
      const dt = Math.min(MAX_DT_MS, Math.max(0, rawDt));

      let next = elapsedRef.current + dt * PLAYBACK_SPEED;
      if (!dataReadyRef.current && next > DATA_HOLD_MS) {
        next = DATA_HOLD_MS;
      }
      elapsedRef.current = next;

      listenersRef.current.forEach((fn) => fn(next, dt));

      if (next >= AI_INTRO_DURATION_MS) {
        setActive(false);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  const value = useMemo<AiIntroContextValue>(
    () => ({ active, skip, getElapsed, subscribe }),
    [active, skip, getElapsed, subscribe],
  );

  return (
    <AiIntroContext.Provider value={value}>{children}</AiIntroContext.Provider>
  );
}

export function useAiIntro(): AiIntroContextValue {
  const ctx = useContext(AiIntroContext);
  if (!ctx) {
    return {
      active: false,
      skip: () => undefined,
      getElapsed: () => AI_INTRO_DURATION_MS,
      subscribe: () => () => undefined,
    };
  }
  return ctx;
}

export type AiPhase = 'hidden' | 'building' | 'done';

function computePhase(elapsed: number, startMs: number, buildMs: number): AiPhase {
  if (elapsed < startMs) return 'hidden';
  if (elapsed < startMs + buildMs) return 'building';
  return 'done';
}

export function useAiPhase(startMs: number, buildMs = 450): AiPhase {
  const { active, getElapsed, subscribe } = useAiIntro();
  const [phase, setPhase] = useState<AiPhase>(() =>
    active ? computePhase(getElapsed(), startMs, buildMs) : 'done',
  );

  useEffect(() => {
    if (!active) {
      setPhase('done');
      return;
    }
    setPhase(computePhase(getElapsed(), startMs, buildMs));
    return subscribe((elapsed) => {
      const next = computePhase(elapsed, startMs, buildMs);
      setPhase((prev) => (prev === next ? prev : next));
    });
  }, [active, startMs, buildMs, getElapsed, subscribe]);

  return active ? phase : 'done';
}

export function useAiTyped(
  text: string,
  startMs: number,
  durationMs: number,
): {
  visible: string;
  remaining: string;
  activeTyping: boolean;
  started: boolean;
  done: boolean;
} {
  const { active, getElapsed, subscribe } = useAiIntro();
  const chars = useMemo(() => Array.from(text || ''), [text]);
  const total = chars.length;

  const computeCount = useCallback(
    (elapsed: number) => {
      if (total === 0) return 0;
      if (elapsed <= startMs) return 0;
      if (elapsed >= startMs + durationMs) return total;
      const ratio = (elapsed - startMs) / Math.max(1, durationMs);
      return Math.min(total, Math.max(0, Math.ceil(ratio * total)));
    },
    [total, startMs, durationMs],
  );

  const [count, setCount] = useState<number>(() =>
    active ? computeCount(getElapsed()) : total,
  );

  useEffect(() => {
    if (!active) {
      setCount(total);
      return;
    }
    setCount(computeCount(getElapsed()));
    return subscribe((elapsed) => {
      const next = computeCount(elapsed);
      setCount((prev) => (prev === next ? prev : next));
    });
  }, [active, total, computeCount, getElapsed, subscribe]);

  if (!active) {
    return {
      visible: text,
      remaining: '',
      activeTyping: false,
      started: true,
      done: true,
    };
  }

  const clamped = Math.min(total, Math.max(0, count));
  const started = clamped > 0;
  const done = clamped >= total;
  return {
    visible: chars.slice(0, clamped).join(''),
    remaining: chars.slice(clamped).join(''),
    activeTyping: started && !done,
    started,
    done,
  };
}
