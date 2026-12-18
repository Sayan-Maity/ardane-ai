import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { ArdaneLogo } from './ArdaneLogo';

interface SplitAuthModalProps {
  open: boolean;
  onClose: () => void;
}

const STACK_OPTIONS = ['Sentry', 'GitHub PRs', 'TypeScript / Vitest', 'BYOK Gemini'];

const QUOTES = [
  {
    quote:
      'Every production crash gets a failing test first, baseline checksums verified, and a clean PR waiting for review.',
    author: 'Built for engineers tired of 3 AM stack traces',
  },
  {
    quote:
      'Zero-LLM pre-filtering dropped 70% of our browser noise before spending a fraction of a cent on inference.',
    author: 'Deterministic guardrails before autonomous action',
  },
];

interface WaitlistRecord {
  email: string;
  repo: string;
  stack: string[];
  ticket: number;
}

export function SplitAuthModal({ open, onClose }: SplitAuthModalProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [email, setEmail] = useState('');
  const [repo, setRepo] = useState('');
  const [selectedStack, setSelectedStack] = useState<string[]>(['Sentry', 'GitHub PRs']);
  const [record, setRecord] = useState<WaitlistRecord | null>(() => {
    try {
      const saved = localStorage.getItem('ardane_waitlist_entry');
      return saved ? (JSON.parse(saved) as WaitlistRecord) : null;
    } catch {
      return null;
    }
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => {
      setQuoteIdx((q) => (q + 1) % QUOTES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const draw = (t: number) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
        canvas.width = Math.floor(rect.width);
        canvas.height = Math.floor(rect.height);
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let y = 8; y < canvas.height; y += 11) {
        for (let x = 8; x < canvas.width; x += 11) {
          const wave = Math.sin(x * 0.035 + t * 0.0018) * Math.cos(y * 0.035 - t * 0.0012);
          ctx.fillStyle = wave > 0.25 ? '#5eead4' : wave > -0.15 ? '#38bdf8' : '#34d399';
          ctx.globalAlpha = 0.12 + Math.abs(wave) * 0.42;
          ctx.fillRect(x, y, 3, 3);
        }
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [open]);

  const toggleStack = (item: string) => {
    setSelectedStack((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    const next: WaitlistRecord = {
      email: email.trim(),
      repo: repo.trim(),
      stack: selectedStack,
      ticket: 418,
    };
    try {
      localStorage.setItem('ardane_waitlist_entry', JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    setRecord(next);
  };

  const handleReset = () => {
    try {
      localStorage.removeItem('ardane_waitlist_entry');
    } catch {
      // ignore
    }
    setRecord(null);
    setEmail('');
    setRepo('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-3xl border border-white/12 bg-[#0f131d] shadow-2xl md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-20 cursor-pointer rounded-full border border-white/12 bg-black/50 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Waitlist Form / Confirmation */}
            <div className="space-y-4 p-6 sm:p-8 md:col-span-6">
              <div className="flex items-center gap-2">
                <ArdaneLogo size="sm" animate />
                <span className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  Ardane
                </span>
                <span className="rounded-full border border-[#5eead4]/35 bg-[#5eead4]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#5eead4]">
                  EARLY ACCESS
                </span>
              </div>

              {record ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 pt-2"
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#34d399]/35 bg-[#34d399]/10 px-3 py-1 font-mono text-xs font-semibold text-[#34d399]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Queue #{record.ticket} · Confirmed
                  </div>

                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
                      You&apos;re on the Ardane waitlist.
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      We reserved early access for{' '}
                      <span className="font-mono font-semibold text-white">{record.email}</span>.
                      We onboard engineering teams in weekly batches and will send your invite
                      shortly.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#080a0f] p-3.5 font-mono text-[11px] text-zinc-300 space-y-1">
                    <div>
                      <span className="text-zinc-500">stack:</span>{' '}
                      {record.stack.length > 0 ? record.stack.join(' · ') : 'Full platform'}
                    </div>
                    {record.repo && (
                      <div>
                        <span className="text-zinc-500">target:</span> {record.repo}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className="cursor-pointer rounded-xl bg-[#f8fafc] px-4 py-2 text-xs font-bold text-[#080a0f] transition hover:bg-[#5eead4]"
                    >
                      Back to Preview
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="cursor-pointer text-xs text-zinc-400 hover:text-white"
                    >
                      Use another email
                    </button>
                  </div>
                </motion.div>
              ) : (
                <>
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
                      Join the Waitlist
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      Reserve early access for your engineering team. Weekly onboarding batches—no
                      spam, just your invite.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                      <label
                        htmlFor="waitlist-email"
                        className="mb-1 block font-mono text-[11px] text-zinc-400"
                      >
                        WORK EMAIL
                      </label>
                      <input
                        id="waitlist-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-xl border border-white/10 bg-[#080a0f] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#5eead4]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="waitlist-repo"
                        className="mb-1 block font-mono text-[11px] text-zinc-400"
                      >
                        GITHUB ORG OR REPO (OPTIONAL)
                      </label>
                      <input
                        id="waitlist-repo"
                        name="repo"
                        type="text"
                        value={repo}
                        onChange={(e) => setRepo(e.target.value)}
                        placeholder="acme/storefront-api"
                        className="w-full rounded-xl border border-white/10 bg-[#080a0f] px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-[#5eead4]"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 font-mono text-[11px] text-zinc-400">YOUR STACK</div>
                      <div className="flex flex-wrap gap-1.5">
                        {STACK_OPTIONS.map((item) => {
                          const active = selectedStack.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => toggleStack(item)}
                              className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] transition ${
                                active
                                  ? 'border-[#5eead4]/60 bg-[#5eead4]/15 text-[#5eead4]'
                                  : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25'
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#f8fafc] py-2.5 text-xs font-bold text-[#080a0f] transition hover:bg-[#5eead4]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Join Waitlist →
                    </button>
                  </form>
                </>
              )}
            </div>

            {/* Right Animated Dither Shader Field */}
            <div className="relative hidden flex-col justify-between overflow-hidden border-l border-white/10 bg-[#080a0f] p-7 md:col-span-6 md:flex">
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
              />
              <span className="relative z-10 w-fit rounded-full border border-[#5eead4]/35 bg-black/60 px-3 py-1 font-mono text-[11px] font-semibold text-[#5eead4] backdrop-blur">
                WEEKLY BATCHES · ZERO-LLM SHIELD
              </span>

              <AnimatePresence mode="wait">
                <motion.div
                  key={quoteIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="relative z-10 space-y-2 rounded-2xl border border-white/10 bg-black/75 p-4 backdrop-blur-md"
                >
                  <p className="text-sm font-medium leading-relaxed text-zinc-100">
                    “{QUOTES[quoteIdx].quote}”
                  </p>
                  <div className="font-mono text-[11px] text-zinc-400">
                    — {QUOTES[quoteIdx].author}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
