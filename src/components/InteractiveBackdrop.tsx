import { useEffect, useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

interface Star {
  x: number;
  y: number;
  r: number;
  depth: number;
  phase: number;
  speed: number;
  tone: 'white' | 'mint' | 'cobalt';
}

export function InteractiveBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerX = useMotionValue(-500);
  const pointerY = useMotionValue(-500);
  const auraX = useSpring(pointerX, { stiffness: 120, damping: 26, mass: 0.65 });
  const auraY = useSpring(pointerY, { stiffness: 120, damping: 26, mass: 0.65 });

  // Soft Remagica/Caldrane ambient cursor bloom (no noisy grid across text)
  const auraBg = useMotionTemplate`
    radial-gradient(620px circle at ${auraX}px ${auraY}px, rgba(43, 99, 255, 0.11), rgba(62, 232, 158, 0.04) 42%, transparent 74%)
  `;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const stars: Star[] = Array.from({ length: 115 }, () => {
      const depth = 0.18 + Math.random() * 0.82;
      const roll = Math.random();
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.45 + depth * 0.95,
        depth,
        phase: Math.random() * Math.PI * 2,
        speed: 0.06 + depth * 0.14,
        tone: roll > 0.84 ? 'mint' : roll > 0.68 ? 'cobalt' : 'white',
      };
    });

    const onPointerMove = (e: PointerEvent) => {
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
    };

    const onScroll = () => {
      const current = window.scrollY;
      const delta = current - lastScrollY;
      lastScrollY = current;
      scrollVelocity = Math.max(-28, Math.min(28, scrollVelocity + delta * 0.22));
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      scrollVelocity *= 0.9;
      if (Math.abs(scrollVelocity) < 0.02) scrollVelocity = 0;

      for (const s of stars) {
        s.y -= s.speed + scrollVelocity * s.depth * 0.35;
        if (s.y < -8) s.y = h + 8;
        if (s.y > h + 8) s.y = -8;

        const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * 0.0014 + s.phase));
        const alpha = (0.12 + s.depth * 0.36) * twinkle;

        ctx.fillStyle =
          s.tone === 'mint'
            ? `rgba(62, 232, 158, ${alpha})`
            : s.tone === 'cobalt'
              ? `rgba(120, 165, 255, ${alpha})`
              : `rgba(244, 245, 247, ${alpha})`;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pointerX, pointerY]);

  return (
    <>
      {/* Fixed Cosmic Gradient Sky (Remagica #sky style) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-90"
        style={{
          background:
            'radial-gradient(ellipse 72% 58% at 52% 28%, rgba(25, 28, 52, 0.55), transparent 72%)',
        }}
      />

      {/* Twinkling Parallax Starfield */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      {/* Soft Cursor Atmospheric Glow */}
      <motion.div
        aria-hidden="true"
        style={{ background: auraBg }}
        className="pointer-events-none fixed inset-0 z-0"
      />

      {/* Subtle SVG Film Grain Overlay (prevents dark banding) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.045] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Continuous Architectural 1px Frame Rails (Caldrane-inspired) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-1/2 z-[1] w-full max-w-6xl -translate-x-1/2 border-x border-white/[0.055]"
      />
    </>
  );
}
