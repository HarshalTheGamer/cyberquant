import {
  applications,
  assets,
  businessServices,
  businessUnits,
  controlStates,
  findings,
  securityControls,
  threatScenarios,
} from "./dataset";
import type { Application, Asset, BusinessService, BusinessUnit, VulnerabilityFinding } from "./types";

export function getAsset(assetId: string): Asset | undefined {
  return assets.find((a) => a.assetId === assetId);
}

export function getApplication(applicationId: string): Application | undefined {
  return applications.find((a) => a.applicationId === applicationId);
}

export function getService(serviceId: string): BusinessService | undefined {
  return businessServices.find((s) => s.serviceId === serviceId);
}

export function getBusinessUnit(businessUnitId: string): BusinessUnit | undefined {
  return businessUnits.find((b) => b.businessUnitId === businessUnitId);
}

export function getFinding(findingId: string): VulnerabilityFinding | undefined {
  return findings.find((f) => f.findingId === findingId);
}

export function getThreatScenariosForFinding(findingId: string) {
  return threatScenarios.filter((t) => t.findingId === findingId);
}

export interface FindingChain {
  finding: VulnerabilityFinding;
  asset: Asset;
  application: Application;
  service: BusinessService;
  businessUnit: BusinessUnit;
  threatScenarios: ReturnType<typeof getThreatScenariosForFinding>;
  affectedServices: BusinessService[];
}

export function resolveChain(findingId: string): FindingChain | undefined {
  const finding = getFinding(findingId);
  if (!finding) return undefined;
  const asset = getAsset(finding.assetId);
  if (!asset) return undefined;
  const application = getApplication(asset.applicationId);
  if (!application) return undefined;
  const service = getService(application.serviceId);
  if (!service) return undefined;
  const businessUnit = getBusinessUnit(service.businessUnitId);
  if (!businessUnit) return undefined;
  const scenarios = getThreatScenariosForFinding(findingId);
  const affectedServiceIds = new Set<string>([service.serviceId]);
  for (const ts of scenarios) for (const sid of ts.affectedServiceIds) affectedServiceIds.add(sid);
  const affectedServices = [...affectedServiceIds].map(getService).filter(Boolean) as BusinessService[];
  return { finding, asset, application, service, businessUnit, threatScenarios: scenarios, affectedServices };
}

export function isCurrentFinding(f: VulnerabilityFinding): boolean {
  return f.status !== "RESOLVED";
}

export function currentFindings(): VulnerabilityFinding[] {
  return findings.filter(isCurrentFinding);
}

export function findingsForAsset(assetId: string): VulnerabilityFinding[] {
  return findings.filter((f) => f.assetId === assetId);
}

export function findingsForService(serviceId: string): VulnerabilityFinding[] {
  return currentFindings().filter((f) => {
    const chain = resolveChain(f.findingId);
    return chain?.affectedServices.some((s) => s.serviceId === serviceId);
  });
}

export function findingsForBusinessUnit(businessUnitId: string): VulnerabilityFinding[] {
  return currentFindings().filter((f) => {
    const chain = resolveChain(f.findingId);
    return chain?.affectedServices.some((s) => s.businessUnitId === businessUnitId);
  });
}

export function controlStateFor(controlId: string, assetId?: string) {
  return (
    controlStates.find((c) => c.controlId === controlId && c.assetId === assetId) ??
    controlStates.find((c) => c.controlId === controlId && !c.assetId)
  );
}

// Org-level baseline for display and cost: some controls (e.g. privileged MFA) are
// only reported by one source system, so fall back to that asset-scoped observation.
export function controlBaselineFor(controlId: string) {
  return controlStateFor(controlId) ?? controlStates.find((c) => c.controlId === controlId);
}

export function getControl(controlId: string) {
  return securityControls.find((c) => c.controlId === controlId);
}
