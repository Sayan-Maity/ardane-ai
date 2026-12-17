import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Cpu, GitPullRequest, Radio, ShieldAlert } from 'lucide-react';
import { CANVAS_ROUTES, type CanvasNodeDetail, type CanvasRouteMode } from '../data/mockScenarios';
import { SpotlightCard } from './SpotlightCard';

interface AgentCanvasSectionProps {
  onOpenAuth: (mode: 'signin' | 'signup', intent?: 'sample' | 'repo') => void;
}

const NODE_ICONS: Record<CanvasNodeDetail['id'], typeof Radio> = {
  ingest: Radio,
  shield: ShieldAlert,
  fixer: Cpu,
  gate: GitPullRequest,
};

export function AgentCanvasSection({ onOpenAuth }: AgentCanvasSectionProps) {
  const [routeId, setRouteId] = useState<CanvasRouteMode['id']>('pr');
  const [selectedNodeId, setSelectedNodeId] = useState<CanvasNodeDetail['id']>('fixer');

  const route = CANVAS_ROUTES[routeId];
  const nodeOrder: CanvasNodeDetail['id'][] = ['ingest', 'shield', 'fixer', 'gate'];
  const activeDetail = route.nodes[selectedNodeId];

  return (
    <section id="canvas" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#d9ff3f]">
            Behind the PR
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Every alert rides a wired, auditable graph.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Switch production scenarios or click any node to inspect the exact scrubbed JSON,
            verification proof, and risk-gate decision.
          </p>
        </div>

        {/* Route Switcher Pills */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CANVAS_ROUTES) as CanvasRouteMode['id'][]).map((id) => {
            const item = CANVAS_ROUTES[id];
            const active = id === routeId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setRouteId(id)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#d9ff3f]/65 bg-[#d9ff3f] text-[#06070a]'
                    : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Wired Canvas Stage */}
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[#090b10] p-5 sm:p-8 dot-matrix">
        {/* Animated SVG Bezier Wires with Traveling Light Orbs (desktop) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          viewBox="0 0 1120 260"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="wireGrad1" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2b63ff" />
              <stop offset="100%" stopColor="#3ee89e" />
            </linearGradient>
            <linearGradient id="wireGrad2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3ee89e" />
              <stop offset="100%" stopColor="#d9ff3f" />
            </linearGradient>
          </defs>

          <path
            id="bezier-1"
            d="M 248 128 C 282 128, 286 128, 316 128"
            fill="none"
            stroke="url(#wireGrad1)"
            strokeWidth="2.5"
            className="animate-wire"
          />
          <circle r="4" fill="#3ee89e">
            <animateMotion dur="1.6s" repeatCount="indefinite" path="M 248 128 C 282 128, 286 128, 316 128" />
          </circle>

          <path
            id="bezier-2"
            d="M 526 128 C 562 128, 566 128, 594 128"
            fill="none"
            stroke="url(#wireGrad2)"
            strokeWidth="2.5"
            strokeOpacity={routeId === 'drop' ? 0.25 : 0.9}
            className="animate-wire"
          />
          {routeId !== 'drop' && (
            <circle r="4" fill="#d9ff3f">
              <animateMotion dur="1.6s" begin="0.4s" repeatCount="indefinite" path="M 526 128 C 562 128, 566 128, 594 128" />
            </circle>
          )}

          <path
            id="bezier-3"
            d="M 804 128 C 840 128, 844 128, 872 128"
            fill="none"
            stroke={routeId === 'hitl' ? '#ffb020' : '#3ee89e'}
            strokeWidth="2.5"
            strokeOpacity={routeId === 'drop' ? 0.25 : 0.9}
            className="animate-wire"
          />
          {routeId !== 'drop' && (
            <circle r="4" fill={routeId === 'hitl' ? '#ffb020' : '#3ee89e'}>
              <animateMotion dur="1.6s" begin="0.8s" repeatCount="indefinite" path="M 804 128 C 840 128, 844 128, 872 128" />
            </circle>
          )}
        </svg>

        {/* 4 Interactive Nodes */}
        <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {nodeOrder.map((id) => {
            const node = route.nodes[id];
            const Icon = NODE_ICONS[id];
            const isSelected = selectedNodeId === id;
            const isDimmed = routeId === 'drop' && (id === 'fixer' || id === 'gate');

            return (
              <motion.button
                key={id}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.985 }}
                animate={{ opacity: isDimmed ? 0.45 : 1 }}
                onClick={() => setSelectedNodeId(id)}
                className="text-left cursor-pointer"
              >
                <SpotlightCard
                  spotlightColor={
                    id === 'gate' && routeId === 'hitl'
                      ? 'rgba(255, 176, 32, 0.16)'
                      : 'rgba(217, 255, 63, 0.14)'
                  }
                  className={`h-full p-4 transition-colors ${
                    isSelected ? 'border-[#d9ff3f]/70 bg-[#121620]' : 'hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-semibold text-[#d9ff3f]">{node.step}</span>
                    <Icon className="h-3.5 w-3.5 text-zinc-400" />
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-white">{node.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{node.subtitle}</p>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-white/8 bg-black/40 px-2.5 py-1.5 font-mono text-[11px]">
                    <span className="text-[#3ee89e]">{node.status}</span>
                    <span className="text-zinc-400">{node.metric}</span>
                  </div>
                </SpotlightCard>
              </motion.button>
            );
          })}
        </div>

        {/* Live Node Inspector Drawer */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${routeId}-${selectedNodeId}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 mt-6 rounded-2xl border border-white/10 bg-black/60 p-4 backdrop-blur-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/8">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="rounded bg-[#d9ff3f]/15 px-2 py-0.5 font-bold text-[#d9ff3f]">
                  {activeDetail.step}
                </span>
                <span className="text-zinc-300">{route.summary}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuth('signup', 'sample')}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold text-[#3ee89e] hover:underline"
              >
                Inspect live SSE spans
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-zinc-300">
              {activeDetail.payload}
            </pre>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

