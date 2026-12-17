export interface HeroScenario {
  id: 'checkout' | 'auth' | 'noise';
  label: string;
  repo: string;
  badge: string;
  badgeTone: 'mint' | 'amber' | 'acid';
  costText: string;
  gateText: string;
  duration: string;
  lines: Array<{
    tag: string;
    tone: 'muted' | 'mint' | 'acid' | 'amber' | 'white';
    text: string;
  }>;
}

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
      { tag: 'RUN', tone: 'muted', text: 'sentinel triage --repo acme/storefront-api --mode auto' },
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
      { tag: 'RUN', tone: 'muted', text: 'sentinel triage --repo acme/core-gateway --issue ACME-409' },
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
      { tag: 'RUN', tone: 'muted', text: 'sentinel ingest --batch sentry-events.json' },
      { tag: 'SCRUB', tone: 'mint', text: 'Redacted Bearer [TOKEN_REDACTED] & [EMAIL_REDACTED]' },
      { tag: 'FILTER', tone: 'muted', text: 'Dropped ResizeObserver loop limit exceeded (benign browser noise)' },
      { tag: 'FILTER', tone: 'muted', text: 'Dropped AbortError: signal is aborted (cancelled navigation)' },
      { tag: 'DEDUP', tone: 'acid', text: 'Skipped ACME-118 (already tracked in open GitHub PR #139)' },
      { tag: 'DONE', tone: 'mint', text: '✓ 0 LLM tokens spent · $0.0000 total run cost' },
    ],
  },
};

export interface CanvasNodeDetail {
  id: 'ingest' | 'shield' | 'fixer' | 'gate';
  step: string;
  title: string;
  subtitle: string;
  status: string;
  metric: string;
  payload: string;
}

export interface CanvasRouteMode {
  id: 'pr' | 'hitl' | 'drop';
  label: string;
  pill: string;
  summary: string;
  nodes: Record<CanvasNodeDetail['id'], CanvasNodeDetail>;
}

export const CANVAS_ROUTES: Record<CanvasRouteMode['id'], CanvasRouteMode> = {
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

