import { useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';

interface FloatingNavProps {
  onOpenAuth: (mode: 'signin' | 'signup', intent?: 'sample' | 'repo') => void;
}

const NAV_LINKS = [
  { href: '#canvas', label: 'Agent Canvas' },
  { href: '#guardrails', label: 'Guardrails' },
  { href: '#sandbox', label: 'Sandbox' },
  { href: '#hitl', label: 'HITL Gate' },
  { href: '#numbers', label: 'Evals' },
];

export function FloatingNav({ onOpenAuth }: FloatingNavProps) {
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
            ? 'max-w-[880px] rounded-full border border-white/12 bg-[#111216]/85 px-3.5 py-2 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_14px_45px_rgba(0,0,0,0.55)]'
            : 'max-w-6xl rounded-full border border-transparent bg-transparent px-1 py-1.5'
        }`}
      >
        {/* Brand */}
        <a href="#top" className="group flex items-center gap-2.5 pl-1 no-underline">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d9ff3f]/40 bg-[#d9ff3f]/10 text-[#d9ff3f] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:rotate-180">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight text-white">
            SentinelPR
          </span>
          {!scrolled && (
            <span className="hidden items-center gap-1.5 rounded-full border border-[#3ee89e]/30 bg-[#3ee89e]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#3ee89e] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3ee89e] animate-pulse" />
              Live
            </span>
          )}
        </a>

        {/* Center Nav Pill (Standalone glass pill at top, seamlessly merges on scroll) */}
        <nav
          onMouseLeave={() => setHoveredHref(null)}
          className={`hidden items-center gap-0.5 rounded-full p-1 transition-all duration-300 md:flex ${
            scrolled
              ? 'border border-transparent bg-transparent'
              : 'border border-white/10 bg-[#111216]/75 backdrop-blur-xl'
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

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="hidden cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:text-white sm:inline-flex"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup', 'sample')}
            className="group inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#d9ff3f] px-3.5 py-1.5 text-xs font-bold text-[#06070a] transition hover:bg-[#e5ff70] active:scale-[0.965]"
          >
            <span>Try Sample Repo</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
          </button>
        </div>
      </motion.div>
    </header>
  );
}
