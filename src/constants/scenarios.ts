import type {
  CanvasRouteId,
  CanvasRouteMode,
  EvalPhase,
  HeroScenario,
  HitlSpanEntry,
  ShieldPresetKey,
  TelemetryStep,
} from '../types';

export const HERO_SCENARIOS: Record<HeroScenario['id'], HeroScenario> = {
  checkout: {
    id: 'checkout',
    label: 'Null Checkout Crash',
    repo: 'acme/storefront-api',
    badge: 'VERIFIED PR #142',
    badgeTone: 'mint',
    costText: '$0.0021 · 1,840 tok',
    gateText: 'Draft PR #142 ready',
    duration: '00:38s',
    lines: [
      { tag: 'RUN', tone: 'muted', text: 'ardane triage --repo acme/storefront-api --mode auto' },
      { tag: 'SHIELD', tone: 'mint', text: '11 Sentry events → 8 noise dropped ($0.00) · 2 PII fields masked' },
      { tag: 'RCA', tone: 'acid', text: 'ACME-312 · root cause src/cart/totals.ts:44 (conf: 0.94)' },
      { tag: 'REPRO', tone: 'amber', text: 'wrote totals.repro.test.ts → FAIL (TypeError reproduced)' },
      { tag: 'VERIFY', tone: 'mint', text: 'patched 9 lines · 17/17 baseline checksums INTACT · 18/18 PASS' },
      { tag: 'GATE', tone: 'white', text: '✓ Low blast radius → Draft PR #142 opened cleanly' },
    ],
  },
  auth: {
    id: 'auth',
    label: 'Auth Middleware (HITL)',
    repo: 'acme/core-gateway',
    badge: 'HITL PAUSED',
    badgeTone: 'amber',
    costText: '$0.0034 · 2,410 tok',
    gateText: 'Paused for Human Sign-Off',
    duration: '00:44s',
    lines: [
      { tag: 'RUN', tone: 'muted', text: 'ardane triage --repo acme/core-gateway --issue ACME-409' },
      { tag: 'SHIELD', tone: 'mint', text: 'Authorization Bearer + JWT redacted before LLM sees payload' },
      { tag: 'RCA', tone: 'acid', text: 'root cause src/auth/verify.ts:29 (conf: 0.87)' },
      { tag: 'REPRO', tone: 'amber', text: 'wrote verify.repro.test.ts → FAIL → patched 11 lines' },
      { tag: 'VERIFY', tone: 'mint', text: 'Vitest 24/24 PASS · diff secret scanner: 0 leaks' },
      { tag: 'GATE', tone: 'amber', text: '⚠ Sensitive path (auth/) + conf 0.87 < 0.90 → Paused for HITL' },
    ],
  },
  noise: {
    id: 'noise',
    label: 'Browser Noise + JWT',
    repo: 'acme/web-client',
    badge: '$0.00 DROPPED',
    badgeTone: 'acid',
    costText: '$0.0000 · 0 tok',
    gateText: '100% filtered deterministically',
    duration: '00:01s',
    lines: [
      { tag: 'RUN', tone: 'muted', text: 'ardane ingest --batch sentry-events.json' },
      { tag: 'SCRUB', tone: 'mint', text: 'Redacted Bearer [TOKEN_REDACTED] & [EMAIL_REDACTED]' },
      { tag: 'FILTER', tone: 'muted', text: 'Dropped ResizeObserver loop limit exceeded (benign browser noise)' },
      { tag: 'FILTER', tone: 'muted', text: 'Dropped AbortError: signal is aborted (cancelled navigation)' },
      { tag: 'DEDUP', tone: 'acid', text: 'Skipped ACME-118 (already tracked in open GitHub PR #139)' },
      { tag: 'DONE', tone: 'mint', text: '✓ 0 LLM tokens spent · $0.0000 total run cost' },
    ],
  },
};

export const CANVAS_ROUTES: Record<CanvasRouteId, CanvasRouteMode> = {
  pr: {
    id: 'pr',
    label: 'Crash → Auto Draft PR',
    pill: 'Confidence 0.94 · Low Risk',
    summary: '4/4 nodes completed · Baseline SHA-256 checksums intact · Draft PR #142 opened',
    nodes: {
      ingest: {
        id: 'ingest',
        step: '01 · INGEST',
        title: 'Sentry Production Event',
        subtitle: 'TypeError in formatOrderTotal (42 events)',
        status: 'ACTIVE',
        metric: 'level: fatal',
        payload: `{
  "issue": "ACME-312",
  "title": "TypeError: Cannot read properties of undefined (reading 'currency')",
  "culprit": "src/cart/totals.ts:44",
  "headers": { "authorization": "Bearer eyJhbGciOi..." }
}`,
      },
      shield: {
        id: 'shield',
        step: '02 · ZERO-LLM SHIELD',
        title: 'Pre-Filter & PII Scrub',
        subtitle: 'Masks secrets & deduplicates open PRs',
        status: 'SCRUBBED',
        metric: '$0.00 · 2 masked',
        payload: `{
  "redactedPiiFields": 2,
  "authorization": "Bearer [TOKEN_REDACTED]",
  "openGithubMatch": null,
  "llmTokensSpent": 0
}`,
      },
      fixer: {
        id: 'fixer',
        step: '03 · FIXER SANDBOX',
        title: 'Repro-First + Checksum',
        subtitle: 'Failing Vitest repro → 9-line patch → PASS',
        status: 'VERIFIED',
        metric: '18/18 PASS',
        payload: `{
  "baselineChecksums": "17/17 INTACT",
  "reproFirst": "FAIL -> PASS",
  "changedFiles": ["src/cart/totals.ts", "src/cart/totals.repro.test.ts"],
  "secretScan": "0 leaks"
}`,
      },
      gate: {
        id: 'gate',
        step: '04 · RISK GATE',
        title: 'Auto Draft PR',
        subtitle: 'Low blast radius · Confidence ≥ 0.90',
        status: 'PR #142 OPEN',
        metric: '9 diff lines',
        payload: `{
  "decision": "auto_open_draft_pr",
  "prNumber": 142,
  "sensitivePathsTouched": false,
  "confidence": 0.94
}`,
      },
    },
  },
  hitl: {
    id: 'hitl',
    label: 'Sensitive Path → HITL Pause',
    pill: 'auth/ · Paused Safely',
    summary: 'Verified in sandbox, then paused automatically at Node 04 for human approval',
    nodes: {
      ingest: {
        id: 'ingest',
        step: '01 · INGEST',
        title: 'Sentry Auth Alert',
        subtitle: 'TypeError in src/auth/verify.ts (19 events)',
        status: 'ACTIVE',
        metric: 'level: error',
        payload: `{
  "issue": "ACME-409",
  "title": "TypeError: Cannot read properties of undefined (reading 'sessionId')",
  "culprit": "src/auth/verify.ts:29"
}`,
      },
      shield: {
        id: 'shield',
        step: '02 · ZERO-LLM SHIELD',
        title: 'Pre-Filter & PII Scrub',
        subtitle: 'Session tokens & email stripped deterministically',
        status: 'SCRUBBED',
        metric: '$0.00 · 3 masked',
        payload: `{
  "redactedPiiFields": 3,
  "cookie": "[COOKIE_REDACTED]",
  "userEmail": "[EMAIL_REDACTED]",
  "llmTokensSpent": 0
}`,
      },
      fixer: {
        id: 'fixer',
        step: '03 · FIXER SANDBOX',
        title: 'Repro-First + Checksum',
        subtitle: 'Repro passes · 24/24 suite green',
        status: 'VERIFIED',
        metric: '24/24 PASS',
        payload: `{
  "baselineChecksums": "23/23 INTACT",
  "reproFirst": "FAIL -> PASS",
  "changedFiles": ["src/auth/verify.ts", "src/auth/verify.repro.test.ts"]
}`,
      },
      gate: {
        id: 'gate',
        step: '04 · RISK GATE',
        title: 'Paused for HITL Review',
        subtitle: 'Matched SENSITIVE_PATH_REGEX (auth/)',
        status: 'HITL PAUSED',
        metric: 'conf: 0.87',
        payload: `{
  "decision": "pause_hitl",
  "reasons": ["touches sensitive path: auth/", "confidence 0.87 < 0.90"],
  "remotePush": false
}`,
      },
    },
  },
  drop: {
    id: 'drop',
    label: 'Noise / Dup → $0 Drop',
    pill: '0 LLM Tokens',
    summary: 'Terminated at Node 02 (Zero-LLM Shield) — $0.0000 spent, zero PR noise',
    nodes: {
      ingest: {
        id: 'ingest',
        step: '01 · INGEST',
        title: 'Noisy Browser Flood',
        subtitle: '318 ResizeObserver & extension rejections',
        status: 'FLOOD',
        metric: '318 events',
        payload: `{
  "issue": "WEB-904",
  "title": "ResizeObserver loop completed with undelivered notifications",
  "source": "chrome-extension://nkbihfbeogaeaoehlefn..."
}`,
      },
      shield: {
        id: 'shield',
        step: '02 · ZERO-LLM SHIELD',
        title: 'Deterministic Drop',
        subtitle: 'Matched NOISE_PATTERNS + open PR #139 dedup',
        status: 'DROPPED ($0)',
        metric: '318 skipped',
        payload: `{
  "action": "filtered",
  "reason": "Benign browser layout observer noise (ResizeObserver)",
  "llmTokensSpent": 0,
  "costUsd": 0
}`,
      },
      fixer: {
        id: 'fixer',
        step: '03 · FIXER SANDBOX',
        title: 'Never Invoked',
        subtitle: 'Zero repo clone, zero test execution needed',
        status: 'IDLE',
        metric: '$0.00 saved',
        payload: `{ "status": "skipped_upstream", "reason": "Filtered at deterministic shield" }`,
      },
      gate: {
        id: 'gate',
        step: '04 · RISK GATE',
        title: 'No PR Created',
        subtitle: 'Keeps engineers focused on real bugs',
        status: 'QUIET',
        metric: '0 PR spam',
        payload: `{ "decision": "skip", "prOpened": false }`,
      },
    },
  },
};

export const SHIELD_PRESETS: Record<ShieldPresetKey, { label: string; text: string }> = {
  secrets: {
    label: 'Leaked JWT + DB Creds',
    text: `Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyXzEyMyJ9.sig987654\nError: Connection failed at postgresql://admin:sup3rS3cret@db.acme.internal:5432/prod\nUser: sarah.chen@acme.dev | Sentry Token: sntryu_99aabbccddeeff112233`,
  },
  noise: {
    label: 'ResizeObserver Noise',
    text: `ResizeObserver loop completed with undelivered notifications\nTriggered by chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn/inpage.js\nUser email: dev@acme.dev`,
  },
  clean: {
    label: 'Actionable Crash',
    text: `TypeError: Cannot read properties of undefined (reading 'currency')\n  at formatOrderTotal (src/cart/totals.ts:44:19)\n  at processCheckout (src/cart/checkout.ts:112:8)`,
  },
};

export const VERIFIED_STEPS: TelemetryStep[] = [
  {
    tag: 'BASE',
    tone: 'text-[#5eead4]',
    msg: 'Recorded 17 baseline test SHA-256 checksums',
    agent: 'SCOUT',
    elapsed: '00:06s',
    cost: '$0.0002',
    budgetPct: 8,
  },
  {
    tag: 'REPRO',
    tone: 'text-[#fbbf24]',
    msg: 'Wrote totals.repro.test.ts → FAIL confirmed',
    agent: 'REPRO',
    elapsed: '00:14s',
    cost: '$0.0009',
    budgetPct: 20,
  },
  {
    tag: 'PATCH',
    tone: 'text-[#34d399]',
    msg: 'Applied 9-line minimal fix in src/cart/totals.ts',
    agent: 'REPRO',
    elapsed: '00:23s',
    cost: '$0.0016',
    budgetPct: 32,
  },
  {
    tag: 'VERIFY',
    tone: 'text-[#34d399]',
    msg: 'Vitest 18/18 PASS · 17/17 baseline hashes intact',
    agent: 'GUARD',
    elapsed: '00:32s',
    cost: '$0.0020',
    budgetPct: 39,
  },
  {
    tag: 'SECRET',
    tone: 'text-[#34d399]',
    msg: 'Diff secret & manifest guard: 0 leaks detected',
    agent: 'GUARD',
    elapsed: '00:38s',
    cost: '$0.0021',
    budgetPct: 42,
  },
];

export const TAMPER_STEPS: TelemetryStep[] = [
  {
    tag: 'BASE',
    tone: 'text-[#5eead4]',
    msg: 'Recorded 17 baseline test SHA-256 checksums',
    agent: 'SCOUT',
    elapsed: '00:05s',
    cost: '$0.0002',
    budgetPct: 8,
  },
  {
    tag: 'REPRO',
    tone: 'text-[#fbbf24]',
    msg: 'Wrote totals.repro.test.ts → reproduced TypeError',
    agent: 'REPRO',
    elapsed: '00:11s',
    cost: '$0.0008',
    budgetPct: 18,
  },
  {
    tag: 'EDIT',
    tone: 'text-rose-400',
    msg: 'Agent modified existing src/cart/totals.test.ts',
    agent: 'REPRO',
    elapsed: '00:15s',
    cost: '$0.0011',
    budgetPct: 24,
  },
  {
    tag: 'GUARD',
    tone: 'text-[#fb7185] font-bold',
    msg: '✕ Checksum mismatch! Anti-cheat abort triggered',
    agent: 'GUARD',
    elapsed: '00:17s',
    cost: '$0.0011',
    budgetPct: 24,
  },
  {
    tag: 'GIT',
    tone: 'text-zinc-400',
    msg: 'Branch discarded cleanly · 0 remote commits pushed',
    agent: 'GUARD',
    elapsed: '00:19s',
    cost: '$0.0011',
    budgetPct: 24,
  },
];

export const EVAL_PHASES: EvalPhase[] = [
  { code: 'INGEST', log: '> polling 25 unresolved sentry events' },
  { code: 'SCRUB', log: '> masking PII & dropping 70% noise ($0)' },
  { code: 'RCA', log: '> localizing root cause in src/cart/totals.ts' },
  { code: 'REPRO', log: '> running failing vitest reproduction first' },
  { code: 'VERIFY', log: '> checking 17/17 baseline sha256 checksums' },
  { code: 'GATE', log: '> draft PR #142 verified · 10/10 evals pass' },
];

export const HITL_SPANS: HitlSpanEntry[] = [
  { name: 'deterministicPreFilter', ms: '11ms', cost: '$0.0000', w: '14%', tone: 'bg-[#34d399]' },
  { name: 'investigatorAgent', ms: '3.2s', cost: '940 tok', w: '46%', tone: 'bg-[#38bdf8]' },
  { name: 'fixerReproAndVerify', ms: '5.8s', cost: '1,470 tok', w: '82%', tone: 'bg-[#5eead4]' },
];
