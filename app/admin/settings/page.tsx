import { PageHeader } from "../../../components/ui/PageHeader";
import { configuredProviders } from "../../../server/assistant/assistantService";

export default function SettingsPage() {
  const providers = configuredProviders();
  const hostOf = (url?: string) => (url ? new URL(url).host : "api.openai.com");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" description="Deployment and model configuration for this environment." />

      <div className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Deployment</h2>
        <div className="flex flex-col gap-2 text-sm">
          <Row label="Environment" value="PROD" />
          <Row label="Organization" value="NexaBank Financial Services (synthetic)" />
          <Row label="Deployment mode" value="Single-organization, private" />
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">AI / LLM configuration</h2>
        <p className="mb-3 text-xs text-textSecondary">
          Per ADR-012, the initial build uses a hosted LLM API behind a provider-agnostic, OpenAI-compatible abstraction. A later phase can migrate to a
          self-hosted open-weight model by changing configuration only.
        </p>
        <div className="flex flex-col gap-2 text-sm">
          <Row label="LLM enabled" value={providers.length > 0 ? "Yes" : "No — deterministic fallback active"} />
          {providers.map((p, i) => (
            <Row key={p.model} label={i === 0 ? "Primary model" : `Failover model ${i}`} value={`${p.model} · ${hostOf(p.baseURL)}`} />
          ))}
          <Row label="Last resort" value="Deterministic templates from the risk engine (always available)" />
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Data</h2>
        <div className="flex flex-col gap-2 text-sm">
          <Row label="Knowledge store" value="In-process TypeScript data layer (demo) — swappable for Neo4j per DEPLOYMENT_SPEC.md" />
          <Row label="Synthetic demo data" value="Enabled" />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/60 pb-2 last:border-0 last:pb-0">
      <span className="text-textSecondary">{label}</span>
      <span className="font-medium text-textPrimary">{value}</span>
    </div>
  );
}
