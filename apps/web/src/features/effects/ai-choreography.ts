export interface Waypoint {
  start: number;
  end: number;
  target: string;
  mode: 'center' | 'sweep-x' | 'sweep-y' | 'sweep-y-right' | 'frame';
  action: string;
}

export interface AgentConfig {
  id: string;
  name: string;
  color: string;
  enterMs: number;
  exitMs: number;
  spawn: [number, number];
  waypoints: Waypoint[];
}

export const AI_AGENTS: AgentConfig[] = [
  {
    id: 'architect',
    name: 'Architect',
    color: '#0284C7',
    enterMs: 120,
    exitMs: 9600,
    spawn: [0.04, 0.05],
    waypoints: [
      { start: 180, end: 850, target: 'header-logo', mode: 'center', action: 'Logo' },
      { start: 2650, end: 3750, target: 'hero-name', mode: 'sweep-x', action: 'H1' },
      { start: 5950, end: 6750, target: 'stack-header', mode: 'sweep-x', action: 'Stack' },
      { start: 7050, end: 7850, target: 'projects-header', mode: 'sweep-x', action: 'Work' },
      { start: 8200, end: 9050, target: 'activity-header', mode: 'sweep-x', action: 'Journey' },
    ],
  },
  {
    id: 'type',
    name: 'Type AI',
    color: '#EC4899',
    enterMs: 620,
    exitMs: 9750,
    spawn: [0.14, 0.04],
    waypoints: [
      { start: 740, end: 1680, target: 'header-brand', mode: 'sweep-x', action: 'Brand' },
      { start: 3550, end: 4750, target: 'hero-role', mode: 'sweep-x', action: 'Role' },
      { start: 4250, end: 6050, target: 'hero-bio', mode: 'sweep-x', action: 'Bio' },
      { start: 7550, end: 8250, target: 'project-card-0', mode: 'sweep-x', action: 'Case' },
      { start: 8250, end: 8950, target: 'project-card-1', mode: 'sweep-x', action: 'Case' },
    ],
  },
  {
    id: 'nav',
    name: 'Nav AI',
    color: '#0891B2',
    enterMs: 850,
    exitMs: 9650,
    spawn: [0.36, 0.03],
    waypoints: [
      { start: 1050, end: 1400, target: 'header-nav-0', mode: 'center', action: 'About' },
      { start: 1400, end: 1750, target: 'header-nav-1', mode: 'center', action: 'Skills' },
      { start: 1750, end: 2100, target: 'header-nav-2', mode: 'center', action: 'Work' },
      { start: 2100, end: 2450, target: 'header-nav-3', mode: 'center', action: 'Contact' },
      { start: 5250, end: 6350, target: 'hero-cta-row', mode: 'sweep-x', action: 'CTAs' },
      { start: 6450, end: 7200, target: 'stack-pills', mode: 'sweep-x', action: 'Stack' },
    ],
  },
  {
    id: 'ui',
    name: 'UI Designer',
    color: '#8B5CF6',
    enterMs: 1850,
    exitMs: 9800,
    spawn: [0.06, 0.14],
    waypoints: [
      { start: 2350, end: 3600, target: 'hero-avatar', mode: 'frame', action: 'Avatar' },
      { start: 6350, end: 7250, target: 'stack-pills', mode: 'frame', action: 'Clusters' },
      { start: 7350, end: 8250, target: 'project-card-0', mode: 'frame', action: 'Plate 01' },
      { start: 9150, end: 9700, target: 'footer-bar', mode: 'sweep-x', action: 'Footer' },
    ],
  },
  {
    id: 'data',
    name: 'Data AI',
    color: '#10B981',
    enterMs: 2550,
    exitMs: 9850,
    spawn: [0.76, 0.24],
    waypoints: [
      { start: 2800, end: 3750, target: 'hero-topology', mode: 'frame', action: 'Nodes' },
      { start: 3750, end: 6050, target: 'hero-topology', mode: 'sweep-y', action: 'Sync' },
      { start: 8400, end: 9650, target: 'activity-col', mode: 'sweep-y', action: 'Timeline' },
    ],
  },
  {
    id: 'devops',
    name: 'DevOps AI',
    color: '#F59E0B',
    enterMs: 1320,
    exitMs: 9900,
    spawn: [0.92, 0.04],
    waypoints: [
      { start: 1520, end: 2480, target: 'header-tools', mode: 'sweep-x', action: 'Tools' },
      { start: 2950, end: 4600, target: 'hero-topology', mode: 'sweep-x', action: 'Nginx' },
      { start: 6550, end: 7450, target: 'stack-pills', mode: 'sweep-y-right', action: 'Infra' },
      { start: 8300, end: 9250, target: 'project-card-2', mode: 'frame', action: 'Deploy' },
      { start: 9250, end: 9800, target: 'contact-cta', mode: 'center', action: 'Mail' },
    ],
  },
  {
    id: 'qa',
    name: 'QA AI',
    color: '#6366F1',
    enterMs: 3650,
    exitMs: 9900,
    spawn: [0.34, 0.18],
    waypoints: [
      { start: 3900, end: 4550, target: 'hero-verified', mode: 'center', action: 'Verify' },
      { start: 4550, end: 6000, target: 'hero-topology', mode: 'sweep-y-right', action: 'Health' },
      { start: 6650, end: 7850, target: 'stack-pills', mode: 'sweep-x', action: 'Audit' },
      { start: 8450, end: 9750, target: 'credentials-col', mode: 'sweep-y-right', action: 'Ed25519' },
    ],
  },
];
