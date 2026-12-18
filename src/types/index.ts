import type { ReactNode, SVGProps } from 'react';

export interface HeroScenarioLine {
  tag: string;
  tone: 'muted' | 'mint' | 'acid' | 'amber' | 'white';
  text: string;
}

export interface HeroScenario {
  id: 'checkout' | 'auth' | 'noise';
  label: string;
  repo: string;
  badge: string;
  badgeTone: 'mint' | 'amber' | 'acid';
  costText: string;
  gateText: string;
  duration: string;
  lines: HeroScenarioLine[];
}

export type CanvasNodeId = 'ingest' | 'shield' | 'fixer' | 'gate';
export type CanvasRouteId = 'pr' | 'hitl' | 'drop';

export interface CanvasNodeDetail {
  id: CanvasNodeId;
  step: string;
  title: string;
  subtitle: string;
  status: string;
  metric: string;
  payload: string;
}

export interface CanvasRouteMode {
  id: CanvasRouteId;
  label: string;
  pill: string;
  summary: string;
  nodes: Record<CanvasNodeId, CanvasNodeDetail>;
}

export type SandboxAgentName = 'SCOUT' | 'REPRO' | 'GUARD';

export interface TelemetryStep {
  tag: string;
  tone: string;
  msg: string;
  agent: SandboxAgentName;
  elapsed: string;
  cost: string;
  budgetPct: number;
}

export interface EvalPhase {
  code: string;
  log: string;
}

export interface HitlSpanEntry {
  name: string;
  ms: string;
  cost: string;
  w: string;
  tone: string;
}

export type HitlTabId = 'diff' | 'rca' | 'spans';
export type HitlDecision = 'pending' | 'approved' | 'rejected';

export type ShieldPresetKey = 'secrets' | 'noise' | 'clean';

export interface ShieldScrubResult {
  out: string;
  redactions: number;
  isNoise: boolean;
}

export interface GateDecisionParams {
  filesChanged: number;
  diffLines: number;
  confidence: number;
  touchesSensitive: boolean;
  hasLeakedSecret: boolean;
}

export interface GateDecision {
  tier: string;
  tone: string;
  border: string;
  reason: string;
}

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface WaitlistQuote {
  quote: string;
  author: string;
}

export interface WaitlistRecord {
  email: string;
  ticket: number;
}

export interface UnifiedParticle {
  g0r: number;
  g0angle: number;
  g0speed: number;
  g0scatterX: number;
  g0scatterY: number;
  p1x: number;
  p1y: number;
  p1amp: number;
  p2x: number;
  p2y: number;
  g3r: number;
  g3angle: number;
  g3speed: number;
  g3scatterX: number;
  g3scatterY: number;
  relOx: number;
  relOy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  delay: number;
  streamSpeed: number;
  isWisp: boolean;
  isCobalt: boolean;
  isStar: boolean;
  isAmbient: boolean;
}

export interface WordmarkTargetPoint {
  relOx: number;
  relOy: number;
  isWisp: boolean;
  delay: number;
}

export interface SpiralGalaxySample {
  r: number;
  angle: number;
  speed: number;
  scatterX: number;
  scatterY: number;
}

export interface HalftoneDot {
  c: number;
  r: number;
  kind: 'drop' | 'confirm' | 'pii';
}

export interface GlobePoint {
  x: number;
  y: number;
  z: number;
  beacon: boolean;
}

export interface ArdaneLogoProps {
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  className?: string;
}

export interface ArdaneMarkProps extends SVGProps<SVGSVGElement> {
  animate?: boolean;
}

export interface FloatingNavProps {
  onJoinWaitlist: () => void;
}

export interface HeroSectionProps {
  onJoinWaitlist: () => void;
}

export interface ParticleWordmarkFooterProps {
  onJoinWaitlist: () => void;
}

export interface SplitAuthModalProps {
  open: boolean;
  onClose: () => void;
}

export interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  onClick?: () => void;
}
