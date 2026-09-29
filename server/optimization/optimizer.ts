// Budget-constrained investment optimization per SCENARIO_OPTIMIZATION_SPEC.md.
// The candidate control set is small (7 controls -> 128 combinations), so exact
// enumeration is used instead of an approximate/heuristic solver, keeping the
// result deterministic and reproducible as the spec requires.

import { securityControls } from "../data/dataset";
import { currentFindings, controlBaselineFor } from "../data/graph";
import { assessScope, effectiveCoverage } from "../risk/riskEngine";
import { investmentFor } from "../scenarios/scenarioEngine";
import type { ControlChangeSet } from "../risk/riskEngine";

const CONTROL_IDS = securityControls.map((c) => c.controlId);

function ealFor(changeSet: ControlChangeSet): number {
  return assessScope("ORGANIZATION", "ORG-NEXABANK", currentFindings(), { changeSet, iterations: 1 }).eal;
}

interface Subset {
  controlIds: string[];
  investment: number;
  eal: number;
}

function enumerateSubsets(): Subset[] {
  const n = CONTROL_IDS.length;
  const subsets: Subset[] = [];
  for (let mask = 0; mask < 1 << n; mask++) {
    const controlIds = CONTROL_IDS.filter((_, i) => mask & (1 << i));
    const changeSet: ControlChangeSet = { enabledControls: controlIds };
    subsets.push({ controlIds, investment: investmentFor(changeSet), eal: ealFor(changeSet) });
  }
  return subsets;
}

// Cached once per process — the dataset and control costs are static for the demo.
let cachedSubsets: Subset[] | null = null;
function getSubsets(): Subset[] {
  if (!cachedSubsets) cachedSubsets = enumerateSubsets();
  return cachedSubsets;
}

export interface SelectedControl {
  controlId: string;
  name: string;
  cost: number;
  riskReduction: number;
}

export interface OptimizationResult {
  budget: number;
  selectedControls: SelectedControl[];
  totalCost: number;
  riskReduction: number;
  remainingBudget: number;
  rosi: number;
}

export function optimizeForBudget(budget: number): OptimizationResult {
  const baselineEal = ealFor({});
  const subsets = getSubsets().filter((s) => s.investment <= budget);
  let best = subsets[0] ?? { controlIds: [], investment: 0, eal: baselineEal };
  for (const s of subsets) {
    const reduction = baselineEal - s.eal;
    const bestReduction = baselineEal - best.eal;
    if (reduction > bestReduction || (reduction === bestReduction && s.investment < best.investment)) {
      best = s;
    }
  }

  const winningEal = best.eal;
  const totalRiskReduction = baselineEal - winningEal;

  const selectedControls: SelectedControl[] = best.controlIds.map((controlId) => {
    const control = securityControls.find((c) => c.controlId === controlId)!;
    const without = best.controlIds.filter((id) => id !== controlId);
    const ealWithout = ealFor({ enabledControls: without });
    const marginalReduction = ealWithout - winningEal;
    // Incremental cost, not sticker price: a control already partially deployed
    // only costs the remaining coverage gap (same formula as investmentFor),
    // so individual costs sum exactly to totalCost below.
    const baseline = controlBaselineFor(controlId)?.coverage ?? 0;
    const target = effectiveCoverage(controlId, undefined, { enabledControls: best.controlIds });
    const incrementalCost = Math.round(control.implementationCost * Math.max(0, target - baseline));
    return { controlId, name: control.name, cost: incrementalCost, riskReduction: Math.round(marginalReduction) };
  });

  const totalCost = best.investment;
  return {
    budget,
    selectedControls,
    totalCost,
    riskReduction: Math.round(totalRiskReduction),
    remainingBudget: budget - totalCost,
    rosi: totalCost > 0 ? totalRiskReduction / totalCost : 0,
  };
}

export interface CurvePoint {
  budget: number;
  riskReduction: number;
}

export function investmentCurve(stepCount = 12): CurvePoint[] {
  const totalCost = securityControls.reduce((s, c) => s + c.implementationCost, 0);
  const step = Math.ceil(totalCost / (stepCount - 1) / 100_000) * 100_000;
  const points: CurvePoint[] = [];
  for (let i = 0; i < stepCount; i++) {
    const budget = i * step;
    points.push({ budget, riskReduction: Math.round(optimizeForBudget(budget).riskReduction) });
  }
  return points;
}
