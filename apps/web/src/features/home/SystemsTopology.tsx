import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { AiElement } from '../effects/AiPrimitives';
import type { Profile } from '../../types/portfolio';

interface TopologyNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  accent?: boolean;
}

const NODES: TopologyNode[] = [
  { id: 'edge', label: 'EDGE', sub: 'TLS 1.3', x: 74, y: 96 },
  { id: 'proxy', label: 'NGINX', sub: 'Proxy', x: 230, y: 58 },
  { id: 'api', label: 'API', sub: 'NestJS', x: 230, y: 170, accent: true },
  { id: 'db', label: 'PG16', sub: 'Prisma', x: 112, y: 274 },
  { id: 'crypto', label: 'SIGN', sub: 'Ed25519', x: 348, y: 272 },
  { id: 'media', label: 'MEDIA', sub: 'SHA256', x: 382, y: 112 },
];

const EDGES: [string, string][] = [
  ['edge', 'proxy'],
  ['proxy', 'api'],
  ['api', 'db'],
  ['api', 'crypto'],
  ['api', 'media'],
  ['media', 'crypto'],
];

const NODE_MAP = Object.fromEntries(NODES.map((n) => [n.id, n]));

export function SystemsTopology({ profile }: { profile: Profile }) {
  const { lang } = useI18n();
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .getHealth()
      .then((res) => {
        if (alive && typeof res?.dbLatencyMs === 'number') {
          setLatency(res.dbLatencyMs);
        }
      })
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, []);

  const availability =
    lang === 'vi' ? profile.availabilityVi : profile.availabilityEn;
  const focus = lang === 'vi' ? profile.focusVi : profile.focusEn;

  return (
    <AiElement
      startMs={2800}
      buildMs={720}
      targetId="hero-topology"
      accentColor="#0284C7"
      variant="frame"
      className="relative flex flex-col items-center justify-center lg:col-span-5"
    >
      <div className="relative w-full max-w-[460px]">
        <svg
          viewBox="0 0 460 340"
          className="h-auto w-full overflow-visible select-none"
          role="img"
          aria-label={focus || 'Systems architecture topology'}
        >
          {/* Concentric scientific orbital coordinates */}
          <g className="topology-orbit" opacity="0.55">
            <circle
              cx="230"
              cy="170"
              r="122"
              fill="none"
              stroke="rgb(var(--line-rgb))"
              strokeWidth="1"
              strokeDasharray="3 8"
            />
            <circle
              cx="230"
              cy="170"
              r="156"
              fill="none"
              stroke="rgb(var(--accent-rgb) / 0.2)"
              strokeWidth="1"
              strokeDasharray="1 10"
            />
          </g>

          {/* Subtle crosshair axes */}
          <line x1="230" y1="14" x2="230" y2="326" stroke="rgb(var(--line-rgb) / 0.55)" strokeWidth="1" />
          <line x1="26" y1="170" x2="434" y2="170" stroke="rgb(var(--line-rgb) / 0.55)" strokeWidth="1" />

          {/* Signal paths + animated packet pulses */}
          {EDGES.map(([fromId, toId]) => {
            const a = NODE_MAP[fromId];
            const b = NODE_MAP[toId];
            const active = hoverId === fromId || hoverId === toId;
            return (
              <g key={`${fromId}-${toId}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={active ? 'rgb(var(--accent-rgb) / 0.85)' : 'rgb(var(--line-rgb))'}
                  strokeWidth={active ? 2 : 1.25}
                  className="transition-colors duration-200"
                />
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={active ? 'rgb(var(--accent-rgb))' : 'rgb(var(--accent-rgb) / 0.55)'}
                  strokeWidth={active ? 2.2 : 1.5}
                  strokeLinecap="round"
                  className="topology-flow"
                />
              </g>
            );
          })}

          {/* Topology Nodes */}
          {NODES.map((node) => {
            const isHovered = hoverId === node.id;
            const radius = node.accent ? 36 : 30;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onMouseEnter={() => setHoverId(node.id)}
                onMouseLeave={() => setHoverId(null)}
                className="cursor-pointer"
              >
                <circle
                  r={radius + 10}
                  fill={
                    isHovered || node.accent
                      ? 'rgb(var(--accent-rgb) / 0.13)'
                      : 'transparent'
                  }
                  className="transition-all duration-200"
                />
                <circle
                  r={radius}
                  fill="rgb(var(--surface-rgb))"
                  stroke={
                    isHovered || node.accent
                      ? 'rgb(var(--accent-rgb))'
                      : 'rgb(var(--line-rgb))'
                  }
                  strokeWidth={isHovered || node.accent ? 1.8 : 1.3}
                  className="transition-colors duration-200"
                />
                <text
                  y="-3"
                  textAnchor="middle"
                  fill="rgb(var(--ink-rgb))"
                  className="font-mono text-[11px] font-semibold tracking-wider"
                >
                  {node.label}
                </text>
                <text
                  y="11"
                  textAnchor="middle"
                  fill="rgb(var(--faint-rgb))"
                  className="font-mono text-[9px]"
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Minimal single-line live status footer */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs text-muted">
          {availability && (
            <span className="inline-flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-verified opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-verified" />
              </span>
              <span className="text-ink/90">{availability}</span>
            </span>
          )}
          {latency !== null && (
            <span className="font-mono text-[11px] text-accent tabular-nums-strict">
              · {latency}ms
            </span>
          )}
        </div>
      </div>
    </AiElement>
  );
}
