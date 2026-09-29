import { FindingsTable } from "../../../components/security/FindingsTable";
import { PageHeader } from "../../../components/ui/PageHeader";
import { getFindingsView } from "../../../server/security/securityViewService";

export default function SecurityPosturePage() {
  const findings = getFindingsView();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Security Posture" description="Findings sorted by modeled financial exposure, not raw CVSS." />
      <FindingsTable findings={findings} />
    </div>
  );
}
