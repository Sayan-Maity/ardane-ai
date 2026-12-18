import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Lock, Play, Sparkles, Terminal } from 'lucide-react';
import { HERO_MORPH_WORDS, HERO_SCENARIOS } from '../constants';
import type { HeroScenario, HeroSectionProps } from '../types';

export function HeroSection({ onJoinWaitlist }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [wordIndex, setWordIndex] = useState(0);
  const [activeId, setActiveId] = useState<HeroScenario['id']>('checkout');
  const [customRepo, setCustomRepo] = useState('');
  const [visibleLines, setVisibleLines] = useState<number>(6);
  const [runNonce, setRunNonce] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const terminalY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const terminalScale = useTransform(scrollYProgress, [0, 0.85], [1, 0.94]);
  const heroCopyY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO_MORPH_WORDS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const scenario = HERO_SCENARIOS[activeId];

  useEffect(() => {
    setVisibleLines(1);
    const timers: number[] = [];
    for (let i = 2; i <= scenario.lines.length; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setVisibleLines(i);
        }, (i - 1) * 140)
      );
    }
    return () => timers.forEach((id) => clearTimeout(id));
  }, [activeId, runNonce, scenario.lines.length]);

  const handleProbeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRunNonce((n) => n + 1);
  };

  const displayRepo = customRepo.trim() || scenario.repo;

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-x-clip pt-28 pb-20 sm:pt-36 sm:pb-28"
    >
      {/* Ambient Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-16 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[#38bdf8]/12 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] top-32 h-[260px] w-[360px] rounded-full bg-[#5eead4]/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Copy (Remagica blur-develop entrance + scroll parallax) */}
          <motion.div
            style={{ y: heroCopyY }}
            initial={{ opacity: 0, filter: 'blur(12px)', y: 20 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-6"
          >
            <motion.a
              href="#sandbox"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-white/12 bg-[#0f131d]/80 px-3.5 py-1.5 text-xs backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:border-[#5eead4]/45 no-underline"
            >
              {/* Subtle periodic light sheen */}
              <motion.span
                aria-hidden="true"
                initial={{ x: '-30%' }}
                animate={{ x: '115%' }}
                transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 4.2, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-0"
              >
                <span className="block h-full w-16 -skew-x-12 bg-gradient-to-r from-transparent via-white/12 to-transparent" />
              </motion.span>
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5eead4] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#5eead4]" />
              </span>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#5eead4]">
                EARLY ACCESS
              </span>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <span className="font-medium text-zinc-200">Reproduce-First PR Agent</span>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#5eead4]" />
            </motion.a>

            <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-[-0.04em] text-white sm:text-6xl leading-[1.03]">
              Ship the fix{' '}
              <span className="text-zinc-500">before users hit</span>{' '}
              <span className="inline-block min-w-[200px] font-mono font-bold tracking-[-0.03em] text-[#5eead4]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={HERO_MORPH_WORDS[wordIndex]}
                    initial={{ opacity: 0, filter: 'blur(10px)', y: 8 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                    exit={{ opacity: 0, filter: 'blur(10px)', y: -8 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                  >
                    {HERO_MORPH_WORDS[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Sentry alerts stream in. Ardane scrubs PII and drops browser noise at{' '}
              <span className="font-mono font-semibold text-[#34d399]">$0.00</span>, writes a
              failing Vitest reproduction first, verifies baseline test checksums, and pauses for
              your sign-off before opening a GitHub PR.
            </p>

            {/* Inline Probe Bar */}
            <form
              onSubmit={handleProbeSubmit}
              className="flex flex-col gap-2 rounded-2xl border border-white/12 bg-[#0f131d]/95 p-2 shadow-2xl sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5">
                <Terminal className="h-4 w-4 shrink-0 text-zinc-500" />
                <input
                  id="hero-repo-input"
                  name="repo"
                  type="text"
                  value={customRepo}
                  onChange={(e) => setCustomRepo(e.target.value)}
                  placeholder="owner/repo (or pick a live crash →)"
                  aria-label="Repository slug to simulate"
                  className="w-full bg-transparent font-mono text-xs text-white placeholder:text-zinc-500 outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/18 active:scale-[0.98]"
              >
                <Play className="h-3.5 w-3.5 fill-current text-[#5eead4]" />
                Simulate Triage
              </button>
            </form>

            {/* Primary & Secondary Conversion CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onJoinWaitlist}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#f8fafc] px-5 py-3 text-xs font-bold text-[#080a0f] shadow-[0_0_28px_rgba(94,234,212,0.18)] transition hover:bg-[#5eead4] active:scale-[0.98] sm:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                Join Waitlist
              </button>
              <a
                href="#sandbox"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-[#0f131d] px-5 py-3 text-xs font-semibold text-white transition hover:border-[#5eead4]/45 hover:bg-[#161c2b] sm:text-sm no-underline"
              >
                Explore Live Sandbox
              </a>
            </div>
          </motion.div>

          {/* Right Overlapping Live Agent Terminal Card (scroll-scrubbed flight) */}
          <motion.div
            initial={{ opacity: 0, filter: 'blur(10px)', y: 20 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            style={{ y: terminalY, scale: terminalScale }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="space-y-3 lg:col-span-6"
          >
            {/* Scenario Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Live Run Replay
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(HERO_SCENARIOS) as HeroScenario['id'][]).map((key) => {
                  const item = HERO_SCENARIOS[key];
                  const active = key === activeId;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setActiveId(key);
                        setRunNonce((n) => n + 1);
                      }}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                        active
                          ? 'border-[#5eead4]/60 bg-[#5eead4]/12 text-[#5eead4]'
                          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* macOS Terminal Card */}
            <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#0b0e16]/95 shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2.5 font-mono text-xs text-zinc-400">
                    {displayRepo} · {scenario.duration}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                    scenario.badgeTone === 'mint'
                      ? 'bg-[#34d399]/15 text-[#34d399]'
                      : scenario.badgeTone === 'amber'
                        ? 'bg-[#fbbf24]/15 text-[#fbbf24]'
                        : 'bg-[#5eead4]/15 text-[#5eead4]'
                  }`}
                >
                  {scenario.badge}
                </span>
              </div>

              <div className="h-[288px] overflow-y-auto space-y-2.5 p-5 font-mono text-xs leading-relaxed">
                {scenario.lines.map((line, i) => {
                  const isVisible = i < visibleLines;
                  const text =
                    i === 0 ? line.text.replace(scenario.repo, displayRepo) : line.text;
                  const toneColor =
                    line.tone === 'mint'
                      ? 'text-[#34d399]'
                      : line.tone === 'acid'
                        ? 'text-[#5eead4]'
                        : line.tone === 'amber'
                          ? 'text-[#fbbf24]'
                          : line.tone === 'white'
                            ? 'text-white font-semibold'
                            : 'text-zinc-400';

                  return (
                    <motion.div
                      key={`${activeId}-${runNonce}-${i}`}
                      initial={false}
                      animate={{
                        opacity: isVisible ? 1 : 0,
                        x: isVisible ? 0 : -6,
                      }}
                      transition={{ duration: 0.22 }}
                      className="flex items-start gap-2.5"
                    >
                      <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
                        {line.tag}
                      </span>
                      <span className={toneColor}>{text}</span>
                    </motion.div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-white/[0.02] px-5 py-3 font-mono text-xs">
                <span className="font-semibold text-[#34d399]">{scenario.costText}</span>
                <span className="text-zinc-400">{scenario.gateText}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
