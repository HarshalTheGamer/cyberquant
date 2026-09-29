import Link from "next/link";
import { Radar, Database, Radio } from "lucide-react";
import { getPredictiveStatus } from "../../../server/predictive/predictiveService";
import { PageHeader } from "../../../components/ui/PageHeader";
import { FadeIn, StaggerGroup, StaggerItem } from "../../../components/ui/FadeIn";

export default function PredictiveAnalyticsPage() {
  const status = getPredictiveStatus();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Predictive Analytics" description="Emerging risk and future exposure forecasts." />

      <FadeIn delay={0.05} className="card relative flex flex-col items-center gap-4 overflow-hidden p-10 text-center">
        <div className="pointer-events-none absolute inset-0 bg-radial-fade opacity-50" />
        <span className="relative animate-float rounded-full bg-accentSecondary/10 p-4 text-accentSecondary shadow-glow-violet">
          <Radar size={28} />
        </span>
        <div className="relative">
          <h2 className="text-lg font-semibold text-textPrimary">Model status: NOT CONFIGURED</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-textSecondary">
            No predictive forecast is available yet. CyberQuant will continuously accumulate historical telemetry and
            risk snapshots. Once sufficient validated data and a predictive model are available, this page will show
            projected risk, uncertainty intervals and emerging-risk drivers — without a route redesign.
          </p>
        </div>

        <div className="relative w-full max-w-md">
          <div className="flex items-center justify-between text-xs text-textSecondary">
            <span>Data readiness</span>
            <span>{status.historicalSnapshots} historical snapshots</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-bg2">
            <div className="h-full w-0 rounded-full bg-accentSecondary" />
          </div>
        </div>

        <div className="relative grid w-full max-w-lg gap-3 text-left sm:grid-cols-2">
          {status.requiredSignals.map((s) => (
            <div key={s} className="flex items-center gap-2 rounded-lg border border-border bg-bg2 px-3 py-2 text-xs text-textSecondary">
              <Database size={13} className="shrink-0 text-textSecondary" />
              {s}
            </div>
          ))}
        </div>

        <div className="relative flex gap-3 pt-2">
          <Link href="/security-posture" className="rounded-lg border border-border bg-bg2 px-4 py-2 text-sm font-medium text-textPrimary transition-colors hover:border-accent">
            View Data Readiness
          </Link>
          <Link href="/admin/sources" className="flex items-center gap-1.5 rounded-lg border border-border bg-bg2 px-4 py-2 text-sm font-medium text-textPrimary transition-colors hover:border-accent">
            <Radio size={14} /> View Telemetry Sources
          </Link>
        </div>
      </FadeIn>

      <StaggerGroup className="grid gap-4 sm:grid-cols-3">
        {["Forecasted EAL", "Forecasted risk score", "Emerging risk count", "Forecast confidence", "Threat trend", "Control effectiveness trend"].map((label) => (
          <StaggerItem key={label} className="card p-4">
            <div className="text-xs uppercase tracking-wide text-textSecondary">{label}</div>
            <div className="mt-2 text-xl font-semibold text-textMuted">—</div>
            <div className="mt-1 text-xs text-textMuted">Not available yet</div>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </div>
  );
}
