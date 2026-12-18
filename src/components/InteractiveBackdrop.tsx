import { useEffect, useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import type { UnifiedParticle } from '../types';
import {
  buildAlphaPalette,
  clamp,
  gaussian,
  lerp,
  projectGalaxyPoint,
  sampleSpiralGalaxy,
  sampleWordmarkTargets,
  smoothstep,
} from '../utils';

const TEAL_STEPS = buildAlphaPalette('94, 234, 212');
const WHITE_STEPS = buildAlphaPalette('241, 245, 249');
const COBALT_STEPS = buildAlphaPalette('139, 196, 255');

export function InteractiveBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerX = useMotionValue(-500);
  const pointerY = useMotionValue(-500);
  const auraX = useSpring(pointerX, { stiffness: 120, damping: 26, mass: 0.65 });
  const auraY = useSpring(pointerY, { stiffness: 120, damping: 26, mass: 0.65 });

  const auraBg = useMotionTemplate`
    radial-gradient(620px circle at ${auraX}px ${auraY}px, rgba(56, 189, 248, 0.11), rgba(94, 234, 212, 0.06) 42%, transparent 74%)
  `;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let cancelled = false;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let particles: UnifiedParticle[] = [];
    let smoothScrollRatio = 0;
    let smoothCoalesce = 0;
    let ptr = { x: -999, y: -999, active: false };

    const buildParticles = () => {
      const prev = particles;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const stageEl = document.getElementById('ardane-wordmark-stage');
      const stageRect = stageEl?.getBoundingClientRect();
      const stageW = Math.max(320, Math.floor(stageRect?.width ?? Math.min(w - 32, 1024)));
      const stageH = Math.max(180, Math.floor(stageRect?.height ?? 224));

      const wordmarkCount = Math.min(4800, Math.max(2800, Math.floor(w * 3.5)));
      const ambientCount = 520;
      const wordmarkTargets = sampleWordmarkTargets(stageW, stageH, wordmarkCount);

      particles = [];
      const galaxyMaxR = Math.max(w, h) * 0.54;

      const createBgLayouts = () => {
        // Pattern 0 (Hero): Tilted 3-arm spiral galaxy sweeping diagonally across screen
        const g0 = sampleSpiralGalaxy(galaxyMaxR, 3, 2.85, 1);

        // Pattern 1 (Workflow): Lush Milky-Way river streaming diagonally across viewport
        const p1x = Math.random() * (w + 160);
        const normX = p1x / Math.max(1, w);
        const riverCenterY = h * 0.54 - (normX - 0.5) * h * 0.28 + Math.sin(normX * Math.PI * 2.1) * 58;
        const p1y = riverCenterY + gaussian() * (h * 0.19);
        const p1amp = 10 + Math.random() * 18;

        // Pattern 2 (Cream Bento): Twin outer nebula curtains flanking left & right edges
        const side = Math.random() < 0.5 ? -1 : 1;
        const wingWidth = Math.max(110, (w - Math.min(w * 0.86, 1120)) * 0.5 + 95);
        const p2x = side < 0 ? Math.random() * wingWidth : w - Math.random() * wingWidth;
        const p2y = Math.random() * h;

        // Pattern 3 (Sandbox & HITL): Swirling 2-arm deep cosmic vortex (thick & cloudy)
        const g3 = sampleSpiralGalaxy(galaxyMaxR * 0.96, 2, 3.6, -1);

        return {
          g0r: g0.r,
          g0angle: g0.angle,
          g0speed: g0.speed,
          g0scatterX: g0.scatterX,
          g0scatterY: g0.scatterY,
          p1x,
          p1y,
          p1amp,
          p2x,
          p2y,
          g3r: g3.r,
          g3angle: g3.angle,
          g3speed: g3.speed,
          g3scatterX: g3.scatterX,
          g3scatterY: g3.scatterY,
        };
      };

      const c0 = Math.cos(-0.34);
      const s0 = Math.sin(-0.34);

      for (let i = 0; i < wordmarkTargets.length; i += 1) {
        const wt = wordmarkTargets[i];
        const bg = createBgLayouts();
        const prior = prev[i];
        const initPos = projectGalaxyPoint(
          bg.g0r,
          bg.g0angle,
          bg.g0scatterX,
          bg.g0scatterY,
          w * 0.54,
          h * 0.48,
          c0,
          s0
        );
        const isStar = Math.random() < 0.065;
        particles.push({
          ...bg,
          relOx: wt.relOx,
          relOy: wt.relOy,
          x: prior ? prior.x : initPos.x,
          y: prior ? prior.y : initPos.y,
          vx: prior ? prior.vx : 0,
          vy: prior ? prior.vy : 0,
          r: isStar ? 1.25 + Math.random() * 0.85 : 0.55 + Math.random() * 0.72,
          baseAlpha: isStar ? 0.65 + Math.random() * 0.35 : 0.34 + Math.random() * 0.56,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.0014 + Math.random() * 0.0028,
          delay: wt.delay,
          streamSpeed: 0.055 + Math.random() * 0.085,
          isWisp: wt.isWisp,
          isCobalt: !wt.isWisp && Math.random() > 0.76,
          isStar,
          isAmbient: false,
        });
      }

      for (let i = 0; i < ambientCount; i += 1) {
        const bg = createBgLayouts();
        const prior = prev[wordmarkTargets.length + i];
        const isStar = Math.random() < 0.16;
        const initPos = projectGalaxyPoint(
          bg.g0r,
          bg.g0angle,
          bg.g0scatterX,
          bg.g0scatterY,
          w * 0.54,
          h * 0.48,
          c0,
          s0
        );
        particles.push({
          ...bg,
          relOx: (Math.random() - 0.5) * w,
          relOy: (Math.random() - 0.5) * stageH * 1.45,
          x: prior ? prior.x : initPos.x,
          y: prior ? prior.y : initPos.y,
          vx: prior ? prior.vx : 0,
          vy: prior ? prior.vy : 0,
          r: isStar ? 1.2 + Math.random() * 0.9 : 0.5 + Math.random() * 0.6,
          baseAlpha: isStar ? 0.45 + Math.random() * 0.42 : 0.18 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.0012 + Math.random() * 0.0026,
          delay: 0,
          streamSpeed: 0.04 + Math.random() * 0.06,
          isWisp: Math.random() > 0.74,
          isCobalt: Math.random() > 0.72,
          isStar,
          isAmbient: true,
        });
      }
    };

    buildParticles();
    document.fonts?.ready.then(() => {
      if (!cancelled) buildParticles();
    });
    window.addEventListener('resize', buildParticles);

    const onPointerMove = (e: PointerEvent) => {
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
      ptr = { x: e.clientX, y: e.clientY, active: true };
    };
    const onPointerLeave = () => {
      ptr.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    const c0 = Math.cos(-0.34);
    const s0 = Math.sin(-0.34);
    const c3 = Math.cos(0.28);
    const s3 = Math.sin(0.28);

    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      const vh = window.innerHeight || 800;
      const docH = document.documentElement.scrollHeight;
      const maxScroll = Math.max(1, docH - vh);
      const rawScrollRatio = clamp(window.scrollY / maxScroll, 0, 1);
      smoothScrollRatio += (rawScrollRatio - smoothScrollRatio) * 0.085;

      // Measure live footer wordmark landing target in viewport coords
      const stageEl = document.getElementById('ardane-wordmark-stage');
      const stageRect = stageEl?.getBoundingClientRect();
      const validStage = stageRect && stageRect.width > 0 ? stageRect : null;
      const stageCenterX = validStage ? validStage.left + validStage.width * 0.5 : w * 0.5;
      const stageCenterY = validStage ? validStage.top + validStage.height * 0.5 : h * 0.72;

      let targetCoalesce = 0;
      if (validStage) {
        const atPageBottom = window.scrollY + vh >= docH - 28;
        if (atPageBottom) {
          targetCoalesce = 1;
        } else {
          const startY = vh * 1.06;
          const endY = vh * 0.54;
          targetCoalesce = clamp((startY - validStage.top) / Math.max(120, startY - endY), 0, 1);
        }
      }
      smoothCoalesce += (targetCoalesce - smoothCoalesce) * 0.095;

      const pNorm = clamp(smoothScrollRatio / 0.78, 0, 1) * 3;
      const seg = Math.min(2, Math.floor(pNorm));
      const frac = smoothstep(pNorm - seg);

      const g0cx = w * 0.54;
      const g0cy = h * 0.48;
      const g3cx = w * 0.5;
      const g3cy = h * 0.52;

      for (const p of particles) {
        // Pattern 0: Continuously rotating 3-arm spiral galaxy
        const a0 = p.g0angle + t * p.g0speed;
        const l0x = Math.cos(a0) * p.g0r + p.g0scatterX;
        const l0y = (Math.sin(a0) * p.g0r + p.g0scatterY) * 0.62;
        const p0LiveX = g0cx + l0x * c0 - l0y * s0;
        const p0LiveY = g0cy + l0x * s0 + l0y * c0;

        // Pattern 1: Continuously flowing Milky-Way nebula stream
        const p1Span = w + 160;
        const p1LiveX = ((p.p1x + t * p.streamSpeed) % p1Span) - 80;
        const p1LiveY = p.p1y + Math.sin(t * 0.0014 + p.phase) * p.p1amp;

        // Pattern 2: Twin drifting flanking plumes around Cream Bento
        const p2LiveX = p.p2x + Math.sin(t * 0.0009 + p.phase) * 14;
        const p2LiveY = ((p.p2y - t * p.streamSpeed * 0.45 + h * 10) % (h + 40)) - 20;

        // Pattern 3: Swirling deep vortex spiral galaxy
        const a3 = p.g3angle + t * p.g3speed;
        const l3x = Math.cos(a3) * p.g3r + p.g3scatterX;
        const l3y = (Math.sin(a3) * p.g3r + p.g3scatterY) * 0.68;
        const p3LiveX = g3cx + l3x * c3 - l3y * s3;
        const p3LiveY = g3cy + l3x * s3 + l3y * c3;

        let bgX: number;
        let bgY: number;
        if (seg === 0) {
          bgX = lerp(p0LiveX, p1LiveX, frac);
          bgY = lerp(p0LiveY, p1LiveY, frac);
        } else if (seg === 1) {
          bgX = lerp(p1LiveX, p2LiveX, frac);
          bgY = lerp(p1LiveY, p2LiveY, frac);
        } else {
          bgX = lerp(p2LiveX, p3LiveX, frac);
          bgY = lerp(p2LiveY, p3LiveY, frac);
        }

        // Lively micro-turbulence even at rest
        bgX += Math.sin(t * 0.0013 + p.phase) * 7.5;
        bgY += Math.cos(t * 0.0011 + p.phase) * 7.5;

        let tx = bgX;
        let ty = bgY;
        let localEase = 0;

        if (!p.isAmbient && smoothCoalesce > 0.002) {
          const localT = clamp((smoothCoalesce - p.delay) / (1 - p.delay), 0, 1);
          localEase = 1 - Math.pow(1 - localT, 3);
          const wx = stageCenterX + p.relOx;
          const wy = stageCenterY + p.relOy;
          tx = lerp(bgX, wx, localEase);
          ty = lerp(bgY, wy, localEase);
        } else if (p.isAmbient && smoothCoalesce > 0.1) {
          const wx = stageCenterX + p.relOx;
          const wy = stageCenterY + p.relOy;
          tx = lerp(bgX, wx, smoothCoalesce * 0.35);
          ty = lerp(bgY, wy, smoothCoalesce * 0.35);
        }

        // Cursor magnetic swirl + bulge
        let cursorBoost = 0;
        let cursorStrength = 0;
        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const distSq = dx * dx + dy * dy;
          const radius = localEase > 0.5 ? 116 : 120;
          if (distSq < radius * radius && distSq > 0.25) {
            const dist = Math.sqrt(distSq);
            const strength = (radius - dist) / radius;
            const push = localEase > 0.5 ? 4.8 : 2.1;
            p.vx += (dx / dist) * strength * push;
            p.vy += (dy / dist) * strength * push;
            cursorStrength = strength;
            cursorBoost = strength * 0.34;
          }
        }

        // Guard against wrap-around teleport jumps in streaming patterns (disabled while coalescing)
        if (
          smoothCoalesce < 0.02 &&
          (Math.abs(tx - p.x) > w * 0.75 || Math.abs(ty - p.y) > h * 0.75)
        ) {
          p.x = tx;
          p.y = ty;
          p.vx = 0;
          p.vy = 0;
        } else {
          const stiffness = lerp(0.11, 0.28, localEase);
          const damping = lerp(0.8, 0.72, localEase);
          p.vx += (tx - p.x) * stiffness;
          p.vy += (ty - p.y) * stiffness;
          p.vx *= damping;
          p.vy *= damping;
          p.x += p.vx;
          p.y += p.vy;
        }

        if (p.x < -12 || p.x > w + 12 || p.y < -12 || p.y > h + 12) continue;

        const twinkle = 0.66 + 0.34 * Math.sin(t * p.twinkleSpeed + p.phase);
        const bgOpacityScale = p.isAmbient ? 0.72 : p.isStar ? 0.68 : 0.44;
        const opacity = clamp(
          p.baseAlpha * lerp(bgOpacityScale, 0.98, localEase) * lerp(twinkle, 1, localEase) +
            cursorBoost,
          0.06,
          0.98
        );
        const bucket = clamp(Math.floor(opacity * 15), 0, 15);
        const palette = p.isWisp ? TEAL_STEPS : p.isCobalt ? COBALT_STEPS : WHITE_STEPS;
        ctx.fillStyle = palette[bucket];

        const size = p.r * lerp(1.18, 1.48, localEase) * (1 + cursorStrength * 0.72);
        if (p.isStar && localEase < 0.6) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, size * 0.78, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(p.x, p.y, size, size);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', buildParticles);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [pointerX, pointerY]);

  return (
    <>
      {/* Fixed Cosmic Nebula Sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-95"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 54% 34%, rgba(30, 38, 68, 0.58), rgba(14, 24, 38, 0.25) 48%, transparent 76%)',
        }}
      />

      {/* Unified Scroll-Morphing Spiral Galaxy -> Footer Wordmark Engine */}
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
