import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';

interface SplitAuthModalProps {
  open: boolean;
  mode: 'signin' | 'signup';
  intent: 'sample' | 'repo';
  onClose: () => void;
}

const QUOTES = [
  {
    quote: 'Every production crash gets a failing test first, baseline checksums verified, and a clean PR waiting for review.',
    author: 'Built for engineers tired of 3 AM stack traces',
  },
  {
    quote: 'Zero-LLM pre-filtering dropped 70% of our browser noise before spending a fraction of a cent on inference.',
    author: 'Deterministic guardrails before autonomous action',
  },
];

export function SplitAuthModal({ open, mode, intent, onClose }: SplitAuthModalProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) {
      setSubmitted(false);
      return;
    }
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
          ctx.fillStyle = wave > 0.25 ? '#d9ff3f' : wave > -0.15 ? '#2b63ff' : '#3ee89e';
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
            className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-3xl border border-white/12 bg-[#0c0e13] shadow-2xl md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-20 cursor-pointer rounded-full border border-white/12 bg-black/50 p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Form */}
            <div className="space-y-4 p-6 sm:p-8 md:col-span-6">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d9ff3f]/40 bg-[#d9ff3f]/10 text-[#d9ff3f]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  SentinelPR
                </span>
              </div>

              <div>
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
                  {mode === 'signin' ? 'Welcome back' : 'Create your Space'}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">
                  {intent === 'repo'
                    ? 'Plug in GitHub + Sentry tokens with AES-256-GCM encryption.'
                    : 'Explore the pre-seeded Sample Repository in 1 click—zero tokens required.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="w-full cursor-pointer rounded-xl border border-white/12 bg-white/[0.04] py-2.5 text-xs font-semibold text-white transition hover:border-white/25"
              >
                Continue with Google
              </button>

              <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                <div className="h-px flex-1 bg-white/10" />
                <span>or email</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="space-y-2.5"
              >
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-white/10 bg-[#07090d] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#d9ff3f]"
                />
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  required
                  placeholder="Password (min 8 chars)"
                  className="w-full rounded-xl border border-white/10 bg-[#07090d] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#d9ff3f]"
                />
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-[#d9ff3f] py-2.5 text-xs font-bold text-[#06070a] transition hover:bg-[#e5ff70]"
                >
                  {mode === 'signin'
                    ? 'Sign In →'
                    : intent === 'repo'
                      ? 'Sign Up & Connect Repo →'
                      : 'Sign Up & Launch Sample Space →'}
                </button>
              </form>

              {submitted && (
                <div className="rounded-xl border border-[#3ee89e]/40 bg-[#3ee89e]/10 p-3 text-xs text-[#3ee89e]">
                  Ready to connect! Point this CTA to your live SentinelPR console URL (e.g.{' '}
                  <code className="font-mono">http://localhost:5173</code>).
                </div>
              )}
            </div>

            {/* Right Animated Dither Shader Field */}
            <div className="relative hidden flex-col justify-between overflow-hidden border-l border-white/10 bg-[#07090d] p-7 md:col-span-6 md:flex">
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
              />
              <span className="relative z-10 w-fit rounded-full border border-[#d9ff3f]/35 bg-black/60 px-3 py-1 font-mono text-[11px] font-semibold text-[#d9ff3f] backdrop-blur">
                ZERO-LLM SHIELD · VITEST VERIFIED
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
