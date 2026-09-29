# CyberQuant — Demo MVP

Enterprise cyber-risk quantification platform for **NexaBank Financial Services** (synthetic demo organization). Built from the specification in `../CyberQuant_SDD_Spec/`.

This is the **demo-focused MVP** build: a single Next.js app with all major screens wired to a realistic synthetic dataset, real risk/scenario/optimizer math computed in code (not hardcoded), and an AI assistant with a live LLM call plus a deterministic fallback. No Neo4j or external services required to run it.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you'll land on the login page. Click **Continue as Admin** or **Continue as User** (no password; this is a private single-org demo).

For the actual judge demo, prefer a production build — it's faster and avoids a Next.js dev-mode quirk (see "Known limitations" below):

```bash
npm run build
npm run start
```

## Configuring the AI assistant

The assistant works either way:

- **With an LLM key** (`.env.local` → `LLM_ENABLED`, `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`): real conversational answers via any OpenAI-compatible endpoint (OpenAI, Groq, Gemini's OpenAI-compat layer, etc). See `.env.example`.
- **Without a key, or if the call fails for any reason** (network, rate limit, no credits): falls back to deterministic templates built from the same real risk data — every number is still correct, just less conversational. This is required behavior per the spec (`11_ai/AI_SPEC.md`), not a bug — it's what keeps a live demo from going blank if a third-party API hiccups.

Check which mode is active on `/admin/settings`, or look at the `mode` field (`"LLM"` or `"FALLBACK"`) in any assistant response.

## What's real vs. what's simulated

- **Real**: every EAL/VaR/risk-score/ROSI number is computed from the synthetic dataset by actual code (`server/risk/riskEngine.ts`, Monte Carlo simulation, deterministic loss-magnitude breakdown) — nothing is hardcoded per-page.
- **Real**: scenario simulation, budget optimization (exact enumeration over the control set), and mitigation recommendations all run live server-side calculations.
- **Simulated for the demo**: document parsing/LLM extraction (Pipeline 1) is not implemented — uploading a document in the Admin UI advances it through the same lifecycle states (`UPLOADED → REVIEWED → COMMITTED`) with plausible chunk/entity counts, rather than really parsing the file. The underlying risk/graph data is a fixed, hand-built synthetic dataset (`server/data/dataset.ts`), not derived from uploaded documents.
- **Data layer**: an in-process TypeScript module (`server/data/`) stands in for the graph database (see ADR-003 in the SDD). It's structured the same way a Neo4j-backed repository would be, so it's swappable later without touching the domain services or UI.

## Demo script (~5 minutes)

1. **Admin** → Overview: organization completeness, pending documents/facts.
2. **Admin** → Documents: upload a file, watch it move through Ingest → Commit.
3. **Admin** → Knowledge Graph: click a `ThreatScenario` node (violet, dashed edges = inferred), Verify it, watch the badge update live.
4. **Admin** → Review Queue: verify/reject a pending fact or conflict.
5. Sign out, **User** → Overview: Enterprise EAL/VaR95/risk score, trend chart, top contributors.
6. **Security Posture**: sort by financial exposure, not raw CVSS — point out the finding that's high-severity but low-impact (low-criticality asset) vs. the one that's lower-severity but high-impact (critical service).
7. **Impact Explorer**: click through Finding → Asset → Application → Service → Threat Scenario → Risk Assessment.
8. **Scenarios**: toggle "Privileged MFA" — watch EAL/VaR/ROSI update live within ~1 second.
9. **Recommendations**: prioritized mitigation list, quantified by the same engine (not guessed by the AI).
10. **Investment**: drag the budget slider, watch the optimizer re-select controls and the investment curve update.
11. **Compliance** → Reports: generate a report, show the integrity hash.
12. **Predictive Analytics**: honest `NOT_READY` empty state — explain this is intentionally staged (ADR-009), not faked.
13. **AI Assistant**: ask "What is our largest financial risk?" or "What happens if we deploy MFA?" — point out the tool-call badges and evidence citations under the answer.
14. **Audit Trail**: show that every action just taken (verify, scenario save, report generation) is logged with a timestamp/hash.

## Known limitations

- **Next.js dev-mode in-memory state**: `next dev` compiles each route handler somewhat independently, which can otherwise cause admin actions (upload, verify, save scenario, generate report) written in one route to be invisible from another. This is fixed via a `globalThis`-backed singleton (`lib/singleton.ts`) — but it's a demo-MVP workaround, not how a production deployment would persist state (that's the graph database, per `DATA_STORAGE.md`).
- **No real authentication**: login is a role picker (Admin/User), not a credentialed system — intentional for a private single-org demo, see `TECH_STACK.md` for the intended Auth.js-compatible production path.
- **Single fixed dataset**: there's no real document-ingestion pipeline; all organization/telemetry data is the synthetic NexaBank dataset in `server/data/dataset.ts`.

## Project structure

See `CyberQuant_SDD_Spec/10_backend/PROJECT_STRUCTURE.md` for the intended full structure. This build's actual layout:

```
app/            Next.js App Router pages + API routes
components/     UI components (layout, ui, risk, scenarios, optimizer, graph, admin, assistant)
server/         Domain services (risk, scenarios, optimization, compliance, recommendations,
                predictive, admin, audit, assistant, auth, graph) + the in-process data layer
lib/            Formatting, seeded RNG, API helpers, the dev-mode singleton helper
```
