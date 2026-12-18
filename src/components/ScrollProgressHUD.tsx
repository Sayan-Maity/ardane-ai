import { useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';

const WAYPOINTS = [
  { id: 'top', label: '01 HERO' },
  { id: 'canvas', label: '02 CANVAS' },
  { id: 'guardrails', label: '03 SHIELD' },
  { id: 'sandbox', label: '04 SANDBOX' },
  { id: 'hitl', label: '05 HITL' },
  { id: 'numbers', label: '06 EVALS' },
];

export function ScrollProgressHUD() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const [percent, setPercent] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setPercent(Math.round(v * 100));
    const midY = window.innerHeight * 0.42;
    let current = 0;
    WAYPOINTS.forEach((wp, idx) => {
      const el = document.getElementById(wp.id);
      if (el && el.getBoundingClientRect().top <= midY) {
        current = idx;
      }
    });
    setActiveIdx(current);
  });

  return (
    <>
      {/* Top Scroll Laser Bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#38bdf8] via-[#5eead4] to-[#34d399]"
      />

      {/* Right-Edge Telemetry Waypoint Rail */}
      <aside
        aria-label="Scroll section telemetry"
        className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2 xl:flex"
      >
        <div className="mb-1 rounded-full border border-[#232d42] bg-[#111622]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#5eead4] backdrop-blur">
          {String(percent).padStart(2, '0')}%
        </div>

        <div className="flex flex-col items-end gap-1.5 rounded-2xl border border-[#232d42] bg-[#111622]/80 p-2 backdrop-blur-md">
          {WAYPOINTS.map((wp, idx) => {
            const active = idx === activeIdx;
            return (
              <a
                key={wp.id}
                href={`#${wp.id}`}
                className={`group flex items-center gap-2 rounded-lg px-2 py-1 font-mono text-[10px] transition no-underline ${
                  active
                    ? 'bg-white/10 font-bold text-[#5eead4]'
                    : 'text-[#8ea0b8] hover:text-[#f3f6fb]'
                }`}
              >
                <span>{wp.label}</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full transition ${
                    active ? 'bg-[#5eead4] shadow-[0_0_8px_#5eead4]' : 'bg-[#2a3650] group-hover:bg-[#8ea0b8]'
                  }`}
                />
              </a>
            );
          })}
        </div>
      </aside>
    </>
  );
}
