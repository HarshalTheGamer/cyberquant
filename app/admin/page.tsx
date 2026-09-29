import { getCompleteness, listDocuments, listIngestionJobs, listReviewQueue } from "../../server/admin/adminService";
import { MetricCard } from "../../components/ui/MetricCard";
import { PageHeader } from "../../components/ui/PageHeader";
import { FadeIn, StaggerGroup, StaggerItem } from "../../components/ui/FadeIn";
import { formatDate } from "../../lib/format";

export default function AdminOverviewPage() {
  const completeness = getCompleteness();
  const documents = listDocuments();
  const jobs = listIngestionJobs();
  const reviewItems = listReviewQueue();

  const pendingDocs = documents.filter((d) => d.status !== "COMMITTED").length;
  const factsExtracted = documents.reduce((s, d) => s + d.entitiesExtracted + d.relationshipsExtracted, 0);
  const pendingVerification = reviewItems.filter((i) => i.status === "UNREVIEWED" || i.status === "NEEDS_REVIEW").length;
  const lastJob = jobs[0];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Admin Overview" description="Organization onboarding, ingestion health, and knowledge quality at a glance." />

      <StaggerGroup className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StaggerItem>
          <MetricCard label="Organization completeness" value={`${completeness.overallPercent}%`} tone="accent" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Documents committed" value={`${documents.length - pendingDocs}/${documents.length}`} />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Facts extracted" value={String(factsExtracted)} />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Pending verification" value={String(pendingVerification)} tone={pendingVerification > 0 ? "warning" : "success"} />
        </StaggerItem>
      </StaggerGroup>

      <div className="grid gap-4 lg:grid-cols-2">
        <FadeIn delay={0.1} className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-textPrimary">Domain completeness</h2>
          <div className="flex flex-col gap-2">
            {completeness.dimensions.map((d) => (
              <div key={d.name}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-textSecondary">{d.name}</span>
                  <span className="font-medium text-textPrimary">{d.percent}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-bg2">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${d.percent >= 80 ? "bg-success" : d.percent >= 50 ? "bg-warning" : "bg-critical"}`}
                    style={{ width: `${d.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </FadeIn>

        <div className="flex flex-col gap-4">
          <FadeIn delay={0.15} className="card p-5">
            <h2 className="mb-3 text-sm font-semibold text-textPrimary">Highest-value missing information</h2>
            <ul className="flex flex-col gap-2 text-sm">
              {completeness.highestValueMissing.map((m) => (
                <li key={m.item} className="flex items-center justify-between">
                  <span className="text-textSecondary">{m.item}</span>
                  <span className={m.impact === "HIGH" ? "badge bg-critical/15 text-critical" : "badge bg-warning/15 text-warning"}>{m.impact}</span>
                </li>
              ))}
            </ul>
          </FadeIn>
          <FadeIn delay={0.2} className="card p-5">
            <h2 className="mb-3 text-sm font-semibold text-textPrimary">Ingestion</h2>
            <div className="flex flex-col gap-2 text-sm text-textSecondary">
              <div className="flex justify-between">
                <span>Last ingestion</span>
                <span className="text-textPrimary">{lastJob ? formatDate(lastJob.startedAt) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span>Documents pending review/commit</span>
                <span className="text-textPrimary">{pendingDocs}</span>
              </div>
              <div className="flex justify-between">
                <span>Unresolved entities</span>
                <span className="text-textPrimary">{reviewItems.filter((i) => i.kind === "UNRESOLVED_ENTITY").length}</span>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
