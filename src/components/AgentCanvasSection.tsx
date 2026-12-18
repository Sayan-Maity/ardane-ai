import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Cpu,
  GitPullRequest,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import {
  CANVAS_NODE_ORDER,
  CANVAS_ROUTE_ORDER,
  CANVAS_ROUTES,
  CANVAS_STEP_DURATION_MS,
} from '../constants';
import type { CanvasNodeId, CanvasRouteId } from '../types';
import { SpotlightCard } from './SpotlightCard';

const NODE_ICONS: Record<CanvasNodeId, typeof Radio> = {
  ingest: Radio,
  shield: ShieldAlert,
  fixer: Cpu,
  gate: GitPullRequest,
};

export function AgentCanvasSection() {
  const [routeId, setRouteId] = useState<CanvasRouteId>('pr');
  const [selectedNodeId, setSelectedNodeId] = useState<CanvasNodeId>('ingest');

  const route = CANVAS_ROUTES[routeId];
  const activeIndex = CANVAS_NODE_ORDER.indexOf(selectedNodeId);
  const activeDetail = route.nodes[selectedNodeId];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const lastIndex = routeId === 'drop' ? 1 : CANVAS_NODE_ORDER.length - 1;
      if (activeIndex < lastIndex) {
        setSelectedNodeId(CANVAS_NODE_ORDER[activeIndex + 1]);
      } else {
        const nextRouteIdx = (CANVAS_ROUTE_ORDER.indexOf(routeId) + 1) % CANVAS_ROUTE_ORDER.length;
        setRouteId(CANVAS_ROUTE_ORDER[nextRouteIdx]);
        setSelectedNodeId('ingest');
      }
    }, CANVAS_STEP_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, routeId]);

  const handleSelectRoute = (id: CanvasRouteId) => {
    setRouteId(id);
    setSelectedNodeId('ingest');
  };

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
            Watch the live workflow cycle autonomously across all three triage paths—or switch
            scenarios above to jump straight to a route.
          </p>
        </div>

        {/* Route Switcher Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CANVAS_ROUTE_ORDER.map((id) => {
            const item = CANVAS_ROUTES[id];
            const active = id === routeId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectRoute(id)}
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
        {/* 4 Watch-Only Workflow Nodes with Inline Connectors */}
        <div className="pointer-events-none relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_28px_1fr_28px_1fr_28px_1fr] lg:gap-0 lg:items-stretch">
          {CANVAS_NODE_ORDER.map((id, idx) => {
            const node = route.nodes[id];
            const Icon = NODE_ICONS[id];
            const isSelected = selectedNodeId === id;
            const isDone = idx < activeIndex;
            const isSkipped = routeId === 'drop' && (id === 'fixer' || id === 'gate');
            const isHitlPause = id === 'gate' && routeId === 'hitl' && isSelected;

            const wireActive = !isSkipped && idx < activeIndex;
            const wireInFlight = !(routeId === 'drop' && idx >= 1) && idx === activeIndex;

            return (
              <div key={id} className="contents">
                <motion.div
                  animate={{ opacity: isSkipped ? 0.42 : 1 }}
                  className="relative text-left"
                >
                  <SpotlightCard
                    spotlightColor={
                      id === 'gate' && routeId === 'hitl'
                        ? 'rgba(251, 191, 36, 0.16)'
                        : 'rgba(94, 234, 212, 0.14)'
                    }
                    className={`relative h-full p-4 transition-all duration-300 ${
                      isSelected
                        ? isHitlPause
                          ? 'border-amber-400/70 bg-[#182032] shadow-[0_0_28px_rgba(251,191,36,0.14)]'
                          : 'border-teal-300/75 bg-[#182032] shadow-[0_0_28px_rgba(94,234,212,0.14)]'
                        : isDone
                          ? 'border-[#34d399]/35 bg-[#111622]'
                          : ''
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span
                        className={`font-semibold ${
                          isHitlPause
                            ? 'text-[#fbbf24]'
                            : isSelected
                              ? 'text-[#5eead4]'
                              : isDone
                                ? 'text-[#34d399]'
                                : 'text-[#8ea0b8]'
                        }`}
                      >
                        {node.step}
                      </span>

                      {isDone ? (
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#34d399]/15 text-[#34d399]">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      ) : isSelected ? (
                        <span
                          className={`h-2 w-2 rounded-full animate-ping ${
                            isHitlPause ? 'bg-[#fbbf24]' : 'bg-[#5eead4]'
                          }`}
                        />
                      ) : (
                        <Icon className="h-3.5 w-3.5 text-[#8ea0b8]" />
                      )}
                    </div>

                    <h3 className="mt-2.5 text-sm font-semibold text-[#f3f6fb]">{node.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#b6c4d8]">{node.subtitle}</p>

                    <div className="mt-4 flex items-center justify-between rounded-xl border border-[#232d42] bg-[#080b10]/80 px-2.5 py-1.5 font-mono text-[11px]">
                      <span
                        className={
                          isHitlPause
                            ? 'text-[#fbbf24]'
                            : isSkipped
                              ? 'text-[#8ea0b8]'
                              : 'text-[#34d399]'
                        }
                      >
                        {node.status}
                      </span>
                      <span className="text-[#8ea0b8]">{node.metric}</span>
                    </div>

                    {/* Step Progress Bar inside the currently executing node (fixed slot prevents CLS) */}
                    <div
                      className={`mt-3 h-0.5 w-full overflow-hidden rounded-full bg-white/10 transition-opacity duration-200 ${
                        isSelected ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      {isSelected && (
                        <motion.div
                          key={`progress-${routeId}-${id}`}
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: CANVAS_STEP_DURATION_MS / 1000, ease: 'linear' }}
                          className={`h-full ${isHitlPause ? 'bg-[#fbbf24]' : 'bg-[#5eead4]'}`}
                        />
                      )}
                    </div>
                  </SpotlightCard>
                </motion.div>

                {/* Inline Node-to-Node Signal Wire (desktop) */}
                {idx < CANVAS_NODE_ORDER.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="relative hidden items-center justify-center lg:flex"
                  >
                    <div className="relative h-[2px] w-full bg-[#232d42]">
                      {/* Illuminated flow trace */}
                      <motion.div
                        animate={{
                          scaleX: wireActive ? 1 : wireInFlight ? 1 : 0,
                          opacity: routeId === 'drop' && idx >= 1 ? 0.15 : 1,
                        }}
                        transition={{ duration: 0.75, ease: 'easeOut' }}
                        style={{ originX: 0 }}
                        className={`h-full w-full ${
                          routeId === 'hitl' && idx === 2
                            ? 'bg-gradient-to-r from-[#34d399] to-[#fbbf24]'
                            : 'bg-gradient-to-r from-[#38bdf8] via-[#34d399] to-[#5eead4]'
                        }`}
                      />

                      {/* Traveling glowing packet orb */}
                      {!(routeId === 'drop' && idx >= 1) && (
                        <motion.span
                          animate={{
                            left: ['0%', '100%'],
                            opacity: [0, 1, 1, 0],
                          }}
                          transition={{
                            duration: 2.6,
                            repeat: Infinity,
                            delay: idx * 0.45,
                            ease: 'easeInOut',
                          }}
                          className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                            routeId === 'hitl' && idx === 2
                              ? 'bg-[#fbbf24] shadow-[0_0_10px_#fbbf24]'
                              : 'bg-[#5eead4] shadow-[0_0_10px_#5eead4]'
                          }`}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live Node Inspector Drawer (fixed height prevents CLS across node/route switches) */}
        <div className="relative z-10 mt-6 rounded-2xl border border-[#232d42] bg-[#111622]/90 p-4 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#232d42] pb-2.5">
            <div className="flex min-w-0 items-center gap-2 font-mono text-xs">
              <span className="shrink-0 rounded bg-[#5eead4]/15 px-2 py-0.5 font-bold text-[#5eead4]">
                {activeDetail.step}
              </span>
              <span className="truncate text-[#b6c4d8]">{route.summary}</span>
            </div>
          </div>
          <div className="mt-3 h-[126px] overflow-auto">
            <AnimatePresence mode="wait">
              <motion.pre
                key={`${routeId}-${selectedNodeId}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="font-mono text-xs leading-relaxed text-zinc-300"
              >
                {activeDetail.payload}
              </motion.pre>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
