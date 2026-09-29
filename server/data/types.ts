// Domain types mirroring CyberQuant_SDD_Spec/03_data_model/{ONTOLOGY,SCHEMAS}.md.
// This in-process data layer models the same shape a graph database would hold,
// so it can be swapped for a real Neo4j-backed implementation later without
// changing callers (see DEPLOYMENT_SPEC.md / ADR-003).

export type ProvenanceType = "OBSERVED" | "INFERRED" | "DERIVED" | "ASSUMED";
export type VerificationStatus = "UNREVIEWED" | "VERIFIED" | "REJECTED" | "NEEDS_REVIEW";
export type NodeStatus = "ACTIVE" | "RETIRED" | "ARCHIVED";

export interface Provenance {
  provenanceType: ProvenanceType;
  confidence: number; // 0..1
  sourceRefs: string[];
  verificationStatus: VerificationStatus;
}

export interface Organization {
  organizationId: string;
  name: string;
  industry: string;
  region: string;
  annualRevenue: number;
  employeeCount: number;
  customerCount: number;
  securityBudget: number;
}

export interface BusinessUnit {
  businessUnitId: string;
  name: string;
  description: string;
  criticality: number;
  owner?: string;
}

export interface BusinessService {
  serviceId: string;
  businessUnitId: string;
  name: string;
  description: string;
  criticality: number;
  revenueDependencyPerDay?: number;
  downtimeCostPerHour: number;
  maxTolerableDowntimeHours?: number;
  rtoHours?: number;
  rpoHours?: number;
  customerDependency?: number;
  regulatorySensitivity?: number;
}

export interface Application {
  applicationId: string;
  serviceId: string;
  name: string;
  aliases: string[];
  owner?: string;
  environment?: string;
  criticality?: number;
  dependsOnApplicationIds?: string[];
}

export interface Asset {
  assetId: string;
  applicationId: string;
  canonicalName: string;
  aliases: string[];
  type: string;
  hostname?: string;
  environment?: string;
  owner?: string;
  criticality: number;
  internetExposed: boolean;
  dataClassification?: string;
  rtoHours?: number;
  rpoHours?: number;
}

export type FindingStatus = "OPEN" | "ACKNOWLEDGED" | "PATCHING" | "RESOLVED" | "REOPENED" | "UNKNOWN";

export interface FindingStatusEvent {
  status: FindingStatus;
  at: string;
}

export interface VulnerabilityFinding {
  findingId: string;
  assetId: string;
  sourceId: string;
  cveIdentifier: string;
  title: string;
  status: FindingStatus;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  cvss: number;
  exploitability: number; // 0..1
  patchAvailable: boolean;
  firstSeenAt: string;
  lastSeenAt: string;
  resolvedAt?: string;
  history: FindingStatusEvent[];
  provenanceType: ProvenanceType;
}

export interface ThreatScenario {
  scenarioId: string;
  findingId: string;
  name: string;
  category: string;
  description: string;
  provenanceType: ProvenanceType;
  confidence: number;
  affectedServiceIds: string[];
}

export interface SecurityControl {
  controlId: string;
  name: string;
  category: string;
  implementationCost: number;
  // effectiveness against attack categories, 0..1
  effectivenessByCategory: Record<string, number>;
}

export interface ControlState {
  controlId: string;
  assetId?: string;
  coverage: number; // 0..1
  effectivenessObserved?: number;
  status: "NOT_DEPLOYED" | "PARTIAL" | "DEPLOYED";
  observedAt: string;
  sourceId: string;
}

export interface FinancialParameter {
  parameterId: string;
  name: string;
  value: number;
  unit: string;
  currency: "INR";
  sourceType: "COMPANY_INPUT" | "BENCHMARK" | "ASSUMPTION" | "DERIVED";
  sourceDescription: string;
  confidence?: number;
}

export interface RiskDriver {
  factor: string;
  contribution: number; // normalized 0..1, sums ~1 across drivers for one assessment
}

export interface RiskAssessment {
  assessmentId: string;
  scopeType: "FINDING" | "ASSET" | "SERVICE" | "BUSINESS_UNIT" | "ORGANIZATION";
  scopeId: string;
  probability: number;
  expectedLossMagnitude: number;
  eal: number;
  var95: number;
  var99: number;
  riskScore: number;
  drivers: RiskDriver[];
  lossBreakdown: LossBreakdown;
  calculatedAt: string;
  modelVersion: string;
  assumptionsVersion: string;
}

export interface LossBreakdown {
  downtimeLoss: number;
  lostRevenue: number;
  incidentResponse: number;
  recovery: number;
  regulatoryLegal: number;
  customerNotification: number;
  secondaryImpact: number;
}

export type ComplianceStatus = "COMPLIANT" | "PARTIAL" | "NON_COMPLIANT" | "UNKNOWN" | "NOT_APPLICABLE";

export interface ComplianceFramework {
  frameworkId: string;
  code: string;
  name: string;
  applicable: boolean;
}

export interface ComplianceRequirement {
  requirementId: string;
  frameworkId: string;
  reference: string;
  description: string;
  status: ComplianceStatus;
  evidenceIds: string[];
  relatedControlIds: string[];
  lastAssessedAt: string;
  mappingVersion: string;
}

export interface Evidence {
  evidenceId: string;
  label: string;
  documentName?: string;
  page?: number;
  provenanceType: ProvenanceType;
  confidence?: number;
  verificationStatus: VerificationStatus;
}

export interface DocumentRecord {
  documentId: string;
  filename: string;
  documentType: string;
  version: string;
  uploadedAt: string;
  chunks: number;
  entitiesExtracted: number;
  relationshipsExtracted: number;
  status: "UPLOADED" | "CLASSIFIED" | "PARSED" | "CHUNKED" | "EMBEDDED" | "EXTRACTED" | "RESOLVED" | "REVIEWED" | "COMMITTED";
}

export interface IngestionJobRecord {
  jobId: string;
  pipeline: "ORGANIZATION" | "TELEMETRY";
  sourceOrDocument: string;
  trigger: "MANUAL" | "SCHEDULED";
  startedAt: string;
  completedAt?: string;
  recordsSeen: number;
  recordsInserted: number;
  recordsUpdated: number;
  recordsFailed: number;
  status: "RUNNING" | "SUCCEEDED" | "FAILED" | "PARTIAL";
}

export interface IngestionSourceRecord {
  sourceId: string;
  name: string;
  sourceType: string;
  pipeline: "ORGANIZATION" | "TELEMETRY";
  schedule: string;
  enabled: boolean;
  lastSuccessfulRun?: string;
  stalenessState: "FRESH" | "AGING" | "STALE" | "ERROR" | "DISABLED";
}

export interface ReviewItem {
  itemId: string;
  kind: "FACT" | "RELATIONSHIP" | "CONFLICT" | "UNRESOLVED_ENTITY";
  summary: string;
  provenanceType: ProvenanceType;
  confidence: number;
  sourceChunk: string;
  status: VerificationStatus;
}

export interface AuditRecord {
  auditRecordId: string;
  eventType: string;
  actorId: string;
  actorRole: "ADMIN" | "USER" | "SYSTEM";
  occurredAt: string;
  targetType?: string;
  targetId?: string;
  payloadHash?: string;
  details?: string;
}

export interface RecommendationRecord {
  recommendationId: string;
  findingId: string;
  assetId: string;
  serviceId: string;
  controlId: string;
  action: string;
  reason: string;
  currentEal: number;
  projectedEal: number;
  riskReduction: number;
  cost: number;
  rosi: number;
  priority: "HIGH" | "MEDIUM" | "LOW";
  threatScenario: string;
  provenanceType: ProvenanceType;
  assumptionsVersion: string;
  modelVersion: string;
}

export interface CompletenessDimension {
  name: string;
  percent: number;
  weight: number;
}

export interface CompletenessModel {
  overallPercent: number;
  dimensions: CompletenessDimension[];
  highestValueMissing: { item: string; impact: "HIGH" | "MEDIUM" | "LOW" }[];
}

export type UserRole = "ADMIN" | "USER";

export interface SessionUser {
  userId: string;
  name: string;
  role: UserRole;
  organizationId: string;
}
