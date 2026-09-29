"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Wallet } from "lucide-react";
import { InvestmentCurve } from "./InvestmentCurve";
import { AnimatedNumber } from "../ui/AnimatedNumber";
import { formatINR } from "../../lib/format";
import type { CurvePoint, OptimizationResult } from "../../server/optimization/optimizer";

export function InvestmentOptimizer({ curve, initial, maxBudget }: { curve: CurvePoint[]; initial: OptimizationResult; maxBudget: number }) {
  const [budget, setBudget] = useState(initial.budget || Math.round(maxBudget / 2));
  const [result, setResult] = useState<OptimizationResult>(initial);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timeout = setTimeout(() => {
      fetch("/api/optimization/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ budget }),
      })
        .then((r) => r.json())
        .then((data) => !cancelled && setResult(data))
        .finally(() => !cancelled && setLoading(false));
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [budget]);

  const budgetPercent = maxBudget > 0 ? (budget / maxBudget) * 100 : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="card relative overflow-hidden p-5">
        <div className="pointer-events-none absolute inset-0 bg-radial-fade opacity-30" />
        <div className="relative mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-textPrimary">
            <Wallet size={15} className="text-accent" /> Security budget
          </h2>
          <span className="font-mono text-xl font-bold tabular-nums text-textPrimary">{formatINR(budget)}</span>
        </div>
        <input type="range" min={0} max={maxBudget} step={100000} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="relative w-full text-accent" />
        <div className="mt-1.5 flex justify-between text-xs text-textMuted">
          <span>₹0</span>
          <span>{budgetPercent.toFixed(0)}% of full control portfolio cost</span>
          <span>{formatINR(maxBudget)}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-textPrimary">Investment vs. risk-reduction curve</h2>
            <AnimatePresence>
              {loading && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-textSecondary">
                  Recalculating…
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <InvestmentCurve points={curve} currentBudget={budget} currentReduction={result.riskReduction} />
        </div>

        <div className="card flex flex-col gap-3 p-5">
          <h2 className="text-sm font-semibold text-textPrimary">Optimal outcome</h2>
          <Metric label="Total cost" value={formatINR(result.totalCost)} />
          <Metric label="Remaining budget" value={formatINR(result.remainingBudget)} />
          <div className="flex items-center justify-between text-sm">
            <span className="text-textSecondary">Risk reduction</span>
            <span className="font-mono font-semibold text-success">
              <AnimatedNumber value={result.riskReduction} format="inr" duration={0.6} />
            </span>
          </div>
          <Metric label="ROSI" value={`${result.rosi.toFixed(2)}x`} tone="accent" />
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Selected controls ({result.selectedControls.length})</h2>
        {result.selectedControls.length === 0 ? (
          <p className="text-sm text-textSecondary">No controls fit within this budget.</p>
        ) : (
          <div className="flex flex-col divide-y divide-border">
            {result.selectedControls.map((c, i) => (
              <motion.div
                key={c.controlId}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <span className="flex items-center gap-2 text-textPrimary">
                  <CheckCircle2 size={14} className="text-success" />
                  {c.name}
                </span>
                <div className="flex items-center gap-6 text-xs text-textSecondary">
                  <span>Cost {formatINR(c.cost)}</span>
                  <span className="font-medium text-success">Marginal reduction {formatINR(c.riskReduction)}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: "success" | "accent" }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-textSecondary">{label}</span>
      <span className={tone === "success" ? "font-semibold text-success" : tone === "accent" ? "font-semibold text-accent" : "font-semibold text-textPrimary"}>{value}</span>
    </div>
  );
}
