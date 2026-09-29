"use client";

import { useEffect, useMemo, useState } from "react";
import { Save, RotateCcw, TrendingDown, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { formatINR } from "../../lib/format";
import { Switch } from "../ui/Switch";
import { AnimatedNumber } from "../ui/AnimatedNumber";
import type { ScenarioResult } from "../../server/scenarios/scenarioEngine";

interface ControlInfo {
  controlId: string;
  name: string;
  implementationCost: number;
  baselineCoverage: number;
}

const TOGGLE_CONTROLS = ["CTRL-MFA", "CTRL-SEGMENT", "CTRL-BACKUP", "CTRL-PAM", "CTRL-MONITOR"];

export function ScenarioSimulator({ controls, baseline, initialFindingHint }: { controls: ControlInfo[]; baseline: ScenarioResult; initialFindingHint?: string }) {
  const [enabled, setEnabled] = useState<Set<string>>(new Set());
  const patchControl = controls.find((c) => c.controlId === "CTRL-PATCH");
  const edrControl = controls.find((c) => c.controlId === "CTRL-EDR");
  const [patchCoverage, setPatchCoverage] = useState(patchControl?.baselineCoverage ?? 0.65);
  const [edrCoverage, setEdrCoverage] = useState(edrControl?.baselineCoverage ?? 0.7);
  const [delayDays, setDelayDays] = useState(0);
  const [result, setResult] = useState<ScenarioResult>(baseline);
  const [loading, setLoading] = useState(false);
  const [scenarioName, setScenarioName] = useState("");
  const [saving, setSaving] = useState(false);

  const changeSet = useMemo(
    () => ({
      enabledControls: [...enabled],
      patchCoverage,
      edrCoverage,
      remediationDelayDays: delayDays,
    }),
    [enabled, patchCoverage, edrCoverage, delayDays]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timeout = setTimeout(() => {
      fetch("/api/scenarios/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changeSet),
      })
        .then((r) => r.json())
        .then((data) => {
          if (!cancelled) setResult(data);
        })
        .finally(() => !cancelled && setLoading(false));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [changeSet]);

  function toggle(controlId: string) {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(controlId)) next.delete(controlId);
      else next.add(controlId);
      return next;
    });
  }

  function reset() {
    setEnabled(new Set());
    setPatchCoverage(patchControl?.baselineCoverage ?? 0.65);
    setEdrCoverage(edrControl?.baselineCoverage ?? 0.7);
    setDelayDays(0);
    toast("Scenario reset to current state");
  }

  async function save() {
    if (!scenarioName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/scenarios/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: scenarioName, ...changeSet }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Scenario "${scenarioName}" saved`, { description: `Risk reduction ${formatINR(result.riskReduction)}` });
      setScenarioName("");
    } catch {
      toast.error("Could not save scenario");
    } finally {
      setSaving(false);
    }
  }

  const reductionGood = result.riskReduction >= 0;
  const reductionRatio = result.currentEal > 0 ? Math.min(1, Math.max(0, result.riskReduction / result.currentEal)) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="card flex flex-col gap-5 p-5">
        <h2 className="text-sm font-semibold text-textPrimary">Controls</h2>
        {initialFindingHint && (
          <p className="-mt-3 flex items-center gap-1.5 text-xs text-accentSecondary">
            <Sparkles size={12} /> Pre-focused on finding {initialFindingHint} — toggle the control that mitigates it below.
          </p>
        )}

        <div className="flex flex-col gap-2">
          {controls
            .filter((c) => TOGGLE_CONTROLS.includes(c.controlId))
            .map((c) => (
              <label
                key={c.controlId}
                className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                  enabled.has(c.controlId) ? "border-accent/40 bg-accent/5" : "border-border bg-bg2"
                }`}
              >
                <span className="flex flex-col">
                  <span className="font-medium text-textPrimary">{c.name}</span>
                  <span className="text-xs text-textSecondary">
                    baseline {Math.round(c.baselineCoverage * 100)}% · {formatINR(c.implementationCost)} full rollout
                  </span>
                </span>
                <Switch checked={enabled.has(c.controlId)} onChange={() => toggle(c.controlId)} />
              </label>
            ))}
        </div>

        {patchControl && (
          <div>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-textSecondary">Patch coverage target</span>
              <span className="font-mono font-medium text-textPrimary">{Math.round(patchCoverage * 100)}%</span>
            </div>
            <input type="range" min={0} max={1} step={0.05} value={patchCoverage} onChange={(e) => setPatchCoverage(Number(e.target.value))} className="w-full text-accent" />
          </div>
        )}

        {edrControl && (
          <div>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-textSecondary">EDR coverage target</span>
              <span className="font-mono font-medium text-textPrimary">{Math.round(edrCoverage * 100)}%</span>
            </div>
            <input type="range" min={0} max={1} step={0.05} value={edrCoverage} onChange={(e) => setEdrCoverage(Number(e.target.value))} className="w-full text-accent" />
          </div>
        )}

        <div>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-textSecondary">Remediation delay</span>
            <span className="font-mono font-medium text-textPrimary">{delayDays} days</span>
          </div>
          <input type="range" min={0} max={180} step={5} value={delayDays} onChange={(e) => setDelayDays(Number(e.target.value))} className="w-full text-critical" />
        </div>

        <div className="mt-2 flex items-center gap-2 border-t border-border pt-4">
          <button onClick={reset} className="flex items-center gap-1.5 rounded-lg border border-border bg-bg2 px-3 py-2 text-xs font-medium text-textSecondary transition-colors hover:border-borderLight hover:text-textPrimary">
            <RotateCcw size={13} /> Reset
          </button>
          <input
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder="Scenario name to save…"
            className="flex-1 rounded-lg border border-border bg-bg2 px-3 py-2 text-xs text-textPrimary placeholder:text-textSecondary focus:border-accent focus:outline-none"
          />
          <button
            onClick={save}
            disabled={!scenarioName.trim() || saving}
            className="flex items-center gap-1.5 rounded-lg bg-accent-gradient px-3 py-2 text-xs font-semibold text-bg0 shadow-glow-accent transition-transform hover:scale-[1.03] disabled:opacity-50 disabled:hover:scale-100"
          >
            <Save size={13} /> {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div className="card relative flex flex-col gap-5 overflow-hidden p-5">
        <div className="pointer-events-none absolute inset-0 bg-radial-fade opacity-40" />
        <div className="relative flex items-center justify-between">
          <h2 className="text-sm font-semibold text-textPrimary">Live outcome</h2>
          <AnimatePresence>
            {loading && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-textSecondary">
                Recalculating…
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Before/after bar */}
        <div className="relative">
          <div className="mb-1.5 flex items-center justify-between text-xs text-textSecondary">
            <span>EAL reduction</span>
            <span className="flex items-center gap-1 font-medium text-success">
              <TrendingDown size={12} />
              {result.reductionPercent.toFixed(1)}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-bg2">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-critical to-warning"
              initial={false}
              animate={{ width: `${(1 - reductionRatio) * 100}%` }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>

        <div className="relative grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-textSecondary">Current EAL</div>
            <div className="font-mono text-xl font-semibold tabular-nums text-textPrimary">{formatINR(result.currentEal)}</div>
          </div>
          <div>
            <div className="text-xs text-textSecondary">Scenario EAL</div>
            <div className={`font-mono text-xl font-semibold tabular-nums ${reductionGood ? "text-success" : "text-critical"}`}>
              <AnimatedNumber value={result.scenarioEal} format="inr" duration={0.6} />
            </div>
          </div>
          <div>
            <div className="text-xs text-textSecondary">Risk reduction</div>
            <div className={`text-lg font-semibold ${reductionGood ? "text-success" : "text-critical"}`}>{formatINR(result.riskReduction)}</div>
          </div>
          <div>
            <div className="text-xs text-textSecondary">Investment</div>
            <div className="text-lg font-semibold text-textPrimary">{formatINR(result.investment)}</div>
          </div>
          <div>
            <div className="text-xs text-textSecondary">Net benefit</div>
            <div className="text-lg font-semibold text-textPrimary">{formatINR(result.netBenefit)}</div>
          </div>
          <div>
            <div className="text-xs text-textSecondary">ROSI</div>
            <div className="text-lg font-semibold text-accent">{result.rosi.toFixed(2)}x</div>
          </div>
        </div>

        <div className="relative border-t border-border pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-textSecondary">VaR95</span>
            <span className="text-textPrimary">
              {formatINR(result.currentVar95)} → <span className="font-medium">{formatINR(result.scenarioVar95)}</span>
            </span>
          </div>
        </div>

        <p className="relative text-xs text-textMuted">
          Scenario calculations run on a cloned risk state and never mutate live organization data (assumptions {result.assumptionsVersion}).
        </p>
      </div>
    </div>
  );
}
