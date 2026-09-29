// Staged capability per PREDICTIVE_RISK_SPEC.md (ADR-009). The MVP intentionally
// does not fabricate a forecast — it reports readiness and what is still needed.

export interface PredictiveStatus {
  status: "NOT_READY";
  reason: "INSUFFICIENT_DATA_OR_MODEL_NOT_CONFIGURED";
  historicalSnapshots: number;
  requiredSignals: string[];
  lastCalculatedAt: string | null;
}

export function getPredictiveStatus(): PredictiveStatus {
  return {
    status: "NOT_READY",
    reason: "INSUFFICIENT_DATA_OR_MODEL_NOT_CONFIGURED",
    historicalSnapshots: 0,
    requiredSignals: [
      "risk snapshots",
      "vulnerability/finding trends",
      "threat-intelligence activity",
      "control posture/coverage trends",
    ],
    lastCalculatedAt: null,
  };
}
