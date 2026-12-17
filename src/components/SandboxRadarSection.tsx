import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

export function SandboxRadarSection() {
  const [tampered, setTampered] = useState(false);
  const [probeCoords, setProbeCoords] = useState<{ x: number; y: number } | null>(null);

  const feedRows = tampered
    ? [
        { tag: 'BASE', tone: 'text-[#d9ff3f]', msg: 'Recorded 17 baseline test SHA-256 checksums' },
        { tag: 'REPRO', tone: 'text-[#ffb020]', msg: 'Wrote totals.repro.test.ts → reproduced TypeError' },
        { tag: 'EDIT', tone: 'text-rose-400', msg: 'Agent modified existing src/cart/totals.test.ts' },
        { tag: 'GUARD', tone: 'text-[#ff4d6d] font-bold', msg: '✕ Checksum mismatch! Anti-cheat abort triggered' },
        { tag: 'GIT', tone: 'text-zinc-400', msg: 'Branch discarded cleanly · 0 remote commits pushed' },
      ]
    : [
        { tag: 'BASE', tone: 'text-[#d9ff3f]', msg: 'Recorded 17 baseline test SHA-256 checksums' },
        { tag: 'REPRO', tone: 'text-[#ffb020]', msg: 'Wrote totals.repro.test.ts → FAIL confirmed' },
        { tag: 'PATCH', tone: 'text-[#3ee89e]', msg: 'Applied 9-line minimal fix in src/cart/totals.ts' },
        { tag: 'VERIFY', tone: 'text-[#3ee89e]', msg: 'Vitest 18/18 PASS · 17/17 baseline hashes intact' },
        { tag: 'SECRET', tone: 'text-[#3ee89e]', msg: 'Diff secret & manifest guard: 0 leaks detected' },
      ];

  return (
    <section id="sandbox" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#d9ff3f]">
            Isolated Verification
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Then we prove it breaks. And fix it.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Every fix runs inside an isolated clone with baseline test checksums locked. If the
            agent tries to weaken an existing test, SentinelPR aborts cleanly with zero pushes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTampered((v) => !v)}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
            tampered
              ? 'border-[#ff4d6d]/60 bg-[#ff4d6d]/15 text-[#ff4d6d]'
              : 'border-white/12 bg-white/[0.04] text-zinc-200 hover:border-[#d9ff3f]/50'
          }`}
        >
          {tampered ? <ShieldAlert className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5 text-[#3ee89e]" />}
          {tampered ? 'Tamper Simulation: ACTIVE (Click to reset)' : 'Simulate Agent Tampering a Baseline Test'}
        </button>
      </div>

      {/* Caldrane-style IDE Frame */}
      <div className="mt-8 overflow-hidden rounded-3xl border border-white/12 bg-[#0a0c10] shadow-2xl">
        {/* IDE Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 bg-[#0f1219] px-5 py-3 font-mono text-xs">
          <div className="flex items-center gap-2 text-zinc-400">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-zinc-300">sentinel-pr / sandbox / acme-shop</span>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              tampered ? 'bg-[#ff4d6d]/15 text-[#ff4d6d]' : 'bg-[#3ee89e]/15 text-[#3ee89e]'
            }`}
          >
            {tampered ? 'ANTI-CHEAT ABORT' : 'BASELINE CHECKSUMS LOCKED'}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Cols: Disposable Sandbox + Animated Radar */}
          <div className="border-b border-white/8 p-5 sm:p-7 lg:col-span-7 lg:border-b-0 lg:border-r">
            <div
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setProbeCoords({
                  x: Math.round(e.clientX - rect.left),
                  y: Math.round(e.clientY - rect.top),
                });
              }}
              onMouseLeave={() => setProbeCoords(null)}
              className={`relative overflow-hidden rounded-2xl border border-dashed p-5 transition-colors ${
                tampered ? 'border-[#ff4d6d]/55 bg-[#ff4d6d]/[0.03]' : 'border-[#d9ff3f]/45 bg-[#d9ff3f]/[0.02]'
              }`}
            >
              {probeCoords && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d9ff3f]/25 bg-[#d9ff3f]/[0.05] blur-[1px]"
                  style={{ left: probeCoords.x, top: probeCoords.y }}
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span className={tampered ? 'font-bold text-[#ff4d6d]' : 'font-bold text-[#d9ff3f]'}>
                  DISPOSABLE SANDBOX · ISOLATED CLONE
                </span>
                <span className="text-zinc-500">
                  {probeCoords ? `PROBE [${probeCoords.x}, ${probeCoords.y}]` : 'verifyCommand: npm test'}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                {/* 3 Sub-Agent Badges */}
                <div className="space-y-3 sm:col-span-5">
                  {[
                    { name: 'SCOUT', sub: 'reads repo & stack', color: '#2b63ff', active: true },
                    { name: 'REPRO', sub: 'writes failing Vitest', color: '#d9ff3f', active: true },
                    {
                      name: 'GUARD',
                      sub: tampered ? 'checksum mismatch!' : 'sha256 + secret scan',
                      color: tampered ? '#ff4d6d' : '#3ee89e',
                      active: true,
                    },
                  ].map((agent) => (
                    <motion.div
                      key={agent.name}
                      whileHover={{ x: 4 }}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0d1017] px-3.5 py-2.5"
                    >
                      <div>
                        <div className="font-mono text-xs font-bold text-white">{agent.name}</div>
                        <div className="font-mono text-[11px] text-zinc-400">{agent.sub}</div>
                      </div>
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: agent.color,
                          boxShadow: `0 0 12px ${agent.color}`,
                        }}
                      />
                    </motion.div>
                  ))}
                </div>

                {/* Animated Scope Radar */}
                <div className="flex flex-col items-center justify-center sm:col-span-7">
                  <div className="relative flex h-52 w-52 items-center justify-center rounded-full border border-white/10 bg-[#07090d]">
                    <svg className="h-full w-full" viewBox="0 0 200 200">
                      <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
                      <circle cx="100" cy="100" r="52" fill="none" stroke="rgba(255,255,255,0.08)" />
                      <circle cx="100" cy="100" r="24" fill="none" stroke="rgba(255,255,255,0.08)" />
                      <g className="animate-radar">
                        <path
                          d="M100 100 L100 18 A82 82 0 0 1 172 60 Z"
                          fill={tampered ? 'rgba(255, 77, 109, 0.22)' : 'rgba(217, 255, 63, 0.18)'}
                        />
                        <line
                          x1="100"
                          y1="100"
                          x2="100"
                          y2="18"
                          stroke={tampered ? '#ff4d6d' : '#d9ff3f'}
                          strokeWidth="2"
                        />
                      </g>
                      <circle cx="56" cy="70" r="4.5" fill="#2b63ff" />
                      <circle cx="144" cy="126" r="4.5" fill="#3ee89e" />
                      <circle cx="128" cy="54" r="5" fill={tampered ? '#ff4d6d' : '#d9ff3f'} />
                    </svg>
                    <div className="pointer-events-none absolute text-center font-mono">
                      <div className="text-[10px] uppercase tracking-wider text-zinc-500">SCOPE GATE</div>
                      <div className={`text-xs font-bold ${tampered ? 'text-[#ff4d6d]' : 'text-white'}`}>
                        {tampered ? 'LOCKED' : '18/18 PASS'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Live Telemetry Feed + Budget Bar */}
          <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <span
                    className={`h-2.5 w-2.5 rounded-sm ${
                      tampered ? 'bg-[#ff4d6d]' : 'bg-[#3ee89e] animate-pulse'
                    }`}
                  />
                  <span className="text-white">{tampered ? 'ABORTED 00:19s' : 'VERIFIED 00:38s'}</span>
                </div>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4, 5].map((seg) => (
                    <span
                      key={seg}
                      className={`h-1.5 w-4 rounded-full ${
                        tampered
                          ? seg < 3
                            ? 'bg-[#ff4d6d]'
                            : 'bg-white/10'
                          : 'bg-[#3ee89e]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2 font-mono text-xs">
                {feedRows.map((row) => (
                  <div
                    key={row.tag + row.msg}
                    className="flex items-start gap-2.5 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2"
                  >
                    <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-bold text-zinc-400">
                      {row.tag}
                    </span>
                    <span className={row.tone}>{row.msg}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-white/8 pt-4 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">TOKEN BUDGET CAP</span>
                <span className="font-bold text-white">
                  {tampered ? '$0.0011 / $0.0500' : '$0.0021 / $0.0500'}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/8">
                <motion.div
                  animate={{ width: tampered ? '24%' : '42%' }}
                  className={`h-full rounded-full ${tampered ? 'bg-[#ff4d6d]' : 'bg-[#d9ff3f]'}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

