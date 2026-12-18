<div align="center">
  <br />
  <img src="./public/favicon.svg" width="76" height="76" alt="Ardane — Floating Drift Wisp" />
  <h1>ardane</h1>
  <p>
    <strong>Ship the fix before users hit reload.</strong>
  </p>
  <p>
    Autonomous production error triage, reproduce-first verification, and human-gated GitHub Pull Requests.
  </p>
  <p>
    <img src="https://img.shields.io/badge/Early_Access-Waitlist_Open-5eead4?style=flat-square&labelColor=0f131d&color=5eead4" alt="Early Access" />
    <img src="https://img.shields.io/badge/Shield-$0.00_Pre--Filter-34d399?style=flat-square&labelColor=0f131d&color=34d399" alt="$0.00 Pre-Filter" />
    <img src="https://img.shields.io/badge/Verification-Reproduce--First-38bdf8?style=flat-square&labelColor=0f131d&color=38bdf8" alt="Reproduce-First" />
    <img src="https://img.shields.io/badge/Safety-HITL_Gated-fbbf24?style=flat-square&labelColor=0f131d&color=fbbf24" alt="HITL Gated" />
  </p>
</div>

<br />

---

## Why Ardane

Modern engineering teams drown in Sentry alerts. Benign browser noise (`ResizeObserver`, `AbortError`, browser extensions) and duplicate regressions bury real production crashes—while naive AI coding bots burn tokens, leak PII, and flood GitHub with unverified PRs that break tests.

**Ardane** sits cleanly between your error stream and your repository: it filters noise deterministically for **$0.00**, proves every bug with a failing test before writing a single line of production code, and never merges without your final sign-off.

---

## Core Capabilities

- **Zero-LLM Pre-Filter & PII Scrubbing:** Eliminates alert noise and strips private customer data locally at zero token cost.
- **Anti-Cheat Checksum Guard:** Locks SHA-256 hashes of baseline test files—any attempt to weaken or delete existing assertions aborts cleanly with zero remote pushes.
- **Secret-Scanned Diffs:** Scans every generated patch for leaked keys or tokens and limits blast radius before any branch leaves the sandbox.
- **3-Layer Episodic Memory:** Combines cached repository playbooks, log compaction, and `pgvector` semantic memory so reviewer feedback and past rejections teach future runs automatically.
- **Live Trace & Span Telemetry:** Real-time execution streams show exact root cause, unified diffs, passing test proof, and token spend per bug.
- **Self-Serve Spaces & Webhooks:** Connect private GitHub repositories and Sentry projects with AES-256-GCM encrypted credentials and signed per-Space webhooks, or explore instantly with a read-only sample workspace.

---

<div align="center">
  <p><strong>Your next outage, solved before coffee.</strong></p>
  <p><em>Onboarding engineering teams in weekly batches.</em></p>
</div>
