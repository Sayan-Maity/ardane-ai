import { useEffect, useRef } from 'react';

interface HeroPerspectiveTunnelProps {
  dimCenter?: boolean;
}

/**
 * Caldrane-inspired 3D perspective wireframe corridor:
 * - Renders low-contrast 3D floor + side-wall perspective lines & vertices at rest.
 * - Moving the pointer casts an electric cobalt/acid-lime spotlight across the 3D lines
 *   and illuminates grid vertex intersections strictly under the beam.
 * - Scrolling advances the depth rungs smoothly forward through the tunnel.
 */
export function HeroPerspectiveTunnel({ dimCenter = false }: HeroPerspectiveTunnelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dimRef = useRef(dimCenter);
  dimRef.current = dimCenter;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let w = canvas.clientWidth || window.innerWidth;
    let h = canvas.clientHeight || 520;
    const pointer = { x: w * 0.5, y: h * 0.65, sx: w * 0.5, sy: h * 0.65, active: false };
    let scrollPhase = window.scrollY * 0.0028;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(320, rect.width);
      h = Math.max(320, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= -80 && pointer.x <= w + 80 && pointer.y >= -80 && pointer.y <= h + 80;
    };

    const onScroll = () => {
      scrollPhase = window.scrollY * 0.0028;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    // Helper to project normalized 3D corridor point (u in [-1.5..1.5], v in [floor/wall], z in [0.06..1])
    const project = (nx: number, ny: number, z: number, vx: number, vy: number) => {
      const scale = 1 / Math.max(0.08, z);
      return {
        x: vx + nx * w * 0.42 * scale,
        y: vy + ny * h * 0.36 * scale,
      };
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      pointer.sx += (pointer.x - pointer.sx) * 0.14;
      pointer.sy += (pointer.y - pointer.sy) * 0.14;

      // Subtle horizon shift with pointer
      const vx = w * 0.5 + (pointer.active ? (pointer.sx - w * 0.5) * 0.04 : 0);
      const vy = h * 0.38;

      const beamDim = dimRef.current ? 0.32 : 1;
      const beamRadius = Math.min(w * 0.34, 340);

      // Compute radial highlight intensity at a 2D point
      const spotAt = (px: number, py: number) => {
        if (!pointer.active) return 0;
        const d = Math.hypot(px - pointer.sx, py - pointer.sy);
        if (d > beamRadius) return 0;
        return Math.pow(1 - d / beamRadius, 1.65) * beamDim;
      };

      const floorY = 0.42;
      const wallCols = [-1.45, -1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05, 1.45];
      const wallRows = [-0.65, -0.25, 0.1, floorY];

      // Depth rings advance continuously + with scroll
      const numRings = 11;
      const phase = (t * 0.00018 + scrollPhase) % 1;
      const zValues: number[] = [];
      for (let i = 0; i < numRings; i += 1) {
        const raw = ((i + (1 - phase)) % numRings) / numRings;
        const z = 0.11 + Math.pow(raw, 1.45) * 0.89;
        zValues.push(z);
      }
      zValues.sort((a, b) => b - a);

      // 1. Longitudinal vanishing rails (floor + left/right walls)
      const drawRay = (nx: number, ny: number) => {
        const farPt = project(nx, ny, 0.98, vx, vy);
        const nearPt = project(nx, ny, 0.12, vx, vy);
        const midX = (farPt.x + nearPt.x) * 0.5;
        const midY = (farPt.y + nearPt.y) * 0.5;
        const glow = Math.max(spotAt(nearPt.x, nearPt.y), spotAt(midX, midY), spotAt(farPt.x, farPt.y));

        const grad = ctx.createLinearGradient(farPt.x, farPt.y, nearPt.x, nearPt.y);
        grad.addColorStop(0, `rgba(255, 255, 255, 0.015)`);
        grad.addColorStop(
          0.55,
          glow > 0.06
            ? `rgba(43, 99, 255, ${0.08 + glow * 0.58})`
            : `rgba(255, 255, 255, 0.055)`
        );
        grad.addColorStop(
          1,
          glow > 0.18
            ? `rgba(217, 255, 63, ${0.12 + glow * 0.65})`
            : `rgba(255, 255, 255, 0.075)`
        );

        ctx.strokeStyle = grad;
        ctx.lineWidth = glow > 0.12 ? 1.35 : 0.9;
        ctx.beginPath();
        ctx.moveTo(farPt.x, farPt.y);
        ctx.lineTo(nearPt.x, nearPt.y);
        ctx.stroke();
      };

      wallCols.forEach((cx) => drawRay(cx, floorY));
      wallRows.slice(0, -1).forEach((ry) => {
        drawRay(-1.45, ry);
        drawRay(1.45, ry);
      });

      // 2. Transverse depth rungs + pointer-lit intersection vertices
      for (const z of zValues) {
        const depthFade = Math.min(1, (1 - z) * 1.45 + 0.18);

        // Floor cross rung + left/right vertical wall ribs
        const leftTop = project(-1.45, -0.65, z, vx, vy);
        const leftBot = project(-1.45, floorY, z, vx, vy);
        const rightBot = project(1.45, floorY, z, vx, vy);
        const rightTop = project(1.45, -0.65, z, vx, vy);

        const segs = [
          [leftTop, leftBot],
          [leftBot, rightBot],
          [rightBot, rightTop],
        ];

        for (const [p1, p2] of segs) {
          const midGlow = Math.max(spotAt(p1.x, p1.y), spotAt((p1.x + p2.x) / 2, (p1.y + p2.y) / 2), spotAt(p2.x, p2.y));
          ctx.strokeStyle =
            midGlow > 0.08
              ? `rgba(62, 130, 255, ${(0.08 + midGlow * 0.62) * depthFade})`
              : `rgba(255, 255, 255, ${0.055 * depthFade})`;
          ctx.lineWidth = midGlow > 0.14 ? 1.3 : 0.85;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }

        // Light up glowing vertex intersections along floor & walls when spotlight sweeps over them
        if (pointer.active) {
          for (const cx of wallCols) {
            const pt = project(cx, floorY, z, vx, vy);
            const g = spotAt(pt.x, pt.y);
            if (g > 0.12) {
              ctx.fillStyle =
                g > 0.45
                  ? `rgba(217, 255, 63, ${g * depthFade})`
                  : `rgba(74, 144, 255, ${g * depthFade * 1.15})`;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, 1.4 + g * 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          for (const ry of wallRows) {
            for (const side of [-1.45, 1.45]) {
              const pt = project(side, ry, z, vx, vy);
              const g = spotAt(pt.x, pt.y);
              if (g > 0.12) {
                ctx.fillStyle = `rgba(74, 144, 255, ${g * depthFade})`;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 1.4 + g * 2, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }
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
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
