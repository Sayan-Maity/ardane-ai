import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SpotlightCard } from './SpotlightCard';

/**
 * Card 1 Canvas: Halftone signal field swept by a vertical laser beam.
 * Ahead of the beam = unscanned neutral signals; behind the beam =
 * deterministically classified into muted dropped noise (x) vs glowing emerald confirmed bugs.
 */
function HalftoneLaserSweepCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    // Seed deterministic dot classification
    const cols = 22;
    const rows = 9;
    const dots: Array<{ c: number; r: number; kind: 'drop' | 'confirm' | 'pii' }> = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const kind = frac > 0.84 ? 'confirm' : frac > 0.68 ? 'pii' : 'drop';
        dots.push({ c, r, kind });
      }
    }

    const render = (t: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(120, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Continuous left-to-right sweep with smooth pause & reset fade
      const cycle = (t * 0.00032) % 1.25;
      const beamX = (Math.min(cycle, 1.05) - 0.05) * w;

      const padX = 16;
      const padY = 16;
      const stepX = (w - padX * 2) / (cols - 1);
      const stepY = (h - padY * 2) / (rows - 1);

      for (const d of dots) {
        const x = padX + d.c * stepX;
        const y = padY + d.r * stepY;
        const dist = beamX - x;
        const nearBeam = Math.abs(dist) < 22;

        if (dist < 0) {
          // Ahead of laser: faint raw telemetry dots
          ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.kind === 'confirm') {
          // Verified real bug promoted
          ctx.fillStyle = nearBeam ? '#5eead4' : '#34d399';
          ctx.beginPath();
          ctx.arc(x, y, nearBeam ? 3.2 : 2.3, 0, Math.PI * 2);
          ctx.fill();
          if (nearBeam) {
            ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (d.kind === 'pii') {
          // Scrubbed PII node
          ctx.fillStyle = nearBeam ? '#38bdf8' : 'rgba(56, 189, 248, 0.55)';
          ctx.fillRect(x - 1.6, y - 1.6, 3.2, 3.2);
        } else {
          // Dropped noise: draws tiny crisp × or dim pixel
          ctx.strokeStyle = nearBeam
            ? 'rgba(251, 113, 133, 0.65)'
            : 'rgba(148, 163, 184, 0.14)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - 1.6, y - 1.6);
          ctx.lineTo(x + 1.6, y + 1.6);
          ctx.moveTo(x + 1.6, y - 1.6);
          ctx.lineTo(x - 1.6, y + 1.6);
          ctx.stroke();
        }
      }

      // Sweeping Laser Beam + Soft Trail
      if (cycle < 1.08) {
        const trail = ctx.createLinearGradient(beamX - 48, 0, beamX, 0);
        trail.addColorStop(0, 'rgba(94, 234, 212, 0)');
        trail.addColorStop(1, 'rgba(94, 234, 212, 0.22)');
        ctx.fillStyle = trail;
        ctx.fillRect(beamX - 48, 0, 48, h);

        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(beamX, 4);
        ctx.lineTo(beamX, h - 4);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full" />;
}

/**
 * Card 2 Canvas: High-density tilted 3D Fibonacci-lattice wireframe globe
 * with orbital telemetry ring and cursor-responsive rotation speed.
 */
function WireframeGlobeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let angle = 0;
    let lastTime = performance.now();

    // Dense Fibonacci sphere distribution (780 fine points, cropped planetary arc)
    const count = 780;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const points = Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        beacon: i % 53 === 0,
      };
    });

    const tilt = 0.24;
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);

    const render = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      angle += dt * (hoverRef.current ? 0.0012 : 0.00042);

      const rect = canvas.getBoundingClientRect();
      const w = Math.max(220, Math.floor(rect.width));
      const h = Math.max(130, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Oversized cropped hemisphere sweeping across the card
      const cx = w * 0.5;
      const cy = h * 0.94;
      const r = Math.max(w * 0.44, h * 0.94);

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      // Subtle atmospheric glow under the horizon
      const horizonGlow = ctx.createRadialGradient(cx, cy, r * 0.55, cx, cy, r * 1.15);
      horizonGlow.addColorStop(0, 'rgba(94, 234, 212, 0.10)');
      horizonGlow.addColorStop(1, 'rgba(94, 234, 212, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, w, h);

      // Sweeping orbital arc
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.14, r * 0.32, 0, Math.PI, Math.PI * 2);
      ctx.stroke();

      const satTheta = Math.PI + ((angle * 1.8) % Math.PI);
      const satX = Math.cos(satTheta) * r * 1.14;
      const satY = Math.sin(satTheta) * r * 0.32;
      ctx.fillStyle = '#5eead4';
      ctx.beginPath();
      ctx.arc(satX, satY, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (const p of points) {
        // Rotate around Y
        const rx = p.x * cosA - p.z * sinA;
        const rz = p.x * sinA + p.z * cosA;
        // Tilt around X
        const ty = p.y * cosTilt - rz * sinTilt;
        const tz = p.y * sinTilt + rz * cosTilt;

        const sx = cx + rx * r;
        const sy = cy + ty * r;
        if (sy < -8 || sy > h + 8 || sx < -8 || sx > w + 8) continue;

        const depth = (tz + 1) * 0.5; // 0 (back) -> 1 (front)

        if (p.beacon && depth > 0.52) {
          const pulse = 0.5 + 0.5 * Math.sin(now * 0.005 + p.x * 10);
          ctx.fillStyle = `rgba(94, 234, 212, ${0.5 + depth * 0.5})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.5 + pulse * 0.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `rgba(94, 234, 212, ${0.26 * pulse})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6 + pulse * 2.2, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle =
            depth > 0.54
              ? `rgba(226, 232, 240, ${0.14 + depth * 0.52})`
              : `rgba(148, 163, 184, ${0.04 + depth * 0.12})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 0.45 + depth * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      className="h-full w-full cursor-pointer"
    />
  );
}

const EVAL_PHASES = [
  { code: 'INGEST', log: '> polling 25 unresolved sentry events' },
  { code: 'SCRUB', log: '> masking PII & dropping 70% noise ($0)' },
  { code: 'RCA', log: '> localizing root cause in src/cart/totals.ts' },
  { code: 'REPRO', log: '> running failing vitest reproduction first' },
  { code: 'VERIFY', log: '> checking 17/17 baseline sha256 checksums' },
  { code: 'GATE', log: '> draft PR #142 verified · 10/10 evals pass' },
];

export function NumbersMicroVisuals() {
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % EVAL_PHASES.length);
    }, 1750);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="numbers" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div>
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#5eead4]">
          By the Numbers
        </span>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Zero unverified PRs. Measurable from day one.
        </h2>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Card 1: Halftone Laser Sweep Noise Filter */}
        <SpotlightCard className="p-6" spotlightColor="rgba(52, 211, 153, 0.14)">
          <div className="relative h-36 overflow-hidden rounded-2xl border border-white/8 bg-[#080a0f]">
            <HalftoneLaserSweepCanvas />
            <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between font-mono text-[10px]">
              <span className="rounded bg-black/75 px-1.5 py-0.5 text-zinc-400">× noise dropped</span>
              <span className="rounded bg-[#34d399]/15 px-1.5 py-0.5 font-semibold text-[#34d399]">
                ✓ bugs promoted
              </span>
            </div>
          </div>

          <div className="mt-5">
            <div className="font-mono text-3xl font-extrabold text-[#34d399]">$0.00</div>
            <div className="mt-1 text-sm font-semibold text-white">Pre-Filter &amp; Open-PR Dedup</div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Strips PII, drops benign client noise, and skips issues already tracked on GitHub before any LLM call.
            </p>
          </div>
        </SpotlightCard>

        {/* Card 2: Tilted Fibonacci 3D Globe */}
        <SpotlightCard className="p-6" spotlightColor="rgba(94, 234, 212, 0.14)">
          <div className="relative h-36 overflow-hidden rounded-2xl border border-white/8 bg-[#080a0f]">
            <WireframeGlobeCanvas />
            <span className="pointer-events-none absolute bottom-2 right-2.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-[#5eead4]">
              SHA-256 LOCKED
            </span>
          </div>

          <div className="mt-5">
            <div className="font-mono text-3xl font-extrabold text-[#5eead4]">100%</div>
            <div className="mt-1 text-sm font-semibold text-white">Checksum-Locked Verification</div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Every PR passes a newly written failing reproduction, full test suite, and SHA-256 baseline integrity check.
            </p>
          </div>
        </SpotlightCard>

        {/* Card 3: Animated 6-Phase Golden Eval Pipeline */}
        <SpotlightCard className="p-6" spotlightColor="rgba(56, 189, 248, 0.16)">
          <div className="flex h-36 flex-col justify-between rounded-2xl border border-white/8 bg-[#080a0f] p-3.5 font-mono text-[11px]">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-[10px]">GOLDEN EVAL BENCH</span>
              <span className="text-[10px] font-bold text-[#5eead4]">10 CASES · PASS@1</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {EVAL_PHASES.map((phase, idx) => {
                const isActive = idx === phaseIdx;
                const isDone = idx < phaseIdx;
                return (
                  <button
                    key={phase.code}
                    type="button"
                    onClick={() => setPhaseIdx(idx)}
                    className={`relative cursor-pointer overflow-hidden rounded-md border px-2 py-1 text-center text-[10px] font-bold transition ${
                      isActive
                        ? 'border-[#5eead4]/75 bg-[#5eead4]/15 text-[#5eead4] shadow-[0_0_12px_rgba(94,234,212,0.22)]'
                        : isDone
                          ? 'border-[#34d399]/35 bg-[#34d399]/8 text-[#34d399]'
                          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25'
                    }`}
                  >
                    {phase.code}
                  </button>
                );
              })}
            </div>

            <div className="h-4 overflow-hidden text-[10px] text-zinc-400">
              <AnimatePresence mode="wait">
                <motion.div
                  key={phaseIdx}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="truncate font-mono text-[#38bdf8]"
                >
                  {EVAL_PHASES[phaseIdx].log}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-5">
            <div className="font-mono text-3xl font-extrabold text-[#38bdf8]">6 Phases</div>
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
