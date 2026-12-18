import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { ParticleWordmarkFooterProps } from '../types';

export function ParticleWordmarkFooter({ onJoinWaitlist }: ParticleWordmarkFooterProps) {
  return (
    <footer className="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6">
      {/* Upper CTA Card */}
      <div className="rounded-[2rem] border border-white/10 bg-[#0f131d]/92 px-6 py-12 backdrop-blur-md sm:px-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Your next outage, solved before coffee.
            </h2>
            <p className="max-w-xl text-sm text-zinc-400">
              We&apos;re onboarding engineering teams in weekly batches. Join the waitlist to get
              early access to Ardane for your GitHub &amp; Sentry stack.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={onJoinWaitlist}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#f8fafc] px-5 py-3 text-sm font-bold text-[#080a0f] transition hover:bg-[#5eead4]"
            >
              <Sparkles className="h-4 w-4" />
              Join Waitlist
            </button>
            <a
              href="#canvas"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30 no-underline"
            >
              Replay Pipeline
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Open transparent stage: global scroll-morphing particles stream in here to form [Wisp] ardane */}
      <div
        id="ardane-wordmark-stage"
        aria-label="Ardane"
        className="mx-auto my-2 h-56 w-full max-w-6xl cursor-default sm:h-72"
      />

      {/* Footer Links & Metadata Below Wordmark (gives natural scroll runway past the wordmark) */}
      <div className="rounded-[2rem] border border-white/10 bg-[#0f131d]/88 px-7 py-12 backdrop-blur-md sm:px-12 sm:py-14">
        <div className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-4 sm:gap-x-12 lg:gap-x-16">
          <div className="col-span-2 space-y-3.5 sm:col-span-1">
            <div className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
              Ardane
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-zinc-400">
              Autonomous production error triage, reproduce-first verification, and human-gated
              GitHub PRs.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Pipeline
            </div>
            <ul className="space-y-3 text-zinc-400">
              <li>
                <a href="#canvas" className="hover:text-[#5eead4] transition no-underline">
                  Agent Canvas
                </a>
              </li>
              <li>
                <a href="#guardrails" className="hover:text-[#5eead4] transition no-underline">
                  Zero-LLM Shield
                </a>
              </li>
              <li>
                <a href="#sandbox" className="hover:text-[#5eead4] transition no-underline">
                  Isolated Sandbox
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-4 text-xs">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Verification
            </div>
            <ul className="space-y-3 text-zinc-400">
              <li>
                <a href="#hitl" className="hover:text-[#5eead4] transition no-underline">
                  HITL Approval Gate
                </a>
              </li>
              <li>
                <a href="#numbers" className="hover:text-[#5eead4] transition no-underline">
                  Golden Eval Bench
                </a>
              </li>
              <li>
                <a href="#numbers" className="hover:text-[#5eead4] transition no-underline">
                  SHA-256 Checksums
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-4 text-xs">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Early Access
            </div>
            <ul className="space-y-3 text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={onJoinWaitlist}
                  className="cursor-pointer hover:text-[#5eead4] transition"
                >
                  Join Waitlist →
                </button>
              </li>
              <li>
                <span className="font-mono text-[11px] text-zinc-500">Weekly batches</span>
              </li>
              <li>
                <span className="font-mono text-[11px] text-[#34d399]">● Engine Ready</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-8 font-mono text-[11px] text-zinc-500">
          <span>© {new Date().getFullYear()} Ardane</span>
        </div>
      </div>
    </footer>
  );
}
