import { useEffect, useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

interface GridPulse {
  horizontal: boolean;
  track: number; // grid row or col index
  pos: number;
  dir: 1 | -1;
  speed: number;
  length: number;
  tone: 'acid' | 'mint' | 'cobalt';
  alpha: number;
}

interface DitherRipple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

const BAYER_4X4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

export function InteractiveBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerX = useMotionValue(-500);
  const pointerY = useMotionValue(-500);
  const auraX = useSpring(pointerX, { stiffness: 150, damping: 24, mass: 0.55 });
  const auraY = useSpring(pointerY, { stiffness: 150, damping: 24, mass: 0.55 });

  const auraBg = useMotionTemplate`
    radial-gradient(560px circle at ${auraX}px ${auraY}px, rgba(43, 99, 255, 0.14), rgba(217, 255, 63, 0.055) 36%, transparent 72%),
    radial-gradient(190px circle at ${auraX}px ${auraY}px, rgba(62, 232, 158, 0.09), transparent 70%)
  `;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let scrollY = window.scrollY;
    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;

    const pointer = { x: -999, y: -999, sx: -999, sy: -999, active: false };
    const ripples: DitherRipple[] = [];
    const pulses: GridPulse[] = [];

    const CELL = 26;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawnPulse = () => {
      const cols = Math.max(4, Math.floor(w / CELL));
      const rows = Math.max(4, Math.floor(h / CELL));
      const horizontal = Math.random() > 0.45;
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      const tones: GridPulse['tone'][] = ['acid', 'mint', 'cobalt'];
      pulses.push({
        horizontal,
        track: horizontal ? Math.floor(Math.random() * rows) : Math.floor(Math.random() * cols),
        pos: dir === 1 ? -120 : (horizontal ? w : h) + 120,
        dir,
        speed: 2.2 + Math.random() * 2.4,
        length: 70 + Math.random() * 90,
        tone: tones[Math.floor(Math.random() * tones.length)],
        alpha: 0.38 + Math.random() * 0.25,
      });
    };

    for (let i = 0; i < 3; i += 1) spawnPulse();

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!pointer.active) {
        pointer.sx = e.clientX;
        pointer.sy = e.clientY;
      }
      pointer.active = true;
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      ripples.push({ x: e.clientX, y: e.clientY, radius: 12, alpha: 0.85 });
    };

    const onScroll = () => {
      scrollY = window.scrollY;
      const delta = scrollY - lastScrollY;
      lastScrollY = scrollY;
      scrollImpulse = Math.min(1, scrollImpulse + Math.min(0.45, Math.abs(delta) * 0.008));
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // Smooth pointer & scroll impulse decay
      if (pointer.active) {
        pointer.sx += (pointer.x - pointer.sx) * 0.18;
        pointer.sy += (pointer.y - pointer.sy) * 0.18;
      }
      scrollImpulse *= 0.93;
      if (scrollImpulse < 0.005) scrollImpulse = 0;

      // Update click dither ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        ripples[i].radius += 6.5;
        ripples[i].alpha *= 0.94;
        if (ripples[i].alpha < 0.03) ripples.splice(i, 1);
      }

      const scrollOffset = (scrollY * 0.28) % CELL;
      const cols = Math.ceil(w / CELL) + 1;
      const rows = Math.ceil(h / CELL) + 2;

      // Modern Ordered-Dither / Halftone Matrix (Caldrane/Remagica aesthetic)
      for (let r = 0; r < rows; r += 1) {
        const y = r * CELL - scrollOffset;
        const bayerRow = BAYER_4X4[r & 3];

        for (let c = 0; c < cols; c += 1) {
          const x = c * CELL;
          const bayerThreshold = bayerRow[c & 3];

          // Subtle ambient shader wave across the matrix
          const ambientWave =
            0.5 + 0.5 * Math.sin(c * 0.24 + t * 0.0008 + Math.cos(r * 0.22 - scrollY * 0.002));
          let energy = ambientWave * 0.12 + scrollImpulse * 0.18 * ambientWave;

          // Cursor optical lens + interference ripple
          let cursorProx = 0;
          let drawX = x;
          let drawY = y;
          if (pointer.active) {
            const dx = x - pointer.sx;
            const dy = y - pointer.sy;
            const dist = Math.hypot(dx, dy);
            const maxR = 230;
            if (dist < maxR) {
              cursorProx = 1 - dist / maxR;
              const ringWave = 0.5 + 0.5 * Math.sin(dist * 0.065 - t * 0.005);
              energy += cursorProx * (0.45 + 0.45 * ringWave);
              // Subtle lens displacement away from cursor core
              if (dist > 1) {
                const push = Math.sin(cursorProx * Math.PI) * 3.8;
                drawX += (dx / dist) * push;
                drawY += (dy / dist) * push;
              }
            }
          }

          // Click dither shockwave
          let rippleEnergy = 0;
          for (const rp of ripples) {
            const dist = Math.hypot(x - rp.x, y - rp.y);
            const band = Math.abs(dist - rp.radius);
            if (band < 48) {
              rippleEnergy = Math.max(rippleEnergy, (1 - band / 48) * rp.alpha);
            }
          }
          energy += rippleEnergy;

          // Bayer dither quantization gate — creates crisp halftone pixel clusters instead of messy lines
          if (energy <= bayerThreshold * 0.32 && cursorProx < 0.05) {
            // Ultra-faint structural dot
            ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
            ctx.fillRect(drawX - 0.5, drawY - 0.5, 1.2, 1.2);
            continue;
          }

          const ditherOn = energy > bayerThreshold * 0.58;
          if (!ditherOn && cursorProx < 0.12) continue;

          if (rippleEnergy > 0.2 || cursorProx > 0.52) {
            // Acid-lime active dither square + hairline crosshair on peak cells
            const a = Math.min(0.85, 0.16 + energy * 0.55);
            ctx.fillStyle = `rgba(217, 255, 63, ${a})`;
            const sz = 2.1 + cursorProx * 1.4;
            ctx.fillRect(drawX - sz / 2, drawY - sz / 2, sz, sz);
          } else if (cursorProx > 0.15) {
            // Mint / cobalt halo dither transition
            const a = Math.min(0.65, 0.12 + cursorProx * 0.48);
            ctx.fillStyle =
              (c + r) % 2 === 0
                ? `rgba(62, 232, 158, ${a})`
                : `rgba(43, 99, 255, ${a + 0.08})`;
            ctx.fillRect(drawX - 1.1, drawY - 1.1, 2.2, 2.2);
          } else {
            // Quiet scroll/ambient dither shimmer
            const a = Math.min(0.24, energy * 0.45);
            ctx.fillStyle = `rgba(148, 163, 184, ${a})`;
            ctx.fillRect(drawX - 0.8, drawY - 0.8, 1.6, 1.6);
          }
        }
      }

      // Orthogonal PCB/Circuit Light Pulses strictly along grid axes (no diagonal webs)
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.pos += p.speed * p.dir;

        const limit = p.horizontal ? w + p.length + 40 : h + p.length + 40;
        if ((p.dir === 1 && p.pos > limit) || (p.dir === -1 && p.pos < -p.length - 40)) {
          pulses.splice(i, 1);
          spawnPulse();
          continue;
        }

        const coord = p.track * CELL - (p.horizontal ? scrollOffset : 0);
        const rgb =
          p.tone === 'acid'
            ? '217, 255, 63'
            : p.tone === 'mint'
              ? '62, 232, 158'
              : '43, 99, 255';

        const grad = p.horizontal
          ? ctx.createLinearGradient(p.pos - p.dir * p.length, coord, p.pos, coord)
          : ctx.createLinearGradient(coord, p.pos - p.dir * p.length, coord, p.pos);

        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.75, `rgba(${rgb}, ${p.alpha * 0.45})`);
        grad.addColorStop(1, `rgba(${rgb}, ${p.alpha})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        if (p.horizontal) {
          ctx.moveTo(p.pos - p.dir * p.length, coord);
          ctx.lineTo(p.pos, coord);
        } else {
          ctx.moveTo(coord, p.pos - p.dir * p.length);
          ctx.lineTo(coord, p.pos);
        }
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
      <motion.div
        aria-hidden="true"
        style={{ background: auraBg }}
        className="pointer-events-none fixed inset-0 z-0"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
    </>
  );
}
