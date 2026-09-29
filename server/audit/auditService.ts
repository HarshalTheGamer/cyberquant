import crypto from "node:crypto";
import { getSingleton } from "../../lib/singleton";
import { auditSeed } from "../data/dataset";
import type { AuditRecord } from "../data/types";

// See lib/singleton.ts — must survive Next.js dev's per-route module re-instantiation.
const records: AuditRecord[] = getSingleton("auditRecords", () => [...auditSeed]);

function nextAuditId(): string {
  const max = records.reduce((m, r) => {
    const match = /^AUD-(\d+)$/.exec(r.auditRecordId);
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, 0);
  return `AUD-${max + 1}`;
}

export function appendAudit(input: Omit<AuditRecord, "auditRecordId" | "occurredAt">): AuditRecord {
  const record: AuditRecord = {
    ...input,
    auditRecordId: nextAuditId(),
    occurredAt: new Date().toISOString(),
  };
  records.unshift(record);
  return record;
}

export function hashPayload(payload: unknown): string {
  return `sha256:${crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex")}`;
}

export interface AuditQuery {
  eventType?: string;
  actorId?: string;
  targetType?: string;
  targetId?: string;
}

export function queryAudit(query: AuditQuery = {}): AuditRecord[] {
  return records
    .filter((r) => !query.eventType || r.eventType === query.eventType)
    .filter((r) => !query.actorId || r.actorId === query.actorId)
    .filter((r) => !query.targetType || r.targetType === query.targetType)
    .filter((r) => !query.targetId || r.targetId === query.targetId)
    .sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : -1));
}
