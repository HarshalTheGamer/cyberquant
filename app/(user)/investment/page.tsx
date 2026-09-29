import { investmentCurve, optimizeForBudget } from "../../../server/optimization/optimizer";
import { InvestmentOptimizer } from "../../../components/optimizer/InvestmentOptimizer";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function InvestmentPage() {
  const curve = investmentCurve();
  const maxBudget = curve[curve.length - 1]?.budget ?? 10_000_000;
  const initial = optimizeForBudget(Math.round(maxBudget / 2));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Investment Optimizer" description="Budget-constrained control selection that maximizes modeled enterprise risk reduction." />
      <InvestmentOptimizer curve={curve} initial={initial} maxBudget={maxBudget} />
    </div>
  );
}
