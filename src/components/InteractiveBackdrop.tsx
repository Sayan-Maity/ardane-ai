import { useEffect, useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  size: number;
  phase: number;
  tone: 'acid' | 'mint' | 'cobalt' | 'white';
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export function InteractiveBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerX = useMotionValue(-400);
  const pointerY = useMotionValue(-400);
  const auraX = useSpring(pointerX, { stiffness: 140, damping: 24, mass: 0.6 });
  const auraY = useSpring(pointerY, { stiffness: 140, damping: 24, mass: 0.6 });

  const auraBg = useMotionTemplate`radial-gradient(540px circle at ${auraX}px ${auraY}px, rgba(43, 99, 255, 0.14), rgba(217, 255, 63, 0.06) 38%, transparent 72%)`;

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

    const pointer = { x: -999, y: -999, active: false };
    const ripples: Ripple[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const tones: NodeParticle['tone'][] = ['white', 'white', 'cobalt', 'mint', 'acid'];
    const nodes: NodeParticle[] = Array.from({ length: 105 }, () => {
      const depth = 0.25 + Math.random() * 0.75;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.24 * depth,
        vy: (Math.random() - 0.5) * 0.24 * depth,
        depth,
        size: 0.8 + depth * 1.35,
        phase: Math.random() * Math.PI * 2,
        tone: tones[Math.floor(Math.random() * tones.length)],
      };
    });

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.55 });
    };

    const onScroll = () => {
      const current = window.scrollY;
      const delta = current - lastScrollY;
      lastScrollY = current;
      scrollVelocity = Math.max(-42, Math.min(42, scrollVelocity + delta * 0.28));
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // Decay scroll velocity smoothly
      scrollVelocity *= 0.88;
      if (Math.abs(scrollVelocity) < 0.02) scrollVelocity = 0;

      const activeNodes: NodeParticle[] = [];

      for (const n of nodes) {
        // Drift + scroll parallax shift
        n.x += n.vx;
        n.y += n.vy - scrollVelocity * n.depth * 0.38;

        // Cursor magnetic repulsion + subtle swirl
        let nearCursor = false;
        let cursorDist = 999;
        if (pointer.active) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          cursorDist = Math.hypot(dx, dy);
          if (cursorDist < 175 && cursorDist > 0.1) {
            nearCursor = true;
            activeNodes.push(n);
            const force = ((175 - cursorDist) / 175) * 0.32 * n.depth;
            n.vx += (dx / cursorDist) * force;
            n.vy += (dy / cursorDist) * force;
          }
        }

        // Dampen velocity back to ambient drift
        n.vx *= 0.965;
        n.vy *= 0.965;
        if (Math.abs(n.vx) < 0.05) n.vx += (Math.random() - 0.5) * 0.02;
        if (Math.abs(n.vy) < 0.05) n.vy += (Math.random() - 0.5) * 0.02;

        // Wrap around viewport seamlessly
        if (n.x < -10) n.x = w + 10;
        if (n.x > w + 10) n.x = -10;
        if (n.y < -10) n.y = h + 10;
        if (n.y > h + 10) n.y = -10;

        const pulse = 0.45 + 0.55 * Math.sin(t * 0.0016 + n.phase);
        const baseAlpha = nearCursor
          ? Math.min(0.95, 0.35 + (1 - cursorDist / 175) * 0.65)
          : 0.12 + n.depth * 0.25 * pulse;

        const color =
          n.tone === 'acid'
            ? `rgba(217, 255, 63, ${baseAlpha})`
            : n.tone === 'mint'
              ? `rgba(62, 232, 158, ${baseAlpha})`
              : n.tone === 'cobalt'
                ? `rgba(96, 145, 255, ${baseAlpha})`
                : `rgba(244, 245, 247, ${baseAlpha * 0.85})`;

        // Scroll streak or crisp dot
        if (Math.abs(scrollVelocity) > 1.8) {
          const streak = Math.min(22, Math.abs(scrollVelocity) * n.depth * 0.7);
          ctx.strokeStyle = color;
          ctx.lineWidth = n.size * 0.85;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(n.x, n.y + (scrollVelocity > 0 ? streak : -streak));
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(n.x, n.y, nearCursor ? n.size * 1.45 : n.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw neural telemetry links between cursor & nearby nodes
      if (pointer.active && activeNodes.length > 0) {
        for (let i = 0; i < activeNodes.length; i += 1) {
          const a = activeNodes[i];
          const distToCursor = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          const cursorAlpha = (1 - distToCursor / 175) * 0.24;

          ctx.strokeStyle = `rgba(217, 255, 63, ${cursorAlpha})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(a.x, a.y);
          ctx.stroke();

          for (let j = i + 1; j < activeNodes.length; j += 1) {
            const b = activeNodes[j];
            const pairDist = Math.hypot(a.x - b.x, a.y - b.y);
            if (pairDist < 120) {
              ctx.strokeStyle = `rgba(62, 232, 158, ${(1 - pairDist / 120) * 0.22})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Click sonar ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.r += 4.2;
        rp.alpha *= 0.94;
        if (rp.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(217, 255, 63, ${rp.alpha})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pointerX, pointerY]);

  return (
    <>
      {/* Cursor Ambient Atmospheric Glow */}
      <motion.div
        aria-hidden="true"
        style={{ background: auraBg }}
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300"
      />
      {/* Interactive Neural Constellation + Scroll Warp Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
    </>
  );
}
