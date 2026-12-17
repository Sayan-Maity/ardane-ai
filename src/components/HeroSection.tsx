import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Lock, Play, Sparkles, Terminal } from 'lucide-react';
import { HERO_SCENARIOS, type HeroScenario } from '../data/mockScenarios';

interface HeroSectionProps {
  onOpenAuth: (mode: 'signin' | 'signup', intent?: 'sample' | 'repo') => void;
}

const MORPH_WORDS = ['reload.', 'Twitter.', 'churn.'];

export function HeroSection({ onOpenAuth }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [wordIndex, setWordIndex] = useState(0);
  const [activeId, setActiveId] = useState<HeroScenario['id']>('checkout');
  const [customRepo, setCustomRepo] = useState('');
  const [visibleLines, setVisibleLines] = useState<number>(6);
  const [runNonce, setRunNonce] = useState(0);

  const parallaxX = useMotionValue(0);
  const parallaxY = useMotionValue(0);
  const smoothX = useSpring(parallaxX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(parallaxY, { stiffness: 120, damping: 24 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const gridOpacity = useTransform(scrollYProgress, [0, 0.85], [0.82, 0.12]);
  const gridScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const terminalY = useTransform(scrollYProgress, [0, 1], [0, -34]);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % MORPH_WORDS.length);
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

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    parallaxX.set(nx * -18);
    parallaxY.set(ny * -10);
  };

  const handleProbeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRunNonce((n) => n + 1);
  };

  const displayRepo = customRepo.trim() || scenario.repo;

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24"
    >
      {/* Ambient Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-16 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[#2b63ff]/16 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] top-32 h-[260px] w-[360px] rounded-full bg-[#d9ff3f]/10 blur-[120px]"
      />

      {/* Caldrane-Inspired Perspective Grid Floor (Cursor + Scroll Parallax) */}
      <motion.div
        style={{ x: smoothX, y: smoothY, opacity: gridOpacity, scale: gridScale }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-10%] bottom-0 h-80 perspective-grid"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="space-y-6 lg:col-span-6">
            <motion.a
              href="#sandbox"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200 transition hover:border-[#d9ff3f]/50 no-underline"
            >
              <span className="rounded-full bg-[#d9ff3f] px-2 py-0.5 font-mono text-[10px] font-bold text-[#06070a]">
                NEW
              </span>
              <span>Reproduce-First Autonomous PR Agent</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#d9ff3f]" />
            </motion.a>

            <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-[-0.04em] text-white sm:text-6xl leading-[1.03]">
              Ship the fix{' '}
              <span className="text-zinc-500">before users hit</span>{' '}
              <span className="inline-block min-w-[190px] text-[#d9ff3f]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={MORPH_WORDS[wordIndex]}
                    initial={{ opacity: 0, filter: 'blur(10px)', y: 8 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                    exit={{ opacity: 0, filter: 'blur(10px)', y: -8 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                  >
                    {MORPH_WORDS[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Sentry alerts stream in. SentinelPR scrubs PII and drops browser noise at{' '}
              <span className="font-mono font-semibold text-[#3ee89e]">$0.00</span>, writes a
              failing Vitest reproduction first, verifies baseline test checksums, and pauses for
              your sign-off before opening a GitHub PR.
            </p>

            {/* Caldrane-style Inline Probe Bar */}
            <form
              onSubmit={handleProbeSubmit}
              className="flex flex-col gap-2 rounded-2xl border border-white/12 bg-[#0c0e13]/95 p-2 shadow-2xl sm:flex-row sm:items-center"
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
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#2b63ff] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3d72ff] active:scale-[0.98]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Simulate Triage
              </button>
            </form>

            {/* Primary & Secondary Conversion CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenAuth('signup', 'sample')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#d9ff3f] px-5 py-3 text-xs font-bold text-[#06070a] shadow-[0_0_32px_rgba(217,255,63,0.22)] transition hover:bg-[#e5ff70] active:scale-[0.98] sm:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                Explore Sample Space (0 Tokens)
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup', 'repo')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-5 py-3 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.08] sm:text-sm"
              >
                Connect GitHub + Sentry
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 font-mono text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#3ee89e]" />
                AES-256-GCM vault
              </span>
              <span className="text-[#3ee89e]">{'{PII:SCRUBBED}'}</span>
              <span className="text-[#d9ff3f]">{'{VITEST:FAIL→PASS}'}</span>
              <span className="text-zinc-300">{'{CHECKSUM:LOCKED}'}</span>
            </div>
          </div>

          {/* Right Overlapping Live Agent Terminal Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ y: terminalY }}
            transition={{ duration: 0.55, delay: 0.1 }}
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
                          ? 'border-[#d9ff3f]/60 bg-[#d9ff3f]/12 text-[#d9ff3f]'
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
            <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#0b0d12]/95 shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl">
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
                      ? 'bg-[#3ee89e]/15 text-[#3ee89e]'
                      : scenario.badgeTone === 'amber'
                        ? 'bg-[#ffb020]/15 text-[#ffb020]'
                        : 'bg-[#d9ff3f]/15 text-[#d9ff3f]'
                  }`}
                >
                  {scenario.badge}
                </span>
              </div>

              <div className="min-h-[268px] space-y-2.5 p-5 font-mono text-xs leading-relaxed">
                {scenario.lines.slice(0, visibleLines).map((line, i) => {
                  const text =
                    i === 0 ? line.text.replace(scenario.repo, displayRepo) : line.text;
                  const toneColor =
                    line.tone === 'mint'
                      ? 'text-[#3ee89e]'
                      : line.tone === 'acid'
                        ? 'text-[#d9ff3f]'
                        : line.tone === 'amber'
                          ? 'text-[#ffb020]'
                          : line.tone === 'white'
                            ? 'text-white font-semibold'
                            : 'text-zinc-400';

                  return (
                    <motion.div
                      key={`${activeId}-${runNonce}-${i}`}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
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
                <span className="font-semibold text-[#3ee89e]">{scenario.costText}</span>
                <span className="text-zinc-400">{scenario.gateText}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
