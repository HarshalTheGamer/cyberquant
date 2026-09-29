import { listReviewQueue } from "../../../server/admin/adminService";
import { ReviewQueue } from "../../../components/admin/ReviewQueue";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function ReviewQueuePage() {
  const items = listReviewQueue();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Review Queue" description="Verify or reject inferred facts and relationships before they influence risk calculations." />
      <ReviewQueue initialItems={items} />
    </div>
  );
}
