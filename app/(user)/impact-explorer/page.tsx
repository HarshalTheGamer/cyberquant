import { redirect } from "next/navigation";
import { getFindingsView } from "../../../server/security/securityViewService";

export default function ImpactExplorerIndexPage() {
  const findings = getFindingsView().filter((f) => f.status !== "RESOLVED");
  const top = findings[0];
  if (top) redirect(`/impact-explorer/${top.findingId}`);
  redirect("/security-posture");
}
