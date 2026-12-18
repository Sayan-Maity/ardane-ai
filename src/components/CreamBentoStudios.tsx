import { useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useTransform,
} from 'framer-motion';
import { Shield, SlidersHorizontal } from 'lucide-react';
import { SHIELD_PRESETS } from '../constants';
import type { ShieldPresetKey } from '../types';
import { evaluateRiskGate, scrubTelemetryPayload } from '../utils';

export function CreamBentoStudios() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });
  const cardScale = useTransform(scrollYProgress, [0, 1], [0.955, 1]);
  const cardY = useTransform(scrollYProgress, [0, 1], [28, 0]);

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const creamSpotlight = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, rgba(56, 189, 248, 0.08), transparent 72%)`;

  // Studio 1: Zero-LLM Shield
  const [activePreset, setActivePreset] = useState<ShieldPresetKey>('secrets');
  const [rawInput, setRawInput] = useState(SHIELD_PRESETS.secrets.text);

  const shieldResult = useMemo(() => scrubTelemetryPayload(rawInput), [rawInput]);

  // Studio 2: Risk-Tier Matrix Simulator
  const [filesChanged, setFilesChanged] = useState(2);
  const [diffLines, setDiffLines] = useState(34);
  const [confidence, setConfidence] = useState(0.94);
  const [touchesSensitive, setTouchesSensitive] = useState(false);
  const [hasLeakedSecret, setHasLeakedSecret] = useState(false);

  const gateDecision = useMemo(
    () =>
      evaluateRiskGate({
        filesChanged,
        diffLines,
        confidence,
        touchesSensitive,
        hasLeakedSecret,
      }),
    [filesChanged, diffLines, confidence, touchesSensitive, hasLeakedSecret]
  );

  return (
    <section
      id="guardrails"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6"
    >
      <motion.div
        style={{ scale: cardScale, y: cardY }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mouseX.set(e.clientX - rect.left);
          mouseY.set(e.clientY - rect.top);
        }}
        onMouseLeave={() => {
          mouseX.set(-300);
          mouseY.set(-300);
        }}
        className="relative overflow-hidden rounded-[2rem] bg-[#f3f1eb] px-5 py-12 text-[#0a0b0e] shadow-2xl sm:px-10 sm:py-16 dot-matrix-dark"
      >
        <motion.div
          aria-hidden="true"
          style={{ background: creamSpotlight }}
          className="pointer-events-none absolute inset-0"
        />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#0284c7]">
              You call the shots
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight sm:text-4xl">
              Try the guardrails before you connect a repo.
            </h2>
          </div>
        </div>

        <div className="relative z-10 mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Studio 1: Zero-LLM Shield */}
          <div className="flex flex-col justify-between rounded-3xl border border-black/10 bg-white/90 p-5 shadow-sm sm:p-6 lg:col-span-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#080a0f] text-[#5eead4]">
                    <Shield className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold">Zero-LLM Deterministic Shield</h3>
                    <p className="text-xs text-zinc-600">Runs locally before Gemini sees anything</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
                  $0.00 LLM Cost
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(SHIELD_PRESETS) as ShieldPresetKey[]).map((k) => {
                  const isActive = activePreset === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setActivePreset(k);
                        setRawInput(SHIELD_PRESETS[k].text);
                      }}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        isActive
                          ? 'border-[#080a0f] bg-[#080a0f] text-[#5eead4]'
                          : 'border-black/10 bg-[#f3f1eb] text-[#080a0f] hover:border-black/30'
                      }`}
                    >
                      {SHIELD_PRESETS[k].label}
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="cream-shield-input" className="block font-mono text-[11px] font-semibold uppercase text-zinc-500">
                  Raw Sentry Stack / Headers (Editable)
                </label>
                <textarea
                  id="cream-shield-input"
                  name="cream-shield-input"
                  rows={6}
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-black/12 bg-[#0b0e16] p-3 font-mono text-xs text-zinc-100 outline-none focus:border-[#0284c7]"
                />
              </div>

              <div className="rounded-2xl border border-black/10 bg-[#f7f6f2] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                  <span className="font-mono text-[11px] font-bold text-zinc-700">
                    SANITIZED OUTPUT
                  </span>
                  <div className="flex gap-1.5 font-mono text-[11px]">
                    <span className="rounded-md bg-emerald-600/15 px-2 py-0.5 font-bold text-emerald-800">
                      {shieldResult.redactions} masked
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-bold ${
                        shieldResult.isNoise
                          ? 'bg-amber-500/20 text-amber-900'
                          : 'bg-[#0284c7]/15 text-[#0284c7]'
                      }`}
                    >
                      {shieldResult.isNoise ? 'DROPPED ($0)' : 'ACTIONABLE'}
                    </span>
                  </div>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#0a0b0e]">
                  {shieldResult.out}
                </pre>
              </div>
            </div>
          </div>

          {/* Studio 2: Risk-Tier Matrix Simulator */}
          <div className="flex flex-col justify-between rounded-3xl border border-black/10 bg-white/90 p-5 shadow-sm sm:p-6 lg:col-span-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#080a0f] text-[#5eead4]">
                  <SlidersHorizontal className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold">Risk-Tier Autonomy Simulator</h3>
                  <p className="text-xs text-zinc-600">Drag sliders to test evaluateRiskGate()</p>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-black/10 bg-[#f7f6f2] p-4">
                <label className="block text-xs">
                  <div className="flex justify-between font-mono font-semibold">
                    <span>Non-test files touched (cap: 4)</span>
                    <span>{filesChanged} files</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    value={filesChanged}
                    onChange={(e) => setFilesChanged(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0a0b0e] cursor-pointer"
                  />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono font-semibold">
                    <span>Diff lines changed (cap: 220)</span>
                    <span>{diffLines} lines</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={260}
                    step={4}
                    value={diffLines}
                    onChange={(e) => setDiffLines(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0a0b0e] cursor-pointer"
                  />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono font-semibold">
                    <span>RCA Confidence (threshold: 0.90)</span>
                    <span>{confidence.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.72}
                    max={0.99}
                    step={0.01}
                    value={confidence}
                    onChange={(e) => setConfidence(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0a0b0e] cursor-pointer"
                  />
                </label>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setTouchesSensitive((v) => !v)}
                    className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-xs font-semibold transition ${
                      touchesSensitive
                        ? 'border-amber-600 bg-amber-400 text-[#0a0b0e]'
                        : 'border-black/15 bg-white text-zinc-700'
                    }`}
                  >
                    {touchesSensitive ? '✓ ' : ''}Touches auth/ or payments/
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasLeakedSecret((v) => !v)}
                    className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-xs font-semibold transition ${
                      hasLeakedSecret
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-black/15 bg-white text-zinc-700'
                    }`}
                  >
                    {hasLeakedSecret ? '✓ ' : ''}Secret in Diff
                  </button>
                </div>
              </div>

              <motion.div
                layout
                className={`rounded-2xl border p-4 transition-colors ${gateDecision.border} bg-white`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase text-zinc-500">
                    GATE VERDICT
                  </span>
                  <span className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${gateDecision.tone}`}>
                    {gateDecision.tier}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-700">{gateDecision.reason}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
