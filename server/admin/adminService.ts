import { documentStore, ingestionJobStore, ingestionSourceStore, nextDocumentId, nextJobId, reviewQueueStore } from "./adminStore";
import { appendAudit } from "../audit/auditService";
import { setNodeVerification } from "../graph/graphViewService";
import type { CompletenessModel, VerificationStatus } from "../data/types";

export function listDocuments() {
  return documentStore;
}

export function uploadDocument(filename: string) {
  const documentId = nextDocumentId();
  const doc = {
    documentId,
    filename,
    documentType: guessDocumentType(filename),
    version: "1",
    uploadedAt: new Date().toISOString(),
    chunks: 0,
    entitiesExtracted: 0,
    relationshipsExtracted: 0,
    status: "UPLOADED" as const,
  };
  documentStore.unshift(doc);
  appendAudit({ eventType: "DOCUMENT_UPLOADED", actorId: "admin@nexabank.example", actorRole: "ADMIN", targetType: "Document", targetId: documentId, details: filename });
  return doc;
}

function guessDocumentType(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.includes("bia") || lower.includes("impact")) return "BUSINESS_IMPACT_ANALYSIS";
  if (lower.includes("policy")) return "SECURITY_POLICY";
  if (lower.includes("architecture") || lower.includes("network")) return "ARCHITECTURE";
  if (lower.includes("dr") || lower.includes("bcp") || lower.includes("continuity")) return "BUSINESS_CONTINUITY_PLAN";
  if (lower.includes("risk")) return "PREVIOUS_RISK_ASSESSMENT";
  if (lower.includes("inventory") || lower.includes("asset") || lower.includes("cmdb")) return "APPLICATION_INVENTORY";
  return "GENERAL_ORGANIZATION_DOCUMENT";
}

export function ingestDocument(documentId: string) {
  const doc = documentStore.find((d) => d.documentId === documentId);
  if (!doc) return undefined;
  const jobId = nextJobId();
  const chunks = 12 + Math.floor(Math.random() * 40);
  const entities = Math.floor(chunks * 0.5);
  const relationships = Math.floor(chunks * 0.4);
  doc.chunks = chunks;
  doc.entitiesExtracted = entities;
  doc.relationshipsExtracted = relationships;
  doc.status = "REVIEWED";
  const job = {
    jobId,
    pipeline: "ORGANIZATION" as const,
    sourceOrDocument: documentId,
    trigger: "MANUAL" as const,
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    recordsSeen: chunks,
    recordsInserted: entities,
    recordsUpdated: 0,
    recordsFailed: 0,
    status: "SUCCEEDED" as const,
  };
  ingestionJobStore.unshift(job);
  appendAudit({ eventType: "DOCUMENT_INGESTED", actorId: "admin@nexabank.example", actorRole: "ADMIN", targetType: "Document", targetId: documentId, details: `${chunks} chunks, ${entities} entities extracted; awaiting review.` });
  return job;
}

export function commitDocument(documentId: string) {
  const doc = documentStore.find((d) => d.documentId === documentId);
  if (!doc) return undefined;
  doc.status = "COMMITTED";
  appendAudit({ eventType: "DOCUMENT_COMMITTED", actorId: "admin@nexabank.example", actorRole: "ADMIN", targetType: "Document", targetId: documentId });
  return doc;
}

export function listIngestionJobs() {
  return ingestionJobStore;
}

export function listSources() {
  return ingestionSourceStore;
}

export function testSource(sourceId: string) {
  const source = ingestionSourceStore.find((s) => s.sourceId === sourceId);
  if (!source) return undefined;
  return { sourceId, result: source.enabled ? "OK" : "DISABLED", latencyMs: 120 + Math.floor(Math.random() * 300) };
}

export function runSource(sourceId: string) {
  const source = ingestionSourceStore.find((s) => s.sourceId === sourceId);
  if (!source) return undefined;
  const jobId = nextJobId();
  const recordsSeen = 20 + Math.floor(Math.random() * 200);
  const job = {
    jobId,
    pipeline: "TELEMETRY" as const,
    sourceOrDocument: sourceId,
    trigger: "MANUAL" as const,
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    recordsSeen,
    recordsInserted: Math.floor(recordsSeen * 0.05),
    recordsUpdated: Math.floor(recordsSeen * 0.9),
    recordsFailed: 0,
    status: "SUCCEEDED" as const,
  };
  ingestionJobStore.unshift(job);
  source.lastSuccessfulRun = new Date().toISOString();
  source.stalenessState = "FRESH";
  appendAudit({ eventType: "SOURCE_RUN", actorId: "admin@nexabank.example", actorRole: "ADMIN", targetType: "IngestionSource", targetId: sourceId, details: `${recordsSeen} records processed.` });
  return job;
}

export function listReviewQueue() {
  return reviewQueueStore;
}

export function decideReviewItem(itemId: string, decision: VerificationStatus) {
  const item = reviewQueueStore.find((i) => i.itemId === itemId);
  if (!item) return undefined;
  item.status = decision;
  appendAudit({ eventType: "KNOWLEDGE_VERIFICATION", actorId: "admin@nexabank.example", actorRole: "ADMIN", targetType: "ReviewItem", targetId: itemId, details: `decision=${decision}` });
  return item;
}

/**
 * Review-queue items (facts/relationships/conflicts) and knowledge-graph nodes
 * are two different ID namespaces. The knowledge-graph verify/reject/edit/merge
 * routes accept either kind of id, so try the review queue first and fall back
 * to mutating the graph node directly (e.g. an inferred ThreatScenario node).
 */
export function decideKnowledgeItem(id: string, decision: VerificationStatus) {
  const reviewItem = decideReviewItem(id, decision);
  if (reviewItem) return { kind: "review" as const, item: reviewItem };
  const node = setNodeVerification(id, decision);
  if (node) {
    appendAudit({ eventType: "KNOWLEDGE_VERIFICATION", actorId: "admin@nexabank.example", actorRole: "ADMIN", targetType: "GraphNode", targetId: id, details: `decision=${decision}` });
    return { kind: "node" as const, item: node };
  }
  return undefined;
}

export function getCompleteness(): CompletenessModel {
  const dims: { name: string; percent: number; weight: number }[] = [
    { name: "Organization profile", percent: 100, weight: 0.1 },
    { name: "Business units", percent: 100, weight: 0.08 },
    { name: "Business services", percent: 92, weight: 0.15 },
    { name: "Applications", percent: 95, weight: 0.1 },
    { name: "Assets", percent: 86, weight: 0.15 },
    { name: "Dependencies", percent: 64, weight: 0.15 },
    { name: "Financial parameters", percent: 73, weight: 0.12 },
    { name: "Controls", percent: 91, weight: 0.07 },
    { name: "Compliance context", percent: 80, weight: 0.05 },
    { name: "Incident history", percent: 25, weight: 0.03 },
  ];
  const overallPercent = Math.round(dims.reduce((s, d) => s + d.percent * d.weight, 0));
  return {
    overallPercent,
    dimensions: dims,
    highestValueMissing: [
      { item: "Revenue dependency for Loan Origination", impact: "HIGH" },
      { item: "RTO for Trading/Treasury Operations", impact: "MEDIUM" },
      { item: "Deeper historical incident record (only 1 resolved finding on file)", impact: "MEDIUM" },
    ],
  };
}
