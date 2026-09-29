import { securityControls } from "../../../server/data/dataset";
import { controlBaselineFor } from "../../../server/data/graph";
import { simulateScenario } from "../../../server/scenarios/scenarioEngine";
import { ScenarioSimulator } from "../../../components/scenarios/ScenarioSimulator";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function ScenariosPage({ searchParams }: { searchParams: { findingId?: string } }) {
  const baseline = simulateScenario({});
  const controls = securityControls.map((c) => ({
    controlId: c.controlId,
    name: c.name,
    implementationCost: c.implementationCost,
    baselineCoverage: controlBaselineFor(c.controlId)?.coverage ?? 0,
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Scenario Simulator" description="Toggle controls and see modeled financial risk change instantly. Nothing here changes live data unless you save it." />
      <ScenarioSimulator controls={controls} baseline={baseline} initialFindingHint={searchParams.findingId} />
    </div>
  );
}
