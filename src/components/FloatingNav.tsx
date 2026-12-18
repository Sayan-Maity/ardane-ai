import { useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ArdaneLogo } from './ArdaneLogo';

interface FloatingNavProps {
  onJoinWaitlist: () => void;
}

const NAV_LINKS = [
  { href: '#canvas', label: 'Agent Canvas' },
  { href: '#guardrails', label: 'Guardrails' },
  { href: '#sandbox', label: 'Sandbox' },
  { href: '#hitl', label: 'HITL Gate' },
  { href: '#numbers', label: 'Evals' },
];

export function FloatingNav({ onJoinWaitlist }: FloatingNavProps) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 48);
  });

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6">
      <motion.div
        layout
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto flex items-center justify-between gap-3 transition-all duration-300 ${
          scrolled
            ? 'max-w-[820px] rounded-full border border-white/12 bg-[#0f131d]/85 px-3.5 py-2 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_14px_45px_rgba(0,0,0,0.55)]'
            : 'max-w-6xl rounded-full border border-transparent bg-transparent px-1 py-1.5'
        }`}
      >
        {/* Brand */}
        <a href="#top" className="group flex items-center gap-2 pl-1 no-underline">
          <ArdaneLogo size="sm" animate />
          <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight text-white">
            Ardane
          </span>
        </a>

        {/* Center Nav Pill */}
        <nav
          onMouseLeave={() => setHoveredHref(null)}
          className={`hidden items-center gap-0.5 rounded-full p-1 transition-all duration-300 md:flex ${
            scrolled
              ? 'border border-transparent bg-transparent'
              : 'border border-white/10 bg-[#0f131d]/80 backdrop-blur-xl'
          }`}
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onMouseEnter={() => setHoveredHref(item.href)}
              className="relative rounded-full px-3 py-1 text-xs font-medium text-zinc-300 transition-colors hover:text-white no-underline"
            >
              {hoveredHref === item.href && (
                <motion.span
                  layoutId="nav-hover-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white/10"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </a>
          ))}
        </nav>

        {/* Actions (Crisp monochrome white pill so Ardane Wisp teal stays clean) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onJoinWaitlist}
            className="group inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f8fafc] px-4 py-1.5 text-xs font-bold text-[#080a0f] shadow-[0_0_20px_rgba(94,234,212,0.16)] transition hover:bg-[#5eead4] active:scale-[0.965]"
          >
            <span>Join Waitlist</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
          </button>
        </div>
      </motion.div>
    </header>
  );
}
