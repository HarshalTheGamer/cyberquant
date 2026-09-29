import crypto from "node:crypto";
import { getSingleton } from "../../lib/singleton";
import { orgVersion, riskModelVersion } from "../data/dataset";
import { listFrameworkSummaries, getFrameworkDetail, mappingVersion, type RequirementDetail } from "./complianceService";

export interface ComplianceReport {
  reportId: string;
  framework: string;
  reportType: string;
  createdAt: string;
  organizationModelVersion: string;
  riskModelVersion: string;
  mappingVersion: string;
  payloadHash: string;
  requirements: RequirementDetail[];
}

// See lib/singleton.ts — must survive Next.js dev's per-route module re-instantiation.
const reports: ComplianceReport[] = getSingleton("complianceReports", () => []);

function nextReportId(): string {
  const max = reports.reduce((m, r) => {
    const match = /^RPT-(\d+)$/.exec(r.reportId);
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, 0);
  return `RPT-${String(max + 1).padStart(4, "0")}`;
}

export function generateReport(input: { framework: string; reportType: string; includeEvidence?: boolean }): ComplianceReport {
  const detail = getFrameworkDetail(input.framework) ?? { framework: input.framework, requirements: [] as RequirementDetail[] };
  const payload = { framework: input.framework, reportType: input.reportType, requirements: detail.requirements };
  const payloadHash = `sha256:${crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex")}`;
  const report: ComplianceReport = {
    reportId: nextReportId(),
    framework: input.framework,
    reportType: input.reportType,
    createdAt: new Date().toISOString(),
    organizationModelVersion: orgVersion,
    riskModelVersion,
    mappingVersion,
    payloadHash,
    requirements: detail.requirements,
  };
  reports.unshift(report);
  return report;
}

export function listReports(): ComplianceReport[] {
  return reports;
}

export function getReport(reportId: string): ComplianceReport | undefined {
  return reports.find((r) => r.reportId === reportId);
}

export { listFrameworkSummaries };
