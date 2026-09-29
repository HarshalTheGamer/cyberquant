import { listDocuments } from "../../../server/admin/adminService";
import { DocumentsManager } from "../../../components/admin/DocumentsManager";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function AdminDocumentsPage() {
  const documents = listDocuments();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Documents" description="Upload the documents below so CyberQuant can build a verified model of your organization. Missing information is surfaced as a checklist, not a blocker." />
      <DocumentsManager initialDocuments={documents} />
    </div>
  );
}
