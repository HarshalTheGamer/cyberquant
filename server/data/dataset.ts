// Synthetic demo organization per CyberQuant_SDD_Spec/17_tasks/DEMO_DATA_SPEC.md.
// Every record here is synthetic_demo data used to drive the risk/scenario/optimizer
// engines end-to-end. This module stands in for the graph database in the MVP
// (see ADR-003 / DEPLOYMENT_SPEC.md) and can be swapped for a real Neo4j-backed
// repository later without changing the domain services that consume it.

import type {
  Application,
  Asset,
  AuditRecord,
  BusinessService,
  BusinessUnit,
  ComplianceFramework,
  ComplianceRequirement,
  DocumentRecord,
  Evidence,
  FinancialParameter,
  IngestionJobRecord,
  IngestionSourceRecord,
  Organization,
  ReviewItem,
  SecurityControl,
  ControlState,
  ThreatScenario,
  VulnerabilityFinding,
} from "./types";

export const SYNTHETIC_DEMO = true;

export const organization: Organization = {
  organizationId: "ORG-NEXABANK",
  name: "NexaBank Financial Services",
  industry: "Banking & Financial Services",
  region: "India",
  annualRevenue: 48_000_000_000,
  employeeCount: 18_500,
  customerCount: 6_200_000,
  securityBudget: 420_000_000,
};

export const businessUnits: BusinessUnit[] = [
  { businessUnitId: "BU-PAY", name: "Payments", description: "Domestic and cross-border payment processing.", criticality: 0.95, owner: "Chief Payments Officer" },
  { businessUnitId: "BU-RETAIL", name: "Retail Banking", description: "Branch and retail customer banking.", criticality: 0.8, owner: "Head of Retail Banking" },
  { businessUnitId: "BU-CORP", name: "Corporate Banking", description: "Corporate and SME banking relationships.", criticality: 0.8, owner: "Head of Corporate Banking" },
  { businessUnitId: "BU-LOANS", name: "Loans", description: "Retail and SME loan origination and servicing.", criticality: 0.75, owner: "Head of Lending" },
  { businessUnitId: "BU-TREASURY", name: "Treasury", description: "Trading, liquidity and treasury operations.", criticality: 0.9, owner: "Treasurer" },
  { businessUnitId: "BU-DIGITAL", name: "Digital Banking", description: "Internet banking, mobile and digital identity.", criticality: 0.88, owner: "Head of Digital" },
];

export const businessServices: BusinessService[] = [
  {
    serviceId: "SVC-PAYMENTS",
    businessUnitId: "BU-PAY",
    name: "Payment Processing",
    description: "Real-time domestic payment rails (UPI/NEFT/RTGS gateway integration).",
    criticality: 0.98,
    revenueDependencyPerDay: 90_000_000,
    downtimeCostPerHour: 2_500_000,
    maxTolerableDowntimeHours: 2,
    rtoHours: 1,
    rpoHours: 0.25,
    customerDependency: 0.95,
    regulatorySensitivity: 0.95,
  },
  {
    serviceId: "SVC-IBANK",
    businessUnitId: "BU-DIGITAL",
    name: "Internet Banking",
    description: "Customer-facing web and mobile banking.",
    criticality: 0.9,
    revenueDependencyPerDay: 18_000_000,
    downtimeCostPerHour: 1_200_000,
    maxTolerableDowntimeHours: 4,
    rtoHours: 2,
    rpoHours: 1,
    customerDependency: 0.9,
    regulatorySensitivity: 0.8,
  },
  {
    serviceId: "SVC-IDENTITY",
    businessUnitId: "BU-DIGITAL",
    name: "Customer Identity",
    description: "Authentication and identity verification for all digital channels.",
    criticality: 0.93,
    downtimeCostPerHour: 900_000,
    maxTolerableDowntimeHours: 3,
    rtoHours: 1.5,
    rpoHours: 0.5,
    customerDependency: 0.9,
    regulatorySensitivity: 0.85,
  },
  {
    serviceId: "SVC-LOANS",
    businessUnitId: "BU-LOANS",
    name: "Loan Origination",
    description: "End-to-end retail and SME loan application processing.",
    criticality: 0.72,
    downtimeCostPerHour: 300_000,
    maxTolerableDowntimeHours: 12,
    rtoHours: 8,
    rpoHours: 4,
    customerDependency: 0.6,
    regulatorySensitivity: 0.6,
  },
  {
    serviceId: "SVC-CORP",
    businessUnitId: "BU-CORP",
    name: "Corporate Banking Portal",
    description: "Corporate client self-service and relationship management.",
    criticality: 0.78,
    downtimeCostPerHour: 500_000,
    maxTolerableDowntimeHours: 8,
    rtoHours: 4,
    rpoHours: 2,
    customerDependency: 0.55,
    regulatorySensitivity: 0.55,
  },
  {
    serviceId: "SVC-TREASURY",
    businessUnitId: "BU-TREASURY",
    name: "Trading / Treasury Operations",
    description: "Trading desk systems and treasury liquidity management.",
    criticality: 0.9,
    downtimeCostPerHour: 1_800_000,
    maxTolerableDowntimeHours: 1,
    rtoHours: 0.5,
    rpoHours: 0.25,
    customerDependency: 0.3,
    regulatorySensitivity: 0.9,
  },
];

export const applications: Application[] = [
  { applicationId: "APP-PAYGW", serviceId: "SVC-PAYMENTS", name: "Payment Gateway Service", aliases: ["Payment Gateway", "PayGW"], owner: "Payments Engineering", environment: "PRODUCTION", criticality: 0.98, dependsOnApplicationIds: ["APP-IAM", "APP-CORE"] },
  { applicationId: "APP-CORE", serviceId: "SVC-PAYMENTS", name: "Core Banking System", aliases: ["Core Banking", "CBS"], owner: "Core Systems", environment: "PRODUCTION", criticality: 0.96 },
  { applicationId: "APP-IBANK", serviceId: "SVC-IBANK", name: "Internet Banking Portal", aliases: ["Internet Banking", "NetBanking"], owner: "Digital Engineering", environment: "PRODUCTION", criticality: 0.9, dependsOnApplicationIds: ["APP-IAM", "APP-CRM", "APP-CORE"] },
  { applicationId: "APP-CRM", serviceId: "SVC-IBANK", name: "Customer Relationship Management", aliases: ["CRM"], owner: "Digital Engineering", environment: "PRODUCTION", criticality: 0.6 },
  { applicationId: "APP-IAM", serviceId: "SVC-IDENTITY", name: "Identity & Access Service", aliases: ["IAM", "Identity Service"], owner: "IAM Team", environment: "PRODUCTION", criticality: 0.93 },
  { applicationId: "APP-LOS", serviceId: "SVC-LOANS", name: "Loan Origination System", aliases: ["LOS"], owner: "Lending Engineering", environment: "PRODUCTION", criticality: 0.72, dependsOnApplicationIds: ["APP-CORE", "APP-IAM"] },
  { applicationId: "APP-CORPPORTAL", serviceId: "SVC-CORP", name: "Corporate Portal", aliases: ["Corporate Banking Portal"], owner: "Corporate Engineering", environment: "PRODUCTION", criticality: 0.78, dependsOnApplicationIds: ["APP-CORE", "APP-IAM"] },
  { applicationId: "APP-TRADE", serviceId: "SVC-TREASURY", name: "Trading Platform", aliases: ["Treasury Ops"], owner: "Treasury Engineering", environment: "PRODUCTION", criticality: 0.9, dependsOnApplicationIds: ["APP-CORE", "APP-BACKUP"] },
  { applicationId: "APP-BACKUP", serviceId: "SVC-TREASURY", name: "Backup & Recovery Platform", aliases: ["Backup Platform"], owner: "Infrastructure", environment: "PRODUCTION", criticality: 0.7 },
];

export const assets: Asset[] = [
  { assetId: "PAY-GW-01", applicationId: "APP-PAYGW", canonicalName: "Payment Gateway", aliases: ["PAY-GW-PROD", "Payment Gateway Production"], type: "Application Server", environment: "PRODUCTION", owner: "Payments Engineering", criticality: 0.98, internetExposed: true, dataClassification: "PCI" },
  { assetId: "PAY-DB-01", applicationId: "APP-PAYGW", canonicalName: "Payment Database", aliases: [], type: "Database", environment: "PRODUCTION", owner: "Payments Engineering", criticality: 0.97, internetExposed: false, dataClassification: "PCI", rtoHours: 1, rpoHours: 0.25 },
  { assetId: "IAM-01", applicationId: "APP-IAM", canonicalName: "Identity Server", aliases: ["IAM Server"], type: "Identity Server", environment: "PRODUCTION", owner: "IAM Team", criticality: 0.93, internetExposed: true, dataClassification: "CREDENTIALS" },
  { assetId: "CUSTOMER-API-01", applicationId: "APP-IBANK", canonicalName: "Customer API Gateway", aliases: ["Customer API"], type: "API Gateway", environment: "PRODUCTION", owner: "Digital Engineering", criticality: 0.88, internetExposed: true, dataClassification: "PII" },
  { assetId: "CUSTOMER-DB-01", applicationId: "APP-IBANK", canonicalName: "Customer Database", aliases: [], type: "Database", environment: "PRODUCTION", owner: "Digital Engineering", criticality: 0.9, internetExposed: false, dataClassification: "PII" },
  { assetId: "CORE-BANK-01", applicationId: "APP-CORE", canonicalName: "Core Banking Host", aliases: ["Core Banking", "CORE-BANK-PROD"], type: "Core System", environment: "PRODUCTION", owner: "Core Systems", criticality: 0.96, internetExposed: false, dataClassification: "PCI" },
  { assetId: "WEB-PORTAL-01", applicationId: "APP-CORPPORTAL", canonicalName: "Corporate Web Portal", aliases: [], type: "Web Server", environment: "PRODUCTION", owner: "Corporate Engineering", criticality: 0.6, internetExposed: true, dataClassification: "INTERNAL" },
  { assetId: "CRM-DB-01", applicationId: "APP-CRM", canonicalName: "CRM Database", aliases: [], type: "Database", environment: "PRODUCTION", owner: "Digital Engineering", criticality: 0.5, internetExposed: false, dataClassification: "PII" },
  { assetId: "BACKUP-01", applicationId: "APP-BACKUP", canonicalName: "Backup Platform", aliases: [], type: "Backup System", environment: "PRODUCTION", owner: "Infrastructure", criticality: 0.7, internetExposed: false, dataClassification: "INTERNAL" },
  { assetId: "ADMIN-WS-01", applicationId: "APP-IAM", canonicalName: "IT Admin Workstation Pool", aliases: [], type: "Workstation", environment: "CORPORATE", owner: "IT Administration", criticality: 0.4, internetExposed: false, dataClassification: "INTERNAL" },
];

const D = (daysAgo: number) => {
  const dt = new Date("2026-09-27T09:00:00Z");
  dt.setDate(dt.getDate() - daysAgo);
  return dt.toISOString();
};

export const findings: VulnerabilityFinding[] = [
  {
    findingId: "F-1001",
    assetId: "PAY-GW-01",
    sourceId: "SRC-VULN-01",
    cveIdentifier: "CVE-2026-1234",
    title: "Remote code execution in payment gateway API framework",
    status: "OPEN",
    severity: "CRITICAL",
    cvss: 9.8,
    exploitability: 0.92,
    patchAvailable: true,
    firstSeenAt: D(11),
    lastSeenAt: D(0),
    history: [{ status: "OPEN", at: D(11) }],
    provenanceType: "OBSERVED",
  },
  {
    findingId: "F-1002",
    assetId: "IAM-01",
    sourceId: "SRC-IAM-01",
    cveIdentifier: "CQ-IAM-0091",
    title: "Privileged accounts without enforced MFA",
    status: "OPEN",
    severity: "HIGH",
    cvss: 8.1,
    exploitability: 0.7,
    patchAvailable: false,
    firstSeenAt: D(46),
    lastSeenAt: D(0),
    history: [{ status: "OPEN", at: D(46) }],
    provenanceType: "OBSERVED",
  },
  {
    findingId: "F-1003",
    assetId: "CORE-BANK-01",
    sourceId: "SRC-VULN-01",
    cveIdentifier: "CVE-2025-8890",
    title: "Outdated middleware component with known RCE chain",
    status: "ACKNOWLEDGED",
    severity: "HIGH",
    cvss: 7.5,
    exploitability: 0.55,
    patchAvailable: true,
    firstSeenAt: D(30),
    lastSeenAt: D(0),
    history: [
      { status: "OPEN", at: D(30) },
      { status: "ACKNOWLEDGED", at: D(9) },
    ],
    provenanceType: "OBSERVED",
  },
  {
    findingId: "F-1004",
    assetId: "CUSTOMER-API-01",
    sourceId: "SRC-CSPM-01",
    cveIdentifier: "CQ-CSPM-0042",
    title: "Public cloud storage misconfiguration exposing API logs",
    status: "OPEN",
    severity: "HIGH",
    cvss: 8.6,
    exploitability: 0.6,
    patchAvailable: true,
    firstSeenAt: D(19),
    lastSeenAt: D(0),
    history: [{ status: "OPEN", at: D(19) }],
    provenanceType: "OBSERVED",
  },
  {
    findingId: "F-1005",
    assetId: "CRM-DB-01",
    sourceId: "SRC-CSPM-01",
    cveIdentifier: "CQ-CSPM-0058",
    title: "Publicly readable object storage bucket (CRM export)",
    status: "OPEN",
    severity: "CRITICAL",
    cvss: 9.1,
    exploitability: 0.85,
    patchAvailable: true,
    firstSeenAt: D(6),
    lastSeenAt: D(0),
    history: [{ status: "OPEN", at: D(6) }],
    provenanceType: "OBSERVED",
  },
  {
    findingId: "F-1006",
    assetId: "PAY-DB-01",
    sourceId: "SRC-VULN-01",
    cveIdentifier: "CQ-CFG-0071",
    title: "Weak TLS cipher suite permitted on payment database link",
    status: "OPEN",
    severity: "MEDIUM",
    cvss: 5.9,
    exploitability: 0.35,
    patchAvailable: true,
    firstSeenAt: D(24),
    lastSeenAt: D(0),
    history: [{ status: "OPEN", at: D(24) }],
    provenanceType: "OBSERVED",
  },
  {
    findingId: "F-1007",
    assetId: "CORE-BANK-01",
    sourceId: "SRC-VULN-01",
    cveIdentifier: "CVE-2025-4410",
    title: "Critical deserialization vulnerability in batch settlement job",
    status: "RESOLVED",
    severity: "CRITICAL",
    cvss: 9.6,
    exploitability: 0.8,
    patchAvailable: true,
    firstSeenAt: D(58),
    lastSeenAt: D(31),
    resolvedAt: D(31),
    history: [
      { status: "OPEN", at: D(58) },
      { status: "PATCHING", at: D(40) },
      { status: "RESOLVED", at: D(31) },
    ],
    provenanceType: "OBSERVED",
  },
  {
    findingId: "F-1008",
    assetId: "WEB-PORTAL-01",
    sourceId: "SRC-VULN-01",
    cveIdentifier: "CVE-2025-7712",
    title: "Outdated CMS plugin with authenticated file-upload flaw",
    status: "OPEN",
    severity: "MEDIUM",
    cvss: 6.4,
    exploitability: 0.4,
    patchAvailable: true,
    firstSeenAt: D(14),
    lastSeenAt: D(0),
    history: [{ status: "OPEN", at: D(14) }],
    provenanceType: "OBSERVED",
  },
];

export const threatScenarios: ThreatScenario[] = [
  { scenarioId: "TS-1", findingId: "F-1001", name: "Remote exploitation of Payment Gateway", category: "REMOTE_CODE_EXECUTION", description: "Unauthenticated attacker exploits the API framework RCE to gain code execution on the payment gateway, potentially disrupting or manipulating payment processing.", provenanceType: "INFERRED", confidence: 0.91, affectedServiceIds: ["SVC-PAYMENTS"] },
  { scenarioId: "TS-2", findingId: "F-1002", name: "Privileged account takeover via missing MFA", category: "ACCOUNT_TAKEOVER", description: "An attacker who obtains privileged credentials can authenticate without a second factor, escalating access across identity-dependent services.", provenanceType: "INFERRED", confidence: 0.86, affectedServiceIds: ["SVC-IDENTITY", "SVC-IBANK", "SVC-PAYMENTS"] },
  { scenarioId: "TS-3", findingId: "F-1003", name: "Core banking compromise via outdated middleware", category: "REMOTE_CODE_EXECUTION", description: "A known exploit chain against the outdated middleware could allow remote code execution on the core banking host, cascading to every service that depends on it.", provenanceType: "INFERRED", confidence: 0.78, affectedServiceIds: ["SVC-PAYMENTS", "SVC-LOANS", "SVC-CORP", "SVC-TREASURY"] },
  { scenarioId: "TS-4", findingId: "F-1004", name: "Customer data exposure via cloud misconfiguration", category: "DATA_EXPOSURE", description: "Misconfigured storage exposes API logs that may contain customer PII, enabling data exposure without needing to exploit the application directly.", provenanceType: "INFERRED", confidence: 0.83, affectedServiceIds: ["SVC-IBANK"] },
  { scenarioId: "TS-5", findingId: "F-1005", name: "Sensitive data leak via public CRM export", category: "DATA_EXPOSURE", description: "A publicly readable storage bucket containing a CRM export could allow bulk download of customer relationship data.", provenanceType: "INFERRED", confidence: 0.9, affectedServiceIds: ["SVC-IBANK"] },
  { scenarioId: "TS-6", findingId: "F-1006", name: "Payment data interception via weak encryption", category: "DATA_EXPOSURE", description: "A network position attacker could downgrade the connection to a weak cipher and intercept payment database traffic.", provenanceType: "INFERRED", confidence: 0.62, affectedServiceIds: ["SVC-PAYMENTS"] },
  { scenarioId: "TS-7", findingId: "F-1008", name: "Corporate portal compromise via CMS plugin flaw", category: "DEFACEMENT", description: "An authenticated attacker could upload a malicious file through the vulnerable plugin, leading to defacement or a foothold on the corporate portal.", provenanceType: "INFERRED", confidence: 0.7, affectedServiceIds: ["SVC-CORP"] },
];

export const securityControls: SecurityControl[] = [
  // Effectiveness weights are calibrated so that no single category's controls
  // sum anywhere near the 0.9 mitigation cap from baseline coverage alone —
  // an already-OPEN finding should never be modeled as ~90% "mitigated" just
  // because org-wide programs partially cover its category. Patch-program
  // coverage in particular is a weak signal for a specific known-open finding
  // (that finding is, by definition, one the program hasn't yet remediated),
  // so its weight stays low relative to controls that provide real-time,
  // finding-independent protection (segmentation, EDR, monitoring).
  { controlId: "CTRL-MFA", name: "Privileged MFA", category: "IDENTITY", implementationCost: 3_500_000, effectivenessByCategory: { ACCOUNT_TAKEOVER: 0.55, REMOTE_CODE_EXECUTION: 0.05, DATA_EXPOSURE: 0.05 } },
  { controlId: "CTRL-PATCH", name: "Critical Patch Campaign", category: "VULNERABILITY_MANAGEMENT", implementationCost: 1_800_000, effectivenessByCategory: { REMOTE_CODE_EXECUTION: 0.25, DEFACEMENT: 0.25, DATA_EXPOSURE: 0.1 } },
  { controlId: "CTRL-SEGMENT", name: "Network Segmentation", category: "NETWORK", implementationCost: 4_200_000, effectivenessByCategory: { REMOTE_CODE_EXECUTION: 0.3, ACCOUNT_TAKEOVER: 0.15, DATA_EXPOSURE: 0.1 } },
  { controlId: "CTRL-EDR", name: "EDR Expansion", category: "ENDPOINT", implementationCost: 2_600_000, effectivenessByCategory: { REMOTE_CODE_EXECUTION: 0.25, ACCOUNT_TAKEOVER: 0.2, DEFACEMENT: 0.15 } },
  { controlId: "CTRL-BACKUP", name: "Immutable Backup", category: "RESILIENCE", implementationCost: 1_500_000, effectivenessByCategory: { RANSOMWARE: 0.65, REMOTE_CODE_EXECUTION: 0.05, DATA_EXPOSURE: 0.05 } },
  { controlId: "CTRL-PAM", name: "Privileged Access Management", category: "IDENTITY", implementationCost: 2_200_000, effectivenessByCategory: { ACCOUNT_TAKEOVER: 0.45, REMOTE_CODE_EXECUTION: 0.05 } },
  { controlId: "CTRL-MONITOR", name: "Application Monitoring", category: "DETECTION", implementationCost: 900_000, effectivenessByCategory: { DATA_EXPOSURE: 0.35, DEFACEMENT: 0.3, REMOTE_CODE_EXECUTION: 0.1 } },
];

export const controlStates: ControlState[] = [
  { controlId: "CTRL-MFA", assetId: "IAM-01", coverage: 0.42, effectivenessObserved: 0.42, status: "PARTIAL", observedAt: D(2), sourceId: "SRC-IAM-01" },
  { controlId: "CTRL-PATCH", coverage: 0.65, effectivenessObserved: 0.65, status: "PARTIAL", observedAt: D(2), sourceId: "SRC-VULN-01" },
  { controlId: "CTRL-SEGMENT", coverage: 0.3, effectivenessObserved: 0.3, status: "PARTIAL", observedAt: D(5), sourceId: "SRC-CSPM-01" },
  { controlId: "CTRL-EDR", coverage: 0.7, effectivenessObserved: 0.7, status: "PARTIAL", observedAt: D(2), sourceId: "SRC-EDR-01" },
  { controlId: "CTRL-BACKUP", coverage: 0.55, effectivenessObserved: 0.55, status: "PARTIAL", observedAt: D(5), sourceId: "SRC-BACKUP-01" },
  { controlId: "CTRL-PAM", coverage: 0.4, effectivenessObserved: 0.4, status: "PARTIAL", observedAt: D(5), sourceId: "SRC-IAM-01" },
  { controlId: "CTRL-MONITOR", coverage: 0.6, effectivenessObserved: 0.6, status: "PARTIAL", observedAt: D(2), sourceId: "SRC-SIEM-01" },
];

export const financialParameters: FinancialParameter[] = [
  // Notification-only cost per record (postal/email notice + credit-monitoring
  // offer). Kept deliberately separate from, and much smaller than, the
  // regulatory penalty and incident-response line items below — otherwise a
  // flat per-record rate times hundreds of thousands of records dwarfs every
  // other loss component regardless of how severe the finding actually is.
  { parameterId: "FP-1", name: "Cost per PII record exposed", value: 150, unit: "INR/record", currency: "INR", sourceType: "BENCHMARK", sourceDescription: "Industry breach-notification-cost benchmark (regional average, financial sector).", confidence: 0.6 },
  { parameterId: "FP-2", name: "Cost per PCI record exposed", value: 250, unit: "INR/record", currency: "INR", sourceType: "BENCHMARK", sourceDescription: "Card-scheme reissuance and notification cost benchmark.", confidence: 0.6 },
  { parameterId: "FP-3", name: "Payment Processing downtime cost", value: 2_500_000, unit: "INR/hour", currency: "INR", sourceType: "COMPANY_INPUT", sourceDescription: "BIA.pdf p.18", confidence: 0.9 },
  { parameterId: "FP-4", name: "Regulatory penalty benchmark — critical incident", value: 50_000_000, unit: "INR", currency: "INR", sourceType: "BENCHMARK", sourceDescription: "RBI/SEBI enforcement action benchmark, financial-sector incidents 2023-2025.", confidence: 0.5 },
  { parameterId: "FP-5", name: "Base incident response cost (critical)", value: 2_000_000, unit: "INR", currency: "INR", sourceType: "ASSUMPTION", sourceDescription: "Internal IR retainer + war-room cost assumption.", confidence: 0.55 },
];

export const complianceFrameworks: ComplianceFramework[] = [
  { frameworkId: "FRM-ISO27001", code: "ISO_27001", name: "ISO/IEC 27001", applicable: true },
  { frameworkId: "FRM-NIST", code: "NIST_CSF", name: "NIST Cybersecurity Framework", applicable: true },
  { frameworkId: "FRM-CIS", code: "CIS", name: "CIS Controls", applicable: true },
  { frameworkId: "FRM-RBI", code: "RBI_CSF", name: "RBI Cyber Security Framework", applicable: true },
  { frameworkId: "FRM-SEBI", code: "SEBI_CSCRF", name: "SEBI Cybersecurity and Cyber Resilience Framework", applicable: true },
];

export const complianceRequirements: ComplianceRequirement[] = [
  { requirementId: "NIST-PR.AC-7", frameworkId: "FRM-NIST", reference: "PR.AC-7", description: "Users, devices, and other assets are authenticated commensurate with the risk of the transaction.", status: "PARTIAL", evidenceIds: ["EV-IAM-POLICY", "EV-MFA-COVERAGE"], relatedControlIds: ["CTRL-MFA", "CTRL-PAM"], lastAssessedAt: D(20), mappingVersion: "mapping-v1" },
  { requirementId: "NIST-ID.RA-1", frameworkId: "FRM-NIST", reference: "ID.RA-1", description: "Asset vulnerabilities are identified and documented.", status: "COMPLIANT", evidenceIds: ["EV-VULN-SCAN"], relatedControlIds: ["CTRL-PATCH"], lastAssessedAt: D(2), mappingVersion: "mapping-v1" },
  { requirementId: "ISO-A.8.9", frameworkId: "FRM-ISO27001", reference: "A.8.9", description: "Configuration management for information processing facilities.", status: "PARTIAL", evidenceIds: ["EV-CSPM-CONFIG"], relatedControlIds: ["CTRL-SEGMENT"], lastAssessedAt: D(20), mappingVersion: "mapping-v1" },
  { requirementId: "ISO-A.5.23", frameworkId: "FRM-ISO27001", reference: "A.5.23", description: "Information security for use of cloud services.", status: "NON_COMPLIANT", evidenceIds: ["EV-CSPM-EXPOSED"], relatedControlIds: [], lastAssessedAt: D(6), mappingVersion: "mapping-v1" },
  { requirementId: "CIS-4", frameworkId: "FRM-CIS", reference: "CIS Control 4", description: "Secure configuration of enterprise assets and software.", status: "PARTIAL", evidenceIds: ["EV-CSPM-CONFIG"], relatedControlIds: ["CTRL-SEGMENT", "CTRL-MONITOR"], lastAssessedAt: D(20), mappingVersion: "mapping-v1" },
  { requirementId: "CIS-6", frameworkId: "FRM-CIS", reference: "CIS Control 6", description: "Access control management.", status: "PARTIAL", evidenceIds: ["EV-MFA-COVERAGE"], relatedControlIds: ["CTRL-MFA"], lastAssessedAt: D(20), mappingVersion: "mapping-v1" },
  { requirementId: "RBI-CSF-3.2", frameworkId: "FRM-RBI", reference: "Annex 3.2", description: "Application security life-cycle (ASLC) and patch management.", status: "PARTIAL", evidenceIds: ["EV-VULN-SCAN"], relatedControlIds: ["CTRL-PATCH"], lastAssessedAt: D(2), mappingVersion: "mapping-v1" },
  { requirementId: "RBI-CSF-4.1", frameworkId: "FRM-RBI", reference: "Annex 4.1", description: "Incident response and recovery readiness for critical payment systems.", status: "COMPLIANT", evidenceIds: ["EV-BACKUP-STATE"], relatedControlIds: ["CTRL-BACKUP"], lastAssessedAt: D(5), mappingVersion: "mapping-v1" },
  { requirementId: "SEBI-CSCRF-2.4", frameworkId: "FRM-SEBI", reference: "2.4", description: "Cyber resilience for trading and treasury systems.", status: "UNKNOWN", evidenceIds: [], relatedControlIds: ["CTRL-BACKUP", "CTRL-SEGMENT"], lastAssessedAt: D(45), mappingVersion: "mapping-v1" },
];

export const evidence: Evidence[] = [
  { evidenceId: "EV-IAM-POLICY", label: "IAM policy — privileged access section", documentName: "IAM_Policy.pdf", page: 12, provenanceType: "OBSERVED", confidence: 0.95, verificationStatus: "VERIFIED" },
  { evidenceId: "EV-MFA-COVERAGE", label: "MFA coverage telemetry (42% of privileged accounts)", provenanceType: "OBSERVED", confidence: 0.97, verificationStatus: "VERIFIED" },
  { evidenceId: "EV-VULN-SCAN", label: "Latest vulnerability scan export", documentName: "vuln_scan_2026-09-25.csv", provenanceType: "OBSERVED", confidence: 0.98, verificationStatus: "VERIFIED" },
  { evidenceId: "EV-CSPM-CONFIG", label: "Cloud configuration posture snapshot", provenanceType: "OBSERVED", confidence: 0.9, verificationStatus: "VERIFIED" },
  { evidenceId: "EV-CSPM-EXPOSED", label: "Public object storage exposure alert", provenanceType: "OBSERVED", confidence: 0.96, verificationStatus: "VERIFIED" },
  { evidenceId: "EV-BACKUP-STATE", label: "Immutable backup coverage report", documentName: "DR_BCP.pdf", page: 40, provenanceType: "OBSERVED", confidence: 0.85, verificationStatus: "VERIFIED" },
  { evidenceId: "EV-BIA-DOWNTIME", label: "Payment Processing downtime cost", documentName: "BIA.pdf", page: 18, provenanceType: "OBSERVED", confidence: 0.9, verificationStatus: "VERIFIED" },
];

export const documents: DocumentRecord[] = [
  { documentId: "DOC-101", filename: "Company_Profile.pdf", documentType: "ORGANIZATION_PROFILE", version: "1", uploadedAt: D(60), chunks: 18, entitiesExtracted: 12, relationshipsExtracted: 6, status: "COMMITTED" },
  { documentId: "DOC-102", filename: "BIA.pdf", documentType: "BUSINESS_IMPACT_ANALYSIS", version: "2", uploadedAt: D(55), chunks: 64, entitiesExtracted: 41, relationshipsExtracted: 33, status: "COMMITTED" },
  { documentId: "DOC-103", filename: "Application_Inventory.xlsx", documentType: "APPLICATION_INVENTORY", version: "1", uploadedAt: D(52), chunks: 9, entitiesExtracted: 9, relationshipsExtracted: 14, status: "COMMITTED" },
  { documentId: "DOC-104", filename: "Network_Architecture.pdf", documentType: "ARCHITECTURE", version: "1", uploadedAt: D(48), chunks: 37, entitiesExtracted: 22, relationshipsExtracted: 28, status: "COMMITTED" },
  { documentId: "DOC-105", filename: "DR_BCP.pdf", documentType: "BUSINESS_CONTINUITY_PLAN", version: "1", uploadedAt: D(40), chunks: 52, entitiesExtracted: 19, relationshipsExtracted: 15, status: "COMMITTED" },
  { documentId: "DOC-106", filename: "IAM_Policy.pdf", documentType: "SECURITY_POLICY", version: "3", uploadedAt: D(35), chunks: 28, entitiesExtracted: 14, relationshipsExtracted: 9, status: "COMMITTED" },
  { documentId: "DOC-107", filename: "Prior_Risk_Assessment_2025.pdf", documentType: "PREVIOUS_RISK_ASSESSMENT", version: "1", uploadedAt: D(30), chunks: 45, entitiesExtracted: 20, relationshipsExtracted: 11, status: "COMMITTED" },
  { documentId: "DOC-108", filename: "Cloud_Security_Policy.pdf", documentType: "SECURITY_POLICY", version: "1", uploadedAt: D(3), chunks: 22, entitiesExtracted: 10, relationshipsExtracted: 5, status: "REVIEWED" },
];

export const ingestionSources: IngestionSourceRecord[] = [
  { sourceId: "SRC-VULN-01", name: "Vulnerability Scanner Feed", sourceType: "VULNERABILITY_MANAGEMENT", pipeline: "TELEMETRY", schedule: "6-hourly", enabled: true, lastSuccessfulRun: D(0), stalenessState: "FRESH" },
  { sourceId: "SRC-SIEM-01", name: "SIEM Alert Export", sourceType: "SIEM", pipeline: "TELEMETRY", schedule: "hourly", enabled: true, lastSuccessfulRun: D(0), stalenessState: "FRESH" },
  { sourceId: "SRC-IAM-01", name: "IAM / Directory Feed", sourceType: "IAM", pipeline: "TELEMETRY", schedule: "daily", enabled: true, lastSuccessfulRun: D(2), stalenessState: "AGING" },
  { sourceId: "SRC-EDR-01", name: "EDR Console Export", sourceType: "EDR", pipeline: "TELEMETRY", schedule: "6-hourly", enabled: true, lastSuccessfulRun: D(2), stalenessState: "AGING" },
  { sourceId: "SRC-CSPM-01", name: "Cloud Posture Scanner", sourceType: "CSPM", pipeline: "TELEMETRY", schedule: "daily", enabled: true, lastSuccessfulRun: D(5), stalenessState: "STALE" },
  { sourceId: "SRC-BACKUP-01", name: "Backup Platform Status", sourceType: "ASSET_INVENTORY", pipeline: "TELEMETRY", schedule: "daily", enabled: true, lastSuccessfulRun: D(5), stalenessState: "STALE" },
  { sourceId: "SRC-TI-01", name: "Threat Intelligence Feed", sourceType: "THREAT_INTELLIGENCE", pipeline: "TELEMETRY", schedule: "hourly", enabled: false, stalenessState: "DISABLED" },
];

export const ingestionJobs: IngestionJobRecord[] = [
  { jobId: "JOB-9001", pipeline: "TELEMETRY", sourceOrDocument: "SRC-VULN-01", trigger: "SCHEDULED", startedAt: D(0), completedAt: D(0), recordsSeen: 214, recordsInserted: 3, recordsUpdated: 211, recordsFailed: 0, status: "SUCCEEDED" },
  { jobId: "JOB-9000", pipeline: "TELEMETRY", sourceOrDocument: "SRC-CSPM-01", trigger: "SCHEDULED", startedAt: D(5), completedAt: D(5), recordsSeen: 58, recordsInserted: 2, recordsUpdated: 56, recordsFailed: 0, status: "SUCCEEDED" },
  { jobId: "JOB-3301", pipeline: "ORGANIZATION", sourceOrDocument: "DOC-108", trigger: "MANUAL", startedAt: D(3), completedAt: D(3), recordsSeen: 22, recordsInserted: 10, recordsUpdated: 0, recordsFailed: 0, status: "SUCCEEDED" },
];

export const reviewQueue: ReviewItem[] = [
  { itemId: "REV-1", kind: "RELATIONSHIP", summary: "Corporate Portal DEPENDS_ON Core Banking System (inferred from Network_Architecture.pdf)", provenanceType: "INFERRED", confidence: 0.87, sourceChunk: "Network_Architecture.pdf p.9", status: "UNREVIEWED" },
  { itemId: "REV-2", kind: "CONFLICT", summary: "Payment Processing downtime cost: ₹25L/hour (BIA.pdf p.18) vs ₹18L/hour (Prior_Risk_Assessment_2025.pdf p.6)", provenanceType: "OBSERVED", confidence: 0.5, sourceChunk: "BIA.pdf p.18 / Prior_Risk_Assessment_2025.pdf p.6", status: "NEEDS_REVIEW" },
  { itemId: "REV-3", kind: "FACT", summary: "Trading Platform RTO = 30 minutes (inferred from DR_BCP.pdf narrative, not in a table)", provenanceType: "INFERRED", confidence: 0.68, sourceChunk: "DR_BCP.pdf p.22", status: "UNREVIEWED" },
  { itemId: "REV-4", kind: "UNRESOLVED_ENTITY", summary: "Telemetry asset reference \"corp-portal-vm2\" could not be resolved to an existing asset with high confidence.", provenanceType: "OBSERVED", confidence: 0.61, sourceChunk: "SRC-CSPM-01 raw record", status: "NEEDS_REVIEW" },
];

export const auditSeed: AuditRecord[] = [
  { auditRecordId: "AUD-1", eventType: "DOCUMENT_INGESTED", actorId: "admin@nexabank.example", actorRole: "ADMIN", occurredAt: D(3), targetType: "Document", targetId: "DOC-108", details: "Cloud_Security_Policy.pdf committed after review." },
  { auditRecordId: "AUD-2", eventType: "FINDING_STATUS_CHANGED", actorId: "system", actorRole: "SYSTEM", occurredAt: D(9), targetType: "VulnerabilityFinding", targetId: "F-1003", details: "status OPEN -> ACKNOWLEDGED" },
  { auditRecordId: "AUD-3", eventType: "FINDING_STATUS_CHANGED", actorId: "system", actorRole: "SYSTEM", occurredAt: D(31), targetType: "VulnerabilityFinding", targetId: "F-1007", details: "status PATCHING -> RESOLVED" },
  { auditRecordId: "AUD-4", eventType: "RISK_ASSESSMENT_CREATED", actorId: "system", actorRole: "SYSTEM", occurredAt: D(0), targetType: "RiskAssessment", targetId: "RA-ORG", details: "Scheduled enterprise recalculation." },
];

export const orgVersion = "organization-model-v1.0.0";
export const riskModelVersion = "risk-v1.0.0";
export const assumptionsVersion = "assumptions-v1.0.0";
export const mappingVersion = "mapping-v1";
