"use client";

import { useState } from "react";
import { PlugZap, Play } from "lucide-react";
import { toast } from "sonner";
import { TagBadge } from "../ui/Badges";
import type { IngestionSourceRecord } from "../../server/data/types";

const STALENESS_TONE: Record<string, "success" | "warning" | "critical" | "neutral"> = {
  FRESH: "success",
  AGING: "warning",
  STALE: "critical",
  ERROR: "critical",
  DISABLED: "neutral",
};

export function SourcesManager({ initialSources }: { initialSources: IngestionSourceRecord[] }) {
  const [sources, setSources] = useState(initialSources);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function test(sourceId: string) {
    setBusyId(sourceId);
    try {
      const res = await fetch("/api/admin/sources/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.result === "OK") {
        toast.success(`${sourceId}: connection OK`, { description: `${data.latencyMs}ms` });
      } else {
        toast.error(`${sourceId}: ${data.result}`, { description: `${data.latencyMs}ms` });
      }
    } catch {
      toast.error(`${sourceId}: test failed`);
    } finally {
      setBusyId(null);
    }
  }

  async function run(sourceId: string) {
    setBusyId(sourceId);
    try {
      const runRes = await fetch("/api/admin/sources/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId }),
      });
      if (!runRes.ok) throw new Error();
      const res = await fetch("/api/admin/sources");
      const data = await res.json();
      setSources(data.sources);
      toast.success(`${sourceId}: run completed`);
    } catch {
      toast.error(`${sourceId}: run failed`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">Last success</th>
              <th className="px-4 py-3">Freshness</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.sourceId} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3 font-medium text-textPrimary">{s.name}</td>
                <td className="px-4 py-3 text-textSecondary">{s.sourceType.replace(/_/g, " ")}</td>
                <td className="px-4 py-3 text-textSecondary">{s.schedule}</td>
                <td className="px-4 py-3 text-textSecondary">{s.lastSuccessfulRun ? new Date(s.lastSuccessfulRun).toLocaleString("en-IN") : "—"}</td>
                <td className="px-4 py-3">
                  <TagBadge tone={STALENESS_TONE[s.stalenessState] ?? "neutral"}>{s.stalenessState}</TagBadge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-3">
                    <button onClick={() => test(s.sourceId)} disabled={busyId === s.sourceId} className="flex items-center gap-1 text-xs font-medium text-textSecondary hover:text-textPrimary disabled:opacity-50">
                      <PlugZap size={13} /> Test
                    </button>
                    <button onClick={() => run(s.sourceId)} disabled={busyId === s.sourceId || !s.enabled} className="flex items-center gap-1 text-xs font-medium text-accent hover:underline disabled:opacity-50">
                      <Play size={13} /> Run now
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
