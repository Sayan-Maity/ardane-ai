import { ARDANE_WISP_FULL_PATH } from '../constants';
import type {
  GateDecision,
  GateDecisionParams,
  GlobePoint,
  HalftoneDot,
  ShieldScrubResult,
  SpiralGalaxySample,
  WordmarkTargetPoint,
} from '../types';

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/** Approximate normal distribution sample in [-1, 1] via Irwin-Hall sum. */
export function gaussian(): number {
  return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
}

export function buildAlphaPalette(rgb: string, steps = 16): string[] {
  return Array.from({ length: steps }, (_, i) => `rgba(${rgb}, ${((i + 1) / steps).toFixed(3)})`);
}

/**
 * Samples Monte-Carlo dust points for "[Wisp] ardane" centered at (0, 0).
 */
export function sampleWordmarkTargets(
  stageW: number,
  stageH: number,
  count: number
): WordmarkTargetPoint[] {
  const off = document.createElement('canvas');
  off.width = stageW;
  off.height = stageH;
  const octx = off.getContext('2d');
  if (!octx) return [];

  const fontSize = Math.min(stageW * 0.175, 148);
  octx.font = `700 ${fontSize}px Inter, ui-sans-serif, system-ui, sans-serif`;
  const textWidth = octx.measureText('ardane').width;
  const wispSize = fontSize * 1.05;
  const gap = fontSize * 0.22;
  const totalWidth = wispSize + gap + textWidth;
  const startX = (stageW - totalWidth) * 0.5;
  const centerY = stageH * 0.5;

  octx.save();
  octx.translate(startX, centerY - wispSize * 0.52);
  const scale = wispSize / 32;
  octx.scale(scale, scale);
  octx.fillStyle = '#00ffaa';
  octx.fill(new Path2D(ARDANE_WISP_FULL_PATH), 'evenodd');
  octx.restore();

  octx.fillStyle = '#ffffff';
  octx.textAlign = 'left';
  octx.textBaseline = 'middle';
  octx.fillText('ardane', startX + wispSize + gap, centerY);

  const img = octx.getImageData(0, 0, stageW, stageH).data;
  const maskPoints: Array<{ x: number; y: number; isWisp: boolean }> = [];
  for (let y = 0; y < stageH; y += 1) {
    for (let x = 0; x < stageW; x += 1) {
      const idx = (y * stageW + x) * 4;
      if (img[idx + 3] > 120) {
        const isWisp = img[idx] < 60 && img[idx + 1] > 180;
        maskPoints.push({ x, y, isWisp });
      }
    }
  }

  if (maskPoints.length === 0) return [];

  const result: WordmarkTargetPoint[] = [];
  for (let i = 0; i < count; i += 1) {
    const pick = maskPoints[Math.floor(Math.random() * maskPoints.length)];
    const ox = pick.x + (Math.random() - 0.5) * 1.35;
    const oy = pick.y + (Math.random() - 0.5) * 1.35;
    result.push({
      relOx: ox - stageW * 0.5,
      relOy: oy - stageH * 0.5,
      isWisp: pick.isWisp && Math.random() > 0.22,
      delay: (ox / stageW) * 0.24 + Math.random() * 0.14,
    });
  }
  return result;
}

/**
 * Generates polar + cloudy scatter coordinates for a lush multi-arm spiral galaxy.
 */
export function sampleSpiralGalaxy(
  maxRadius: number,
  arms: number,
  twist: number,
  dir: number
): SpiralGalaxySample {
  const roll = Math.random();
  if (roll < 0.16) {
    const u = Math.pow(Math.random(), 1.65);
    return {
      r: u * maxRadius * 0.24,
      angle: Math.random() * Math.PI * 2,
      speed: dir * (0.00018 + (1 - u) * 0.00022),
      scatterX: gaussian() * 18,
      scatterY: gaussian() * 14,
    };
  }
  if (roll > 0.84) {
    return {
      r: (0.35 + Math.random() * 0.85) * maxRadius,
      angle: Math.random() * Math.PI * 2,
      speed: dir * (0.000045 + Math.random() * 0.00005),
      scatterX: gaussian() * 44,
      scatterY: gaussian() * 34,
    };
  }

  const arm = Math.floor(Math.random() * arms);
  const u = Math.pow(Math.random(), 1.28);
  const cloudSpread = 26 + u * maxRadius * 0.22;
  return {
    r: (0.05 + u * 0.95) * maxRadius,
    angle: (arm * Math.PI * 2) / arms + u * twist + gaussian() * (0.28 + u * 0.42),
    speed: dir * (0.00008 + (1 - u) * 0.00018),
    scatterX: gaussian() * cloudSpread,
    scatterY: gaussian() * cloudSpread * 0.78,
  };
}

export function projectGalaxyPoint(
  r: number,
  angle: number,
  sx: number,
  sy: number,
  cx: number,
  cy: number,
  tiltCos: number,
  tiltSin: number,
  squashY = 0.62
): { x: number; y: number } {
  const lx = Math.cos(angle) * r + sx;
  const ly = (Math.sin(angle) * r + sy) * squashY;
  return {
    x: cx + lx * tiltCos - ly * tiltSin,
    y: cy + lx * tiltSin + ly * tiltCos,
  };
}

export function createSeededHalftoneDots(cols = 22, rows = 9): HalftoneDot[] {
  const dots: HalftoneDot[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
      const frac = hash - Math.floor(hash);
      const kind = frac > 0.84 ? 'confirm' : frac > 0.68 ? 'pii' : 'drop';
      dots.push({ c, r, kind });
    }
  }
  return dots;
}

export function createFibonacciSpherePoints(count = 780): GlobePoint[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    return {
      x: Math.cos(theta) * radiusAtY,
      y,
      z: Math.sin(theta) * radiusAtY,
      beacon: i % 53 === 0,
    };
  });
}

export function scrubTelemetryPayload(rawInput: string): ShieldScrubResult {
  let redactions = 0;
  const sub = (
    str: string,
    regex: RegExp,
    rep: string | ((...args: string[]) => string)
  ) =>
    str.replace(regex, (...args) => {
      redactions += 1;
      return typeof rep === 'function' ? rep(...args) : rep;
    });

  let out = rawInput;
  out = sub(out, /Bearer\s+[A-Za-z0-9._-]{8,}/gi, 'Bearer [TOKEN_REDACTED]');
  out = sub(out, /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\b/g, '[JWT_REDACTED]');
  out = sub(out, /\b(gh[pousr]_[A-Za-z0-9_]{12,}|sntry[a-z]?_[A-Za-z0-9_]{12,})\b/g, '[SECRET_REDACTED]');
  out = sub(
    out,
    /\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s/]+:[^@\s/]+@/gi,
    (_match, proto) => `${proto}://[USER_REDACTED]:[PASS_REDACTED]@`
  );
  out = sub(out, /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_REDACTED]');

  const isNoise =
    /ResizeObserver loop (limit exceeded|completed with undelivered notifications)/i.test(rawInput) ||
    /\bAbortError\b|signal is aborted/i.test(rawInput) ||
    /(chrome-extension|moz-extension|safari-extension):\/\//i.test(rawInput);

  return { out, redactions, isNoise };
}

export function evaluateRiskGate({
  filesChanged,
  diffLines,
  confidence,
  touchesSensitive,
  hasLeakedSecret,
}: GateDecisionParams): GateDecision {
  if (hasLeakedSecret) {
    return {
      tier: 'BLOCKED · ISSUE ONLY',
      tone: 'bg-rose-600 text-white',
      border: 'border-rose-500/40',
      reason: 'Output secret scanner detected a potential credential in the generated diff.',
    };
  }
  if (touchesSensitive) {
    return {
      tier: 'PAUSED FOR HITL',
      tone: 'bg-amber-400 text-[#0a0b0e]',
      border: 'border-amber-500/45',
      reason: 'Touches sensitive path (auth/payments/db/schema) — human sign-off mandatory.',
    };
  }
  if (filesChanged > 4 || diffLines > 220) {
    return {
      tier: 'PAUSED FOR HITL',
      tone: 'bg-amber-400 text-[#0a0b0e]',
      border: 'border-amber-500/45',
      reason: `Blast radius (${filesChanged} files, ${diffLines} lines) exceeds auto-PR cap (4 files / 220 lines).`,
    };
  }
  if (confidence < 0.9) {
    return {
      tier: 'PAUSED FOR HITL',
      tone: 'bg-amber-400 text-[#0a0b0e]',
      border: 'border-amber-500/45',
      reason: `Confidence ${confidence.toFixed(2)} is below 0.90 autonomous threshold.`,
    };
  }
  return {
    tier: 'AUTO DRAFT PR',
    tone: 'bg-[#080a0f] text-[#5eead4]',
    border: 'border-teal-600/35',
    reason: 'Verified Vitest proof, clean secret scan, low blast radius, confidence ≥ 0.90.',
  };
}
