import { useEffect, useRef } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';

interface ParticleWordmarkFooterProps {
  onOpenAuth: (mode: 'signin' | 'signup', intent?: 'sample' | 'repo') => void;
}

interface Particle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  accent: boolean;
}

export function ParticleWordmarkFooter({ onOpenAuth }: ParticleWordmarkFooterProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let particles: Particle[] = [];

    const buildParticles = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(120, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.min(w * 0.165, 118);
      octx.font = `800 ${fontSize}px Sora, Inter, sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#fff';
      octx.fillText('sentinelpr', w / 2, h / 2);

      const data = octx.getImageData(0, 0, w, h).data;
      const step = w < 520 ? 4 : 5;
      particles = [];
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const alpha = data[(y * w + x) * 4 + 3];
          if (alpha > 100) {
            // Start dispersed along a diagonal cosmic sweep so they coalesce into the letters
            const scatter = 45 + (x / w) * 65;
            particles.push({
              ox: x,
              oy: y,
              x: x + (Math.random() - 0.35) * scatter,
              y: y + (Math.random() - 0.65) * scatter,
              vx: 0,
              vy: 0,
              accent: x > w * 0.72,
            });
          }
        }
      }
    };

    buildParticles();
    window.addEventListener('resize', buildParticles);

    let hasCoalesced = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasCoalesced) {
          hasCoalesced = true;
          const w = canvas.getBoundingClientRect().width || 800;
          for (const p of particles) {
            const scatter = 45 + (p.ox / w) * 75;
            p.x = p.ox + (Math.random() - 0.35) * scatter;
            p.y = p.oy + (Math.random() - 0.65) * scatter;
          }
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(canvas);

    const tick = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      const ptr = pointerRef.current;

      for (const p of particles) {
        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 64 && dist > 0.1) {
            const force = ((64 - dist) / 64) * 3.2;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.vx += (p.ox - p.x) * 0.09;
        p.vy += (p.oy - p.y) * 0.09;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = p.accent ? '#d9ff3f' : '#e4e4e7';
        ctx.globalAlpha = p.accent ? 0.92 : 0.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', buildParticles);
    };
  }, []);

  return (
    <footer className="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6">
      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b0d13]">
        <div className="grid grid-cols-1 items-center gap-6 px-6 py-12 sm:px-10 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Your next outage, solved before coffee.
            </h2>
            <p className="max-w-xl text-sm text-zinc-400">
              Load the pre-seeded Sample Repository in 1 click—zero tokens required—or connect your
              own GitHub and Sentry tokens in under 2 minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'sample')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#d9ff3f] px-5 py-3 text-sm font-bold text-[#06070a] transition hover:bg-[#e5ff70]"
            >
              <Sparkles className="h-4 w-4" />
              Launch Sample Space
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'repo')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30"
            >
              Connect Repo
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive Stippled Wordmark (Hover cursor repels particles!) */}
        <div className="border-t border-white/8 bg-[#06070a] px-4 pt-6 pb-5">
          <canvas
            ref={canvasRef}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                active: true,
              };
            }}
            onMouseLeave={() => {
              pointerRef.current.active = false;
            }}
            className="mx-auto block h-28 w-full max-w-4xl cursor-crosshair sm:h-40"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-2 font-mono text-[11px] text-zinc-500">
            <span>SentinelPR · Hover the wordmark above</span>
            <span>Zero-LLM Shield · Reproduce-First · HITL Gated</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

