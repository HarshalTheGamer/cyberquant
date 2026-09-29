# CyberQuant — Project Context & Session Log

This file is a standalone record of how this build came to be, every bug found and fixed, every UI/UX pass made, and what's still open — for anyone (teammate, judge follow-up, or future-you) picking this up without the chat history. `README.md` is the judge-facing quick start and demo script; this file is the engineering context behind it.

## Origin

Built from the specification package at `../CyberQuant_SDD_Spec/`. That spec was audited and completed first (fixed duplicate-content bugs, missing schemas, stale cross-references, an orphaned Recommendations feature, and recorded **ADR-012**: phased LLM hosting — start with a hosted API, migrate to a self-hosted open-weight model later by config change only, not a rewrite).

This app is the **demo-focused MVP** cut of that spec, chosen deliberately over the full architecture:
- In-process TypeScript data layer instead of Neo4j (`server/data/`) — same shape as a graph-DB-backed repository, swappable later without touching domain services or UI.
- Real hosted LLM API for the assistant (not just the deterministic fallback), behind an OpenAI-compatible abstraction so the provider is a config change.
- Synthetic dataset for a fictional org, **NexaBank Financial Services**, instead of a real ingestion pipeline.

## Is the whole architecture built, or just a demo?

Just the demo-MVP slice. Real and working: the risk engine (Monte Carlo VaR95/VaR99, EAL, control-effectiveness modeling), scenario simulation, budget optimizer (exact enumeration), recommendations engine, compliance reporting, audit trail, and the AI assistant (real tool-calling against the same read models). Not real: document parsing/extraction (Pipeline 1) — uploads move through the same lifecycle states with plausible counts rather than actually parsing files — and there's no persistent database (see "Known limitations" in `README.md`).

## LLM provider history

Went through several providers before landing on the current one, purely due to account/billing issues, not code problems:
1. OpenAI (two different keys) — both hit `429: no credits remaining`.
2. xAI — key turned out to be a likely mix-up with a Groq key.
3. **Google Gemini**, via its OpenAI-compatible endpoint (`https://generativelanguage.googleapis.com/v1beta/openai`) — this is what's configured now. Needed the model name corrected from a deprecated `gemini-2.0-flash` to a working one.

All keys were kept only in `.env.local` (gitignored, never committed, never echoed back in output). If any of the earlier keys are still active on their provider dashboards, rotate/revoke them post-hackathon since they passed through this chat transcript.

Env vars used (`.env.local`, see `.env.example`): `LLM_ENABLED`, `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, `APP_ORG_NAME`, `SESSION_SECRET`.

## Bugs found and fixed (full audit trail)

**Risk calibration (most significant fix)** — F-1001 (a CVSS 9.8 RCE finding) was ranking near-last in EAL while F-1005 (a lower-criticality asset) dominated, which directly contradicted the app's core narrative ("CVSS ≠ business risk"). Root cause was in `server/data/dataset.ts` control-effectiveness weights and `server/risk/riskEngine.ts` financial parameters. Fixed by rebalancing `effectivenessByCategory` per control, recalibrating `FP-1`/`FP-2` (cost per PII/PCI record: 1500→150, 3200→250), and scaling DATA_EXPOSURE `recordsAffected` by asset criticality. Verified via direct API calls: F-1001 became the top risk (~₹6.2 Cr), enterprise EAL dropped from an inflated ₹118.71 Cr to a realistic ~₹26.6 Cr, and severity/impact now correctly diverge in the findings table.

**React Server/Client Component boundary violations (two separate incidents)** — Next.js doesn't allow functions to cross from a Server Component into a Client Component as props. Hit this twice:
1. Icon components passed as props into `NavList` → fixed by moving all icon imports and the nav arrays entirely inside the `"use client"` file.
2. Formatter functions passed into `AnimatedNumber`/`MetricCard` → fixed by redesigning them to accept a `NumberFormat` string (`"inr" | "number" | "percent"`) resolved internally via a lookup table, instead of a function reference.

**Next.js dev-mode module isolation** — `next dev` compiles each route independently, which silently created separate module instances of "singleton" in-memory stores (documents, scenarios, audit log, etc.), so an admin action written on one route was invisible on another. Confirmed via testing (`next build && next start` worked, `next dev` didn't). Fixed with a `globalThis`-backed singleton helper (`lib/singleton.ts`), applied to every mutable-state module: `adminStore.ts`, `scenarioStore.ts`, `auditService.ts`, `reportService.ts`, `graphViewService.ts`. This is documented as a known demo-MVP limitation in `README.md`, not a production pattern.

**Optimizer cost mismatch** — per-control cost in the investment optimizer wasn't computed the same way as `investmentFor()`, causing inconsistent numbers between the optimizer and the rest of the app. Fixed by computing each control's incremental cost from its baseline vs. target coverage, same formula both places.

**Fake integrity hash** — `scenarioStore.ts` was generating a placeholder string instead of a real hash for `inputFingerprint`. Fixed with actual `crypto.createHash("sha256")`.

**Knowledge-graph verify/reject silently failing** — review-queue items and graph nodes lived in disjoint ID namespaces, so a verify/reject action often matched neither. Fixed with `decideKnowledgeItem()` in `adminService.ts`, which tries the review-queue path first and falls back to `setNodeVerification()` on the graph directly.

**Nav active-state bug** — prefix matching made every nav item under a shared root (e.g. `/admin`) appear active simultaneously. Fixed with root-exact-match vs. prefix-match logic in `NavList.tsx`.

**Orphaned Assets pages** — `/assets` and `/assets/[assetId]` existed as routes but had no nav entry and no inbound links. Fixed by adding "Assets" to the user nav and linking from the findings table and asset-chain views.

**Import path depth error** — `app/admin/settings/page.tsx` imported `PageHeader` from the wrong relative depth (`../../` instead of `../../../`). Caught by a full `npm run build` sweep after the 25-file `PageHeader` rollout; verified all other imports were correct via grep before considering the rollout done.

**Silent failure / no user feedback (this session's pass)** — `ChatWindow`, `DocumentsManager`, `ReviewQueue`, `SourcesManager`, `ReportGenerator`, and `GraphExplorer` all had actions (upload, ingest, commit, verify, reject, test source, run source, generate report) that either failed silently or surfaced feedback as plain inline text instead of the toast pattern already used elsewhere (`ScenarioSimulator`). Fixed by wrapping every fetch in try/catch with `toast.success`/`toast.error`, matching the rest of the app. `ChatWindow` additionally got auto-scroll-to-bottom, an animated typing indicator (replacing static "Thinking…" text), and defensive handling of malformed API responses.

## UI/UX enhancement pass

Applied across the app to get it to a polished, "hackathon demo" visual bar:
- `next/font/google` (Inter + JetBrains Mono) replacing system fonts.
- Sonner toast notifications (dark theme, bottom-right) for every mutating action.
- Framer Motion: `FadeIn`, `StaggerGroup`/`StaggerItem` for section/list reveals, `AnimatedNumber` for counting-up metrics, animated SVG radial gauge (`RadialGauge`) for the dashboard hero.
- Expanded Tailwind theme: richer color palette, `shadow-glow-*` utilities, gradient backgrounds, custom keyframes.
- Rewritten `Badges.tsx` with a shared dot/badge pattern and a pulse animation on CRITICAL/OPEN/NEEDS_REVIEW/REOPENED states.
- New reusable `PageHeader` component, rolled out across 25 page files for a consistent title/description/action header.
- New `Switch` toggle component replacing native checkboxes in the scenario simulator.
- `Skeleton`/`CardSkeleton`/`TableSkeleton` components exist (`components/ui/Skeleton.tsx`) but are **not yet wired into any loading state** — created for future use, currently unused.
- Fully rewritten: login page (animated hero landing), dashboard (hero band with gauge + animated stats), impact explorer (clickable chain steps), scenario simulator, investment optimizer, admin financial-model and onboarding pages (motion polish added this session).

## Audit status by area

| Area | Status |
|---|---|
| Risk engine, optimizer, scenario engine | Audited, calibration bug fixed and verified |
| Navigation, page reachability | Audited, active-state and orphan-page bugs fixed |
| PageHeader rollout (25 files) | Audited, one import-depth bug fixed, verified via clean `npm run build` |
| ChatWindow, GraphView/GraphExplorer, DocumentsManager, ReviewQueue, SourcesManager, ReportGenerator | Audited this session — silent-failure/toast-feedback gaps fixed |
| Admin financial-model, onboarding pages | Audited, motion polish added |
| Compliance `[framework]` detail page | Read and checked — no issues found, left as-is |

Verification method: `npm run build` (clean, ~65 routes, no errors) and `npx tsc --noEmit` (no type errors) after every batch of changes. A live-browser end-to-end pass was attempted twice: once via a curl-based route sweep (rejected — the user stopped that tool call before it ran) and once via the `run` skill's browser-driven pattern, which requires `chromium-cli` — not installed on this machine (`npx` can't resolve it). Neither runtime pass has actually executed; static audit + build/type-check is what's been verified so far. If you want a live pass, running `npm run dev` (or `npm run build && npm run start`) yourself and clicking through the demo script in `README.md` is the fastest path.

## Known limitations (see also `README.md`)

- No persistent database — everything lives in the `globalThis` singleton stores, reset on process restart.
- No real authentication — role picker only (Admin/User), intentional for a private single-org demo.
- No real document-ingestion pipeline — uploads simulate the lifecycle, don't parse content.
- Predictive Analytics is an intentional `NOT_READY` empty state per ADR-009, not a bug.

## Pending / not yet done

- Wire `Skeleton`/`CardSkeleton`/`TableSkeleton` into actual loading states if it's worth the polish before the demo.
- A real live-browser regression pass hasn't run (see verification note above) — worth doing manually before presenting to judges.
- If time allows post-hackathon: revisit ADR-012's phase 2 (self-hosted open-weight model) and the graph-database migration path (ADR-003), both intentionally deferred for the demo MVP.
