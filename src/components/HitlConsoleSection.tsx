import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, RotateCcw, ThumbsDown } from 'lucide-react';

interface HitlConsoleSectionProps {
  onJoinWaitlist: () => void;
}

const GUIDANCE_CHIPS = [
  'Use optional chaining, keep return type',
  'Return null instead of throwing 401',
  'Add edge-case test for empty header',
];

export function HitlConsoleSection({ onJoinWaitlist }: HitlConsoleSectionProps) {
  const [activeTab, setActiveTab] = useState<'diff' | 'rca' | 'spans'>('diff');
  const [decision, setDecision] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [attempt, setAttempt] = useState(1);
  const [showGuidance, setShowGuidance] = useState(false);
  const [memoryLog, setMemoryLog] = useState<string[]>([
    'Lesson #14: Preserve original HTTP error class in auth/verify.ts',
  ]);

  const handleRetry = (hint: string) => {
    setAttempt((a) => a + 1);
    setDecision('pending');
    setShowGuidance(false);
    setActiveTab('diff');
    setMemoryLog((prev) => [`Retry #${attempt + 1} guidance: "${hint}"`, ...prev.slice(0, 2)]);
  };

  const handleReject = () => {
    setDecision('rejected');
    setMemoryLog((prev) => [
      'Pitfall embedded: Never swallow sessionId check without audit log',
      ...prev.slice(0, 2),
    ]);
  };

  return (
    <section id="hitl" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#5eead4]">
            Human-in-the-Loop Gate
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Every PR comes with proof—and your final click.
          </h2>
        </div>

        <button
          type="button"
          onClick={onJoinWaitlist}
          className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs font-semibold text-[#5eead4] hover:underline"
        >
          Request early access
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Interactive HITL Review Card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#0f131d] p-5 shadow-2xl sm:p-7 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/8 pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="rounded bg-[#fb7185]/15 px-2 py-0.5 font-bold text-[#fb7185]">
                  FATAL
                </span>
                <span className="text-zinc-400">ACME-409</span>
                <span className="rounded-full border border-[#fbbf24]/40 bg-[#fbbf24]/10 px-2.5 py-0.5 font-semibold text-[#fbbf24]">
                  Attempt #{attempt} · {decision === 'pending' ? 'Paused (Sensitive Path)' : decision.toUpperCase()}
                </span>
              </div>
              <h3 className="text-base font-semibold text-white">
                TypeError: Cannot read properties of undefined (reading &apos;sessionId&apos;) in src/auth/verify.ts
              </h3>
            </div>

            {/* Animated Layout Tabs */}
            <div className="flex rounded-xl border border-white/10 bg-black/40 p-1 text-xs font-semibold">
              {(['diff', 'rca', 'spans'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className="relative cursor-pointer rounded-lg px-3 py-1.5 transition"
                >
                  {activeTab === tab && (
                    <motion.span
                      layoutId="hitl-tab-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white/12"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      activeTab === tab ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab === 'diff' ? 'Unified Diff' : tab === 'rca' ? 'RCA (0.87)' : 'Agent Spans'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Panel (fixed min-height prevents CLS when switching tabs) */}
          <div className="mt-4 min-h-[172px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${attempt}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
              {activeTab === 'diff' && (
                <div className="overflow-x-auto rounded-2xl border border-white/8 bg-[#080a0f] p-4 font-mono text-xs leading-relaxed">
                  <div className="mb-2 text-zinc-500">
                    diff --git a/src/auth/verify.ts b/src/auth/verify.ts (Attempt #{attempt})
                  </div>
                  <div className="text-zinc-400">{'  export function extractSession(req: Request) {'}</div>
                  <div className="bg-[#fb7185]/12 px-2 text-[#fb7185]">
                    -   return req.authContext.sessionId;
                  </div>
                  <div className="bg-[#34d399]/12 px-2 text-[#34d399]">
                    +   if (!req.authContext?.sessionId) return null;
                  </div>
                  {attempt > 1 && (
                    <div className="bg-[#5eead4]/12 px-2 text-[#5eead4]">
                      +   // Guarded against unauthenticated preflight probe
                    </div>
                  )}
                  <div className="bg-[#34d399]/12 px-2 text-[#34d399]">
                    +   return req.authContext.sessionId;
                  </div>
                  <div className="text-zinc-400">{'  }'}</div>
                </div>
              )}

              {activeTab === 'rca' && (
                <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 space-y-2 text-xs">
                  <div className="font-semibold text-white">
                    Root Cause Confidence: 0.87 (Paused below 0.90 autonomous threshold)
                  </div>
                  <p className="leading-relaxed text-zinc-400">
                    Unauthenticated health probes invoke <code className="font-mono text-zinc-200">extractSession()</code>{' '}
                    before middleware hydrates <code className="font-mono text-zinc-200">req.authContext</code>. Returning{' '}
                    <code className="font-mono text-zinc-200">null</code> prevents the unhandled 500 TypeError cleanly.
                  </p>
                </div>
              )}

              {activeTab === 'spans' && (
                <div className="space-y-2 rounded-2xl border border-white/8 bg-white/[0.02] p-4 font-mono text-xs">
                  {[
                    { name: 'deterministicPreFilter', ms: '11ms', cost: '$0.0000', w: '14%', tone: 'bg-[#34d399]' },
                    { name: 'investigatorAgent', ms: '3.2s', cost: '940 tok', w: '46%', tone: 'bg-[#38bdf8]' },
                    { name: 'fixerReproAndVerify', ms: '5.8s', cost: '1,470 tok', w: '82%', tone: 'bg-[#5eead4]' },
                  ].map((span) => (
                    <div key={span.name} className="space-y-1">
                      <div className="flex justify-between text-zinc-300">
                        <span>{span.name}</span>
                        <span className="text-zinc-400">
                          {span.ms} · {span.cost}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/8">
                        <div className={`h-full rounded-full ${span.tone}`} style={{ width: span.w }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Guidance Picker on Retry */}
          <AnimatePresence>
            {showGuidance && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#38bdf8]/40 bg-[#38bdf8]/10 p-3">
                  <span className="font-mono text-xs font-semibold text-zinc-200">Pick reviewer guidance:</span>
                  {GUIDANCE_CHIPS.map((hint) => (
                    <button
                      key={hint}
                      type="button"
                      onClick={() => handleRetry(hint)}
                      className="cursor-pointer rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs text-white hover:border-[#5eead4]/60"
                    >
                      {hint}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setDecision('approved')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#34d399] px-4 py-2 text-xs font-bold text-[#080a0f] transition hover:opacity-90 active:scale-[0.98]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve &amp; Open Draft PR
              </button>
              <button
                type="button"
                onClick={() => setShowGuidance((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white transition hover:border-white/30"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry with Guidance
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#fb7185]/40 bg-[#fb7185]/10 px-4 py-2 text-xs font-semibold text-[#fb7185] transition hover:bg-[#fb7185]/20"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
                Reject → Teach Memory
              </button>
            </div>

            <AnimatePresence>
              {decision !== 'pending' && (
                <motion.div
                  initial={{ scale: 1.45, opacity: 0, rotate: -12 }}
                  animate={{ scale: 1, opacity: 1, rotate: -4 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  className={`rounded-xl border-2 px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider shadow-lg ${
                    decision === 'approved'
                      ? 'border-[#34d399] bg-[#34d399]/15 text-[#34d399]'
                      : 'border-[#fb7185] bg-[#fb7185]/15 text-[#fb7185]'
                  }`}
                >
                  {decision === 'approved' ? 'PR #142 OPENED · VERIFIED' : 'REJECTED · PITFALL SAVED'}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right 4 Cols: Live Episodic Memory Ledger */}
        <div className="flex flex-col justify-between rounded-3xl border border-white/12 bg-[#0f131d] p-5 sm:p-6 lg:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#5eead4]">EPISODIC MEMORY</span>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-zinc-400">
                pgvector 768d
              </span>
            </div>
            <h3 className="text-sm font-semibold text-white">
              Rejected fixes never repeat the same mistake.
            </h3>
            <p className="text-xs leading-relaxed text-zinc-400">
              Every rejection or verification pitfall is embedded into Neon Postgres so future
              investigations retrieve repo-specific lessons automatically.
            </p>

            <div className="space-y-2 pt-1">
              {memoryLog.map((entry, idx) => (
                <motion.div
                  key={entry + idx}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="rounded-xl border border-white/8 bg-white/[0.03] p-3 font-mono text-[11px] leading-relaxed text-zinc-300"
                >
                  {entry}
                </motion.div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onJoinWaitlist}
            className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] py-2.5 text-xs font-semibold text-white transition hover:border-[#5eead4]/50"
          >
            Join Waitlist
            <ArrowUpRight className="h-3.5 w-3.5 text-[#5eead4]" />
          </button>
        </div>
      </div>
    </section>
  );
}
