import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Cpu,
  GitPullRequest,
  Pause,
  Play,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { CANVAS_ROUTES, type CanvasNodeDetail, type CanvasRouteMode } from '../data/mockScenarios';
import { SpotlightCard } from './SpotlightCard';

interface AgentCanvasSectionProps {
  onJoinWaitlist: () => void;
}

const NODE_ORDER: CanvasNodeDetail['id'][] = ['ingest', 'shield', 'fixer', 'gate'];
const ROUTE_ORDER: CanvasRouteMode['id'][] = ['pr', 'hitl', 'drop'];

const NODE_ICONS: Record<CanvasNodeDetail['id'], typeof Radio> = {
  ingest: Radio,
  shield: ShieldAlert,
  fixer: Cpu,
  gate: GitPullRequest,
};

const STEP_DURATION_MS = 4800;

export function AgentCanvasSection({ onJoinWaitlist }: AgentCanvasSectionProps) {
  const [routeId, setRouteId] = useState<CanvasRouteMode['id']>('pr');
  const [selectedNodeId, setSelectedNodeId] = useState<CanvasNodeDetail['id']>('ingest');
  const [autoLoop, setAutoLoop] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  const route = CANVAS_ROUTES[routeId];
  const activeIndex = NODE_ORDER.indexOf(selectedNodeId);
  const activeDetail = route.nodes[selectedNodeId];
  const isLoopRunning = autoLoop && !userPaused;

  useEffect(() => {
    if (!isLoopRunning) return;

    const timer = window.setTimeout(() => {
      const lastIndex = routeId === 'drop' ? 1 : NODE_ORDER.length - 1;
      if (activeIndex < lastIndex) {
        setSelectedNodeId(NODE_ORDER[activeIndex + 1]);
      } else {
        const nextRouteIdx = (ROUTE_ORDER.indexOf(routeId) + 1) % ROUTE_ORDER.length;
        setRouteId(ROUTE_ORDER[nextRouteIdx]);
        setSelectedNodeId('ingest');
      }
    }, STEP_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isLoopRunning, routeId]);

  const handleSelectRoute = (id: CanvasRouteMode['id']) => {
    setRouteId(id);
    setSelectedNodeId('ingest');
  };

  const handleSelectNode = (id: CanvasNodeDetail['id']) => {
    setSelectedNodeId(id);
    setUserPaused(true);
  };

  const toggleAutoLoop = () => {
    if (isLoopRunning) {
      setUserPaused(true);
    } else {
      setUserPaused(false);
      setAutoLoop(true);
    }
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
            Watch the live workflow cycle autonomously across all three triage paths—or click any
            node to pause and inspect its payload.
          </p>
        </div>

        {/* Route Switcher Pills + Auto-Loop Control */}
        <div className="flex flex-wrap items-center gap-2">
          {ROUTE_ORDER.map((id) => {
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

          <button
            type="button"
            onClick={toggleAutoLoop}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
              isLoopRunning
                ? 'border-[#34d399]/40 bg-[#34d399]/10 text-[#34d399]'
                : 'border-[#232d42] bg-[#111622] text-[#b6c4d8] hover:border-teal-400/40'
            }`}
          >
            {isLoopRunning ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-[#34d399] animate-pulse" />
                <span>LIVE LOOP</span>
                <Pause className="h-3 w-3 opacity-80" />
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current text-[#5eead4]" />
                <span>RESUME LOOP</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Wired Canvas Stage */}
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-[#232d42] bg-[#080b10] p-5 sm:p-8 dot-matrix">
        {/* 4 Interactive Nodes with Node-to-Node Inline Connectors */}
        <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_28px_1fr_28px_1fr_28px_1fr] lg:gap-0 lg:items-stretch">
          {NODE_ORDER.map((id, idx) => {
            const node = route.nodes[id];
            const Icon = NODE_ICONS[id];
            const isSelected = selectedNodeId === id;
            const isDone = idx < activeIndex;
            const isSkipped = routeId === 'drop' && (id === 'fixer' || id === 'gate');
            const isHitlPause = id === 'gate' && routeId === 'hitl' && isSelected;

            const wireActive = !isSkipped && idx < activeIndex;
            const wireInFlight =
              !(routeId === 'drop' && idx >= 1) && idx === activeIndex && isLoopRunning;

            return (
              <div key={id} className="contents">
                <motion.button
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.985 }}
                  animate={{ opacity: isSkipped ? 0.42 : 1 }}
                  onClick={() => handleSelectNode(id)}
                  className="relative text-left cursor-pointer"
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
                          : 'hover:border-teal-400/35'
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
                      ) : isSelected && isLoopRunning ? (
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
                        isSelected && isLoopRunning ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      {isSelected && isLoopRunning && (
                        <motion.div
                          key={`progress-${routeId}-${id}`}
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: STEP_DURATION_MS / 1000, ease: 'linear' }}
                          className={`h-full ${isHitlPause ? 'bg-[#fbbf24]' : 'bg-[#5eead4]'}`}
                        />
                      )}
                    </div>
                  </SpotlightCard>
                </motion.button>

                {/* Inline Node-to-Node Signal Wire (desktop) */}
                {idx < NODE_ORDER.length - 1 && (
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
            <button
              type="button"
              onClick={onJoinWaitlist}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-mono text-xs font-semibold text-[#34d399] hover:underline"
            >
              Join waitlist for early access
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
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
