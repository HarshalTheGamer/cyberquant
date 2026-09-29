import { complianceFrameworks } from "../../../../server/data/dataset";
import { listReports } from "../../../../server/compliance/reportService";
import { ReportGenerator } from "../../../../components/compliance/ReportGenerator";
import { PageHeader } from "../../../../components/ui/PageHeader";

export default function ComplianceReportsPage() {
  const frameworks = complianceFrameworks.filter((f) => f.applicable).map((f) => f.code);
  const reports = listReports();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Compliance Reports" description="Immutable, evidence-linked report snapshots. Not a legal certification." />
      <ReportGenerator frameworks={frameworks} initialReports={reports} />
    </div>
  );
}
