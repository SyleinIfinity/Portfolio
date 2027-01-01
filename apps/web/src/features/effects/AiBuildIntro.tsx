import { useEffect, useRef } from 'react';
import { AI_INTRO_DURATION_MS, useAiIntro } from '../../lib/ai-intro';
import { AI_AGENTS, type AgentConfig } from './ai-choreography';

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function sampleWaypoint(
  agent: AgentConfig,
  elapsed: number,
  vw: number,
  vh: number,
): { x: number; y: number; key: string; action: string; onScreen: boolean } | null {
  const activeWp =
    agent.waypoints.find((w) => elapsed >= w.start && elapsed <= w.end) ||
    [...agent.waypoints].reverse().find((w) => elapsed > w.end) ||
    agent.waypoints[0];

  if (!activeWp) return null;

  const el = document.querySelector(`[data-ai-target="${activeWp.target}"]`);
  if (!el) return null;

  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;

  const p = clamp(
    (elapsed - activeWp.start) / Math.max(1, activeWp.end - activeWp.start),
    0,
    1,
  );

  let tx = rect.left + rect.width * 0.5;
  let ty = rect.top + rect.height * 0.5;

  if (activeWp.mode === 'sweep-x') {
    tx = rect.left + rect.width * p;
    ty = rect.top + Math.min(rect.height * 0.5, 22);
  } else if (activeWp.mode === 'sweep-y') {
    tx = rect.left + Math.min(rect.width * 0.28, 130);
    ty = rect.top + rect.height * (0.12 + 0.76 * p);
  } else if (activeWp.mode === 'sweep-y-right') {
    tx = rect.right - Math.min(rect.width * 0.24, 110);
    ty = rect.top + rect.height * (0.16 + 0.72 * p);
  } else if (activeWp.mode === 'frame') {
    const seg = p * 4;
    if (seg < 1) {
      tx = rect.left + rect.width * seg;
      ty = rect.top;
    } else if (seg < 2) {
      tx = rect.right;
      ty = rect.top + rect.height * (seg - 1);
    } else if (seg < 3) {
      tx = rect.right - rect.width * (seg - 2);
      ty = rect.bottom;
    } else {
      tx = rect.left;
      ty = rect.bottom - rect.height * (seg - 3);
    }
  }

  // Smoothly hide cursors whose target sits completely off-screen instead of piling them on the edge
  const onScreen = ty >= -20 && ty <= vh - 22;

  return {
    x: clamp(tx, 10, vw - 126),
    y: clamp(ty, 10, vh - 36),
    key: `${activeWp.target}:${activeWp.start}`,
    action: activeWp.action,
    onScreen,
  };
}

export function AiBuildIntro() {
  const { active, subscribe } = useAiIntro();
  const gridRef = useRef<HTMLDivElement>(null);
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const actionRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ringRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stateRef = useRef<
    { x: number; y: number; init: boolean; lastKey: string; lastAction: string }[]
  >(AI_AGENTS.map(() => ({ x: 0, y: 0, init: false, lastKey: '', lastAction: '' })));

  useEffect(() => {
    if (!active) return;

    stateRef.current = AI_AGENTS.map((a) => ({
      x: a.spawn[0] * window.innerWidth,
      y: a.spawn[1] * window.innerHeight,
      init: false,
      lastKey: '',
      lastAction: '',
    }));

    return subscribe((elapsed, dt) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (gridRef.current) {
        let gridOpacity = 0.14;
        if (elapsed < 380) {
          gridOpacity = (elapsed / 380) * 0.14;
        } else if (elapsed > 8900) {
          gridOpacity = Math.max(
            0,
            0.14 * (1 - (elapsed - 8900) / (AI_INTRO_DURATION_MS - 8900)),
          );
        }
        gridRef.current.style.opacity = gridOpacity.toFixed(3);
      }

      const factor = 1 - Math.exp(-Math.max(1, dt) * 0.022);

      AI_AGENTS.forEach((agent, idx) => {
        const el = cursorRefs.current[idx];
        if (!el) return;

        let alpha = 0;
        if (elapsed >= agent.enterMs && elapsed < agent.exitMs) {
          alpha = Math.min(1, (elapsed - agent.enterMs) / 260);
        } else if (elapsed >= agent.exitMs) {
          alpha = Math.max(0, 1 - (elapsed - agent.exitMs) / 600);
        }

        const target = sampleWaypoint(agent, elapsed, vw, vh);
        const st = stateRef.current[idx];

        if (target) {
          if (!target.onScreen) {
            alpha = 0;
          }
          if (!st.init) {
            st.x = agent.spawn[0] * vw;
            st.y = agent.spawn[1] * vh;
            st.init = true;
          }
          st.x += (target.x - st.x) * factor;
          st.y += (target.y - st.y) * factor;

          if (target.action !== st.lastAction && actionRefs.current[idx]) {
            st.lastAction = target.action;
            actionRefs.current[idx]!.textContent = `· ${target.action}`;
          }

          if (target.key !== st.lastKey && ringRefs.current[idx]) {
            st.lastKey = target.key;
            const ring = ringRefs.current[idx]!;
            ring.classList.remove('ai-click-ripple');
            // Force reflow to restart CSS keyframe cleanly without React re-render
            void ring.offsetWidth;
            ring.classList.add('ai-click-ripple');
          }
        } else if (!st.init) {
          st.x = agent.spawn[0] * vw;
          st.y = agent.spawn[1] * vh;
        }

        el.style.transform = `translate3d(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px, 0)`;
        el.style.opacity = alpha.toFixed(3);
      });
    });
  }, [active, subscribe]);

  if (!active) return null;

  return (
    <>
      <div
        ref={gridRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          opacity: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(37,99,235,0.13) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.13) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {AI_AGENTS.map((agent, idx) => (
          <div
            key={agent.id}
            ref={(node) => {
              cursorRefs.current[idx] = node;
            }}
            style={{
              opacity: 0,
              willChange: 'transform, opacity',
              transform: 'translate3d(-100px, -100px, 0)',
            }}
            className="absolute left-0 top-0"
          >
            <span
              ref={(node) => {
                ringRefs.current[idx] = node;
              }}
              style={{ borderColor: agent.color }}
              className="pointer-events-none absolute -left-2 -top-2 h-5 w-5 rounded-full border-2 opacity-0"
            />
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill={agent.color}
              stroke="#FFFFFF"
              strokeWidth="1.6"
              className="relative z-10 drop-shadow-md"
            >
              <path d="M5 3L19 12L12 13.5L9.5 21L5 3Z" />
            </svg>
            <span
              style={{ backgroundColor: agent.color }}
              className="ml-3 -mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[9px] font-medium text-white shadow-md"
            >
              <span>{agent.name}</span>
              <span
                ref={(node) => {
                  actionRefs.current[idx] = node;
                }}
                className="opacity-85"
              />
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
