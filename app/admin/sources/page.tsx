import { listSources } from "../../../server/admin/adminService";
import { SourcesManager } from "../../../components/admin/SourcesManager";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function SourcesPage() {
  const sources = listSources();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Security Sources" description="Telemetry connectors feeding Pipeline 2. Freshness is shown honestly — not everything is real-time." />
      <SourcesManager initialSources={sources} />
    </div>
  );
}
