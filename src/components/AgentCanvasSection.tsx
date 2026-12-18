import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Cpu, GitPullRequest, Radio, ShieldAlert } from 'lucide-react';
import { CANVAS_ROUTES, type CanvasNodeDetail, type CanvasRouteMode } from '../data/mockScenarios';
import { SpotlightCard } from './SpotlightCard';

interface AgentCanvasSectionProps {
  onJoinWaitlist: () => void;
}

const NODE_ICONS: Record<CanvasNodeDetail['id'], typeof Radio> = {
  ingest: Radio,
  shield: ShieldAlert,
  fixer: Cpu,
  gate: GitPullRequest,
};

export function AgentCanvasSection({ onJoinWaitlist }: AgentCanvasSectionProps) {
  const [routeId, setRouteId] = useState<CanvasRouteMode['id']>('pr');
  const [selectedNodeId, setSelectedNodeId] = useState<CanvasNodeDetail['id']>('fixer');

  const route = CANVAS_ROUTES[routeId];
  const nodeOrder: CanvasNodeDetail['id'][] = ['ingest', 'shield', 'fixer', 'gate'];
  const activeDetail = route.nodes[selectedNodeId];

  return (
    <section id="canvas" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#5eead4]">
            Behind the PR
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#f3f6fb] sm:text-4xl">
            Every alert rides a wired, auditable graph.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#b6c4d8]">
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
                    ? 'border-teal-300/70 bg-[#5eead4] text-[#080b10]'
                    : 'border-[#232d42] bg-[#111622] text-[#b6c4d8] hover:border-teal-400/40 hover:text-[#f3f6fb]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Wired Canvas Stage */}
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-[#232d42] bg-[#080b10] p-5 sm:p-8 dot-matrix">
        {/* Animated SVG Bezier Wires with Traveling Light Orbs (desktop) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          viewBox="0 0 1120 260"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="wireGrad1" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
            <linearGradient id="wireGrad2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#5eead4" />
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
          <circle r="4" fill="#34d399">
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
            <circle r="4" fill="#5eead4">
              <animateMotion dur="1.6s" begin="0.4s" repeatCount="indefinite" path="M 526 128 C 562 128, 566 128, 594 128" />
            </circle>
          )}

          <path
            id="bezier-3"
            d="M 804 128 C 840 128, 844 128, 872 128"
            fill="none"
            stroke={routeId === 'hitl' ? '#fbbf24' : '#34d399'}
            strokeWidth="2.5"
            strokeOpacity={routeId === 'drop' ? 0.25 : 0.9}
            className="animate-wire"
          />
          {routeId !== 'drop' && (
            <circle r="4" fill={routeId === 'hitl' ? '#fbbf24' : '#34d399'}>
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
                      ? 'rgba(251, 191, 36, 0.16)'
                      : 'rgba(94, 234, 212, 0.14)'
                  }
                  className={`h-full p-4 transition-colors ${
                    isSelected ? 'border-teal-300/70 bg-[#182032]' : 'hover:border-teal-400/35'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-semibold text-[#5eead4]">{node.step}</span>
                    <Icon className="h-3.5 w-3.5 text-[#8ea0b8]" />
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-[#f3f6fb]">{node.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#b6c4d8]">{node.subtitle}</p>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-[#232d42] bg-[#080b10]/80 px-2.5 py-1.5 font-mono text-[11px]">
                    <span className="text-[#34d399]">{node.status}</span>
                    <span className="text-[#8ea0b8]">{node.metric}</span>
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
            className="relative z-10 mt-6 rounded-2xl border border-[#232d42] bg-[#111622]/90 p-4 backdrop-blur-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#232d42]">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="rounded bg-[#5eead4]/15 px-2 py-0.5 font-bold text-[#5eead4]">
                  {activeDetail.step}
                </span>
                <span className="text-[#b6c4d8]">{route.summary}</span>
              </div>
              <button
                type="button"
                onClick={onJoinWaitlist}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold text-[#34d399] hover:underline"
              >
                Join waitlist for early access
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

