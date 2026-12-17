import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { SpotlightCard } from './SpotlightCard';

function WireframeGlobeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const points: Array<{ lat: number; lon: number }> = [];
    for (let i = 0; i < 9; i += 1) {
      const lat = ((i + 1) / 10) * Math.PI - Math.PI / 2;
      for (let j = 0; j < 18; j += 1) {
        points.push({ lat, lon: (j / 18) * Math.PI * 2 });
      }
    }

    const render = (t: number) => {
      const w = 220;
      const h = 132;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const angle = t * 0.00055;
      const r = 48;
      const cx = w / 2;
      const cy = h / 2;

      for (const p of points) {
        const lon = p.lon + angle;
        const x = r * Math.cos(p.lat) * Math.sin(lon);
        const y = r * Math.sin(p.lat);
        const z = r * Math.cos(p.lat) * Math.cos(lon);
        const depth = (z + r) / (2 * r);
        ctx.fillStyle =
          depth > 0.72
            ? `rgba(217, 255, 63, ${0.35 + depth * 0.65})`
            : `rgba(161, 161, 170, ${0.15 + depth * 0.45})`;
        ctx.beginPath();
        ctx.arc(cx + x, cy + y, 1.1 + depth * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return <canvas ref={canvasRef} className="mx-auto h-[132px] w-[220px]" />;
}

export function NumbersMicroVisuals() {
  return (
    <section id="numbers" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div>
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#d9ff3f]">
          By the Numbers
        </span>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Zero unverified PRs. Measurable from day one.
        </h2>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Card 1: Laser Sweep Noise Filter */}
        <SpotlightCard className="p-6" spotlightColor="rgba(62, 232, 158, 0.14)">
          <div className="relative h-36 overflow-hidden rounded-2xl border border-white/8 bg-[#07090d] p-3 font-mono text-[11px]">
            <motion.div
              animate={{ x: ['-10%', '110%', '-10%'] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 left-0 w-10 border-r border-[#d9ff3f] bg-gradient-to-r from-transparent to-[#d9ff3f]/25"
            />
            <div className="grid grid-cols-2 gap-2">
              <span className="rounded-lg border border-white/8 px-2 py-1.5 text-zinc-500">× ResizeObserver</span>
              <span className="rounded-lg border border-[#3ee89e]/35 bg-[#3ee89e]/10 px-2 py-1.5 text-[#3ee89e]">✓ Checkout NPE</span>
              <span className="rounded-lg border border-white/8 px-2 py-1.5 text-zinc-500">× AbortError</span>
              <span className="rounded-lg border border-white/8 px-2 py-1.5 text-zinc-500">× Dup PR #88</span>
              <span className="rounded-lg border border-white/8 px-2 py-1.5 text-zinc-500">× MetaMask</span>
              <span className="rounded-lg border border-[#3ee89e]/35 bg-[#3ee89e]/10 px-2 py-1.5 text-[#3ee89e]">✓ Session Null</span>
            </div>
          </div>

          <div className="mt-5">
            <div className="font-mono text-3xl font-extrabold text-[#3ee89e]">$0.00</div>
            <div className="mt-1 text-sm font-semibold text-white">Pre-Filter &amp; Open-PR Dedup</div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Strips PII, drops benign client noise, and skips issues already tracked on GitHub before any LLM call.
            </p>
          </div>
        </SpotlightCard>

        {/* Card 2: 3D Dotted Globe / Continuous Guardrails */}
        <SpotlightCard className="p-6" spotlightColor="rgba(217, 255, 63, 0.14)">
          <div className="flex h-36 items-center justify-center rounded-2xl border border-white/8 bg-[#07090d]">
            <WireframeGlobeCanvas />
          </div>

          <div className="mt-5">
            <div className="font-mono text-3xl font-extrabold text-[#d9ff3f]">100%</div>
            <div className="mt-1 text-sm font-semibold text-white">Checksum-Locked Verification</div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Every PR passes a newly written failing reproduction, full test suite, and SHA-256 baseline integrity check.
            </p>
          </div>
        </SpotlightCard>

        {/* Card 3: 6-Phase Horizontal Pipeline & Golden Evals */}
        <SpotlightCard className="p-6" spotlightColor="rgba(43, 99, 255, 0.18)">
          <div className="flex h-36 flex-col justify-between rounded-2xl border border-white/8 bg-[#07090d] p-4 font-mono text-[11px]">
            <div className="flex items-center justify-between text-zinc-400">
              <span>GOLDEN EVAL BENCH</span>
              <span className="text-[#d9ff3f] font-bold">10 CASES</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {['INGEST', 'SCRUB', 'RCA', 'REPRO', 'VERIFY', 'GATE'].map((phase, idx) => (
                <div key={phase} className="flex items-center gap-1.5">
                  <span className="rounded border border-white/12 bg-white/[0.04] px-1.5 py-1 text-[10px] font-bold text-white">
                    {phase}
                  </span>
                  {idx < 5 && <span className="h-px w-2 bg-[#2b63ff]" />}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Vault Encryption</span>
              <span className="text-[#3ee89e] font-semibold">AES-256-GCM · BYOK</span>
            </div>
          </div>

          <div className="mt-5">
            <div className="font-mono text-3xl font-extrabold text-[#2b63ff]">6 Phases</div>
            <div className="mt-1 text-sm font-semibold text-white">Benchmarked End-to-End</div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Track RCA accuracy, token spend per bug, and HITL approval funnels directly inside Engineering Ops.
            </p>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
