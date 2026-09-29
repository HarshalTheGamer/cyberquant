import crypto from "node:crypto";
import { getSingleton } from "../../lib/singleton";
import type { ControlChangeSet } from "../risk/riskEngine";
import { simulateScenario } from "./scenarioEngine";

export interface SavedScenario {
  scenarioId: string;
  name: string;
  createdBy: string;
  createdAt: string;
  budget?: number;
  changeSet: ControlChangeSet;
  resultSummary: ReturnType<typeof simulateScenario>;
  inputFingerprint: string;
}

// See lib/singleton.ts — must survive Next.js dev's per-route module re-instantiation.
const savedScenarios: SavedScenario[] = getSingleton("savedScenarios", () => []);

function nextScenarioId(): string {
  const max = savedScenarios.reduce((m, s) => {
    const match = /^SCN-(\d+)$/.exec(s.scenarioId);
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, 0);
  return `SCN-${max + 1}`;
}

export function saveScenario(input: { name: string; createdBy: string; changeSet: ControlChangeSet; budget?: number }): SavedScenario {
  const resultSummary = simulateScenario(input.changeSet);
  const scenario: SavedScenario = {
    scenarioId: nextScenarioId(),
    name: input.name,
    createdBy: input.createdBy,
    createdAt: new Date().toISOString(),
    budget: input.budget,
    changeSet: input.changeSet,
    resultSummary,
    inputFingerprint: `sha256:${crypto.createHash("sha256").update(JSON.stringify(input.changeSet)).digest("hex")}`,
  };
  savedScenarios.unshift(scenario);
  return scenario;
}

export function listScenarios(): SavedScenario[] {
  return savedScenarios;
}
