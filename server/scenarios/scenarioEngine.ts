// What-if simulation per CyberQuant_SDD_Spec/08_scenarios_optimization/SCENARIO_OPTIMIZATION_SPEC.md.
// Scenarios always operate on a cloned/derived calculation — they never write to
// current state. Saving a scenario (scenarioStore.ts) only persists the inputs
// and a result summary, never a live risk snapshot.

import { securityControls } from "../data/dataset";
import { controlBaselineFor } from "../data/graph";
import { assessOrganization } from "../risk/readModel";
import { effectiveCoverage, type ControlChangeSet } from "../risk/riskEngine";

export type { ControlChangeSet } from "../risk/riskEngine";

export interface ScenarioResult {
  currentEal: number;
  scenarioEal: number;
  riskReduction: number;
  reductionPercent: number;
  investment: number;
  netBenefit: number;
  rosi: number;
  currentVar95: number;
  scenarioVar95: number;
  assumptionsVersion: string;
}

export function investmentFor(changeSet: ControlChangeSet): number {
  const controlIds = new Set<string>([
    ...(changeSet.enabledControls ?? []),
    ...(changeSet.patchCoverage != null ? ["CTRL-PATCH"] : []),
    ...(changeSet.edrCoverage != null ? ["CTRL-EDR"] : []),
  ]);
  let total = 0;
  for (const controlId of controlIds) {
    const control = securityControls.find((c) => c.controlId === controlId);
    if (!control) continue;
    const baseline = controlBaselineFor(controlId)?.coverage ?? 0;
    const target = effectiveCoverage(controlId, undefined, changeSet);
    total += control.implementationCost * Math.max(0, target - baseline);
  }
  return Math.round(total);
}

export function simulateScenario(changeSet: ControlChangeSet): ScenarioResult {
  const current = assessOrganization();
  const scenario = assessOrganization(changeSet);
  const investment = investmentFor(changeSet);
  const riskReduction = current.eal - scenario.eal;
  const reductionPercent = current.eal > 0 ? (riskReduction / current.eal) * 100 : 0;
  const netBenefit = riskReduction - investment;
  const rosi = investment > 0 ? riskReduction / investment : 0;

  return {
    currentEal: current.eal,
    scenarioEal: scenario.eal,
    riskReduction,
    reductionPercent,
    investment,
    netBenefit,
    rosi,
    currentVar95: current.var95,
    scenarioVar95: scenario.var95,
    assumptionsVersion: current.assumptionsVersion,
  };
}
