import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

interface TelemetryStep {
  tag: string;
  tone: string;
  msg: string;
  agent: 'SCOUT' | 'REPRO' | 'GUARD';
  elapsed: string;
  cost: string;
  budgetPct: number;
}

const VERIFIED_STEPS: TelemetryStep[] = [
  {
    tag: 'BASE',
    tone: 'text-[#5eead4]',
    msg: 'Recorded 17 baseline test SHA-256 checksums',
    agent: 'SCOUT',
    elapsed: '00:06s',
    cost: '$0.0002',
    budgetPct: 8,
  },
  {
    tag: 'REPRO',
    tone: 'text-[#fbbf24]',
    msg: 'Wrote totals.repro.test.ts → FAIL confirmed',
    agent: 'REPRO',
    elapsed: '00:14s',
    cost: '$0.0009',
    budgetPct: 20,
  },
  {
    tag: 'PATCH',
    tone: 'text-[#34d399]',
    msg: 'Applied 9-line minimal fix in src/cart/totals.ts',
    agent: 'REPRO',
    elapsed: '00:23s',
    cost: '$0.0016',
    budgetPct: 32,
  },
  {
    tag: 'VERIFY',
    tone: 'text-[#34d399]',
    msg: 'Vitest 18/18 PASS · 17/17 baseline hashes intact',
    agent: 'GUARD',
    elapsed: '00:32s',
    cost: '$0.0020',
    budgetPct: 39,
  },
  {
    tag: 'SECRET',
    tone: 'text-[#34d399]',
    msg: 'Diff secret & manifest guard: 0 leaks detected',
    agent: 'GUARD',
    elapsed: '00:38s',
    cost: '$0.0021',
    budgetPct: 42,
  },
];

const TAMPER_STEPS: TelemetryStep[] = [
  {
    tag: 'BASE',
    tone: 'text-[#5eead4]',
    msg: 'Recorded 17 baseline test SHA-256 checksums',
    agent: 'SCOUT',
    elapsed: '00:05s',
    cost: '$0.0002',
    budgetPct: 8,
  },
  {
    tag: 'REPRO',
    tone: 'text-[#fbbf24]',
    msg: 'Wrote totals.repro.test.ts → reproduced TypeError',
    agent: 'REPRO',
    elapsed: '00:11s',
    cost: '$0.0008',
    budgetPct: 18,
  },
  {
    tag: 'EDIT',
    tone: 'text-rose-400',
    msg: 'Agent modified existing src/cart/totals.test.ts',
    agent: 'REPRO',
    elapsed: '00:15s',
    cost: '$0.0011',
    budgetPct: 24,
  },
  {
    tag: 'GUARD',
    tone: 'text-[#fb7185] font-bold',
    msg: '✕ Checksum mismatch! Anti-cheat abort triggered',
    agent: 'GUARD',
    elapsed: '00:17s',
    cost: '$0.0011',
    budgetPct: 24,
  },
  {
    tag: 'GIT',
    tone: 'text-zinc-400',
    msg: 'Branch discarded cleanly · 0 remote commits pushed',
    agent: 'GUARD',
    elapsed: '00:19s',
    cost: '$0.0011',
    budgetPct: 24,
  },
];

export function SandboxRadarSection() {
  const [tampered, setTampered] = useState(false);
  const [probeCoords, setProbeCoords] = useState<{ x: number; y: number } | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [runCycle, setRunCycle] = useState(1);

  const steps = tampered ? TAMPER_STEPS : VERIFIED_STEPS;
  const visibleCount = Math.min(steps.length, stepIndex + 1);
  const currentStep = steps[Math.min(stepIndex, steps.length - 1)];
  const isCycleDone = stepIndex >= steps.length;

  useEffect(() => {
    setStepIndex(0);
  }, [tampered]);

  useEffect(() => {
    const delay = isCycleDone ? 2400 : 1450;
    const timer = window.setTimeout(() => {
      if (isCycleDone) {
        setStepIndex(0);
        setRunCycle((c) => c + 1);
      } else {
        setStepIndex((s) => s + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isCycleDone, stepIndex, tampered]);

  const activeAgent = currentStep.agent;

  const agents: Array<{
    name: 'SCOUT' | 'REPRO' | 'GUARD';
    sub: string;
    color: string;
  }> = [
    { name: 'SCOUT', sub: 'reads repo & stack', color: '#38bdf8' },
    { name: 'REPRO', sub: 'writes failing Vitest', color: '#5eead4' },
    {
      name: 'GUARD',
      sub: tampered ? 'checksum mismatch!' : 'sha256 + secret scan',
      color: tampered ? '#fb7185' : '#34d399',
    },
  ];

  const completedSegments = isCycleDone ? 6 : Math.min(6, Math.round(((stepIndex + 1) / steps.length) * 6));

  return (
    <section id="sandbox" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#5eead4]">
            Isolated Verification
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Then we prove it breaks. And fix it.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Every fix runs inside an isolated clone with baseline test checksums locked. If the
            agent tries to weaken an existing test, Ardane aborts cleanly with zero pushes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTampered((v) => !v)}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
            tampered
              ? 'border-[#fb7185]/60 bg-[#fb7185]/15 text-[#fb7185]'
              : 'border-white/12 bg-white/[0.04] text-zinc-200 hover:border-[#5eead4]/50'
          }`}
        >
          {tampered ? (
            <ShieldAlert className="h-3.5 w-3.5" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-[#34d399]" />
          )}
          {tampered
            ? 'Tamper Simulation: ACTIVE (Click to reset)'
            : 'Simulate Agent Tampering a Baseline Test'}
        </button>
      </div>

      {/* IDE Frame */}
      <div className="mt-8 overflow-hidden rounded-3xl border border-white/12 bg-[#0b0e16] shadow-2xl">
        {/* IDE Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 bg-[#0f131d] px-5 py-3 font-mono text-xs">
          <div className="flex items-center gap-2 text-zinc-400">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-zinc-300">
              ardane / sandbox / acme-shop · run #{runCycle}
            </span>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              tampered ? 'bg-[#fb7185]/15 text-[#fb7185]' : 'bg-[#34d399]/15 text-[#34d399]'
            }`}
          >
            {tampered ? 'ANTI-CHEAT ABORT' : 'BASELINE CHECKSUMS LOCKED'}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Cols: Disposable Sandbox + Animated Radar + Firing Agent Beams */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/8 p-5 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
            <div
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setProbeCoords({
                  x: Math.round(e.clientX - rect.left),
                  y: Math.round(e.clientY - rect.top),
                });
              }}
              onMouseLeave={() => setProbeCoords(null)}
              className={`relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-dashed p-5 transition-colors ${
                tampered
                  ? 'border-[#fb7185]/55 bg-[#fb7185]/[0.03]'
                  : 'border-[#5eead4]/40 bg-[#5eead4]/[0.02]'
              }`}
            >
              {probeCoords && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#5eead4]/25 bg-[#5eead4]/[0.05] blur-[1px]"
                  style={{ left: probeCoords.x, top: probeCoords.y }}
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span className={tampered ? 'font-bold text-[#fb7185]' : 'font-bold text-[#5eead4]'}>
                  DISPOSABLE SANDBOX · ISOLATED CLONE
                </span>
                <span className="text-zinc-500">
                  {probeCoords
                    ? `PROBE [${probeCoords.x}, ${probeCoords.y}]`
                    : 'verifyCommand: npm test'}
                </span>
              </div>

              <div className="my-auto grid grid-cols-1 items-center gap-6 py-4 sm:grid-cols-12">
                {/* 3 Sub-Agent Badges */}
                <div className="space-y-3 sm:col-span-5">
                  {agents.map((agent) => {
                    const isActive = activeAgent === agent.name;
                    return (
                      <motion.div
                        key={agent.name}
                        animate={{
                          x: isActive ? 4 : 0,
                          borderColor: isActive ? agent.color : 'rgba(255,255,255,0.1)',
                        }}
                        transition={{ duration: 0.25 }}
                        className="relative flex items-center justify-between rounded-xl border bg-[#0f131d] px-3.5 py-2.5"
                      >
                      <div>
                          <div className="flex items-center gap-2 font-mono text-xs font-bold text-white">
                            <span>{agent.name}</span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9px] font-semibold transition-opacity duration-200 ${
                                isActive ? 'opacity-100' : 'opacity-0'
                              }`}
                              style={{
                                backgroundColor: `${agent.color}22`,
                                color: agent.color,
                              }}
                            >
                              ACTIVE
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-zinc-400">{agent.sub}</div>
                        </div>
                        <span
                          className={`h-2.5 w-2.5 rounded-full transition-transform ${
                            isActive ? 'scale-125' : 'opacity-55'
                          }`}
                          style={{
                            backgroundColor: agent.color,
                            boxShadow: isActive ? `0 0 14px ${agent.color}` : 'none',
                          }}
                        />
                      </motion.div>
                    );
                  })}
                </div>

                {/* Animated Scope Radar with Live Blips */}
                <div className="flex flex-col items-center justify-center sm:col-span-7">
                  <div className="relative flex h-52 w-52 items-center justify-center rounded-full border border-white/10 bg-[#080a0f]">
                    <svg className="h-full w-full" viewBox="0 0 200 200">
                      <circle
                        cx="100"
                        cy="100"
                        r="80"
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeDasharray="4 4"
                      />
                      <circle cx="100" cy="100" r="52" fill="none" stroke="rgba(255,255,255,0.08)" />
                      <circle cx="100" cy="100" r="24" fill="none" stroke="rgba(255,255,255,0.08)" />

                      {/* Beam line from center to active target blip */}
                      <motion.line
                        x1="100"
                        y1="100"
                        animate={{
                          x2: activeAgent === 'SCOUT' ? 56 : activeAgent === 'REPRO' ? 144 : 128,
                          y2: activeAgent === 'SCOUT' ? 70 : activeAgent === 'REPRO' ? 126 : 54,
                        }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        stroke={
                          activeAgent === 'SCOUT'
                            ? '#38bdf8'
                            : activeAgent === 'REPRO'
                              ? '#5eead4'
                              : tampered
                                ? '#fb7185'
                                : '#34d399'
                        }
                        strokeOpacity="0.45"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />

                      <g className="animate-radar">
                        <path
                          d="M100 100 L100 18 A82 82 0 0 1 172 60 Z"
                          fill={tampered ? 'rgba(251, 113, 133, 0.22)' : 'rgba(94, 234, 212, 0.16)'}
                        />
                        <line
                          x1="100"
                          y1="100"
                          x2="100"
                          y2="18"
                          stroke={tampered ? '#fb7185' : '#5eead4'}
                          strokeWidth="2"
                        />
                      </g>

                      {/* Blips (SCOUT, REPRO, GUARD) */}
                      <circle
                        cx="56"
                        cy="70"
                        r={activeAgent === 'SCOUT' ? 6 : 4}
                        fill="#38bdf8"
                        opacity={activeAgent === 'SCOUT' ? 1 : 0.45}
                      />
                      <circle
                        cx="144"
                        cy="126"
                        r={activeAgent === 'REPRO' ? 6 : 4}
                        fill="#5eead4"
                        opacity={activeAgent === 'REPRO' ? 1 : 0.45}
                      />
                      <circle
                        cx="128"
                        cy="54"
                        r={activeAgent === 'GUARD' ? 6.5 : 4.5}
                        fill={tampered ? '#fb7185' : '#34d399'}
                        opacity={activeAgent === 'GUARD' ? 1 : 0.45}
                      />
                    </svg>
                    <div className="pointer-events-none absolute text-center font-mono">
                      <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                        SCOPE GATE
                      </div>
                      <div
                        className={`text-xs font-bold ${
                          tampered && isCycleDone
                            ? 'text-[#fb7185]'
                            : !isCycleDone
                              ? 'text-[#5eead4]'
                              : 'text-white'
                        }`}
                      >
                        {tampered && isCycleDone
                          ? 'LOCKED'
                          : isCycleDone
                            ? '18/18 PASS'
                            : activeAgent}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Isolated Git & Checksum Strip (aligns left & right panes cleanly) */}
            <div className="grid grid-cols-1 gap-2.5 border-t border-white/8 pt-4 font-mono text-[11px] sm:grid-cols-3">
              <div className="rounded-xl border border-white/8 bg-[#0f131d] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500">ISOLATED BRANCH</div>
                <div className="mt-0.5 truncate font-semibold text-zinc-200">
                  fix/acme-312-totals
                </div>
              </div>

              <div className="rounded-xl border border-white/8 bg-[#0f131d] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500">TEST CHECKSUMS</div>
                <div
                  className={`mt-0.5 font-semibold ${
                    tampered && stepIndex >= 2 ? 'text-[#fb7185]' : 'text-[#34d399]'
                  }`}
                >
                  {tampered && stepIndex >= 2 ? '16/17 MISMATCH' : '17/17 SHA-256 OK'}
                </div>
              </div>

              <div className="rounded-xl border border-white/8 bg-[#0f131d] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500">REMOTE GUARD</div>
                <div
                  className={`mt-0.5 font-semibold ${
                    tampered
                      ? 'text-[#fb7185]'
                      : isCycleDone
                        ? 'text-[#5eead4]'
                        : 'text-zinc-300'
                  }`}
                >
                  {tampered
                    ? '0 pushes (aborted)'
                    : isCycleDone
                      ? 'Ready for Draft PR'
                      : 'Blocked until green'}
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Infinitely Streaming SSE Telemetry Feed + Ticking Budget Bar */}
          <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <span
                    className={`h-2.5 w-2.5 rounded-sm ${
                      tampered
                        ? 'bg-[#fb7185] animate-pulse'
                        : isCycleDone
                          ? 'bg-[#34d399]'
                          : 'bg-[#5eead4] animate-pulse'
                    }`}
                  />
                  <span className="text-white tabular-nums">
                    {tampered
                      ? isCycleDone
                        ? `ABORTED ${currentStep.elapsed}`
                        : `RUNNING ${currentStep.elapsed}`
                      : isCycleDone
                        ? `VERIFIED ${currentStep.elapsed}`
                        : `RUNNING ${currentStep.elapsed}`}
                  </span>
                </div>

                {/* 6-segment live progress bar */}
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4, 5].map((seg) => {
                    const active = seg < completedSegments;
                    return (
                      <motion.span
                        key={seg}
                        animate={{
                          opacity: active ? 1 : 0.25,
                          scaleY: active ? 1.15 : 1,
                        }}
                        className={`h-1.5 w-4 rounded-full ${
                          tampered
                            ? active
                              ? 'bg-[#fb7185]'
                              : 'bg-white/20'
                            : active
                              ? 'bg-[#34d399]'
                              : 'bg-white/20'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 font-mono text-xs">
                {steps.map((row, idx) => {
                  const isArrived = idx < visibleCount;
                  const isNewest = idx === visibleCount - 1 && !isCycleDone;
                  return (
                    <motion.div
                      key={`${tampered}-${row.tag}`}
                      initial={false}
                      animate={{
                        opacity: isArrived ? 1 : 0.18,
                        x: isArrived ? 0 : 8,
                      }}
                      transition={{ duration: 0.28, ease: 'easeOut' }}
                      className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 transition-colors ${
                        isNewest
                          ? tampered
                            ? 'border-[#fb7185]/45 bg-[#fb7185]/[0.06]'
                            : 'border-[#5eead4]/40 bg-[#5eead4]/[0.05]'
                          : 'border-white/6 bg-white/[0.02]'
                      }`}
                    >
                      <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-bold text-zinc-400">
                        {row.tag}
                      </span>
                      <span className={isArrived ? row.tone : 'text-zinc-500'}>{row.msg}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-white/8 pt-4 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">TOKEN BUDGET CAP</span>
                <span className="font-bold text-white tabular-nums">
                  {currentStep.cost} / $0.0500
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/8">
                <motion.div
                  animate={{ width: `${currentStep.budgetPct}%` }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className={`h-full rounded-full ${tampered ? 'bg-[#fb7185]' : 'bg-[#5eead4]'}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
