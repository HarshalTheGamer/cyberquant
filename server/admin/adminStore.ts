// Mutable in-memory copies of admin-workflow records, seeded from the static
// demo dataset. Kept separate from server/data/dataset.ts (which stays
// immutable/static) so upload/ingest/review actions have somewhere to write.
// See lib/singleton.ts for why these are wrapped in getSingleton().

import { getSingleton } from "../../lib/singleton";
import { documents, ingestionJobs, ingestionSources, reviewQueue } from "../data/dataset";
import type { DocumentRecord, IngestionJobRecord, IngestionSourceRecord, ReviewItem } from "../data/types";

export const documentStore: DocumentRecord[] = getSingleton("documentStore", () => [...documents]);
export const ingestionJobStore: IngestionJobRecord[] = getSingleton("ingestionJobStore", () => [...ingestionJobs]);
export const ingestionSourceStore: IngestionSourceRecord[] = getSingleton("ingestionSourceStore", () => [...ingestionSources]);
export const reviewQueueStore: ReviewItem[] = getSingleton("reviewQueueStore", () => [...reviewQueue]);

function nextNumericId<T>(store: T[], getId: (record: T) => string, prefix: string, base: number): string {
  const max = store.reduce((m, record) => {
    const match = new RegExp(`^${prefix}(\\d+)$`).exec(getId(record));
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, base);
  return `${prefix}${max + 1}`;
}

export function nextDocumentId(): string {
  return nextNumericId(documentStore, (d) => d.documentId, "DOC-", 100);
}

export function nextJobId(): string {
  return nextNumericId(ingestionJobStore, (j) => j.jobId, "JOB-", 9000);
}
