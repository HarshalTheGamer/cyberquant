"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SeverityBadge, StatusBadge, ProvenanceBadge } from "../ui/Badges";
import { EmptyState } from "../ui/States";
import { Switch } from "../ui/Switch";
import { formatINR, formatPercent } from "../../lib/format";
import type { FindingRow } from "../../server/security/securityViewService";

const SEVERITIES = ["CRITICAL", "HIGH", "MEDIUM", "LOW"] as const;
const STATUSES = ["OPEN", "ACKNOWLEDGED", "PATCHING", "RESOLVED", "REOPENED"] as const;

export function FindingsTable({ findings }: { findings: FindingRow[] }) {
  const [severity, setSeverity] = useState<string>("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [exposedOnly, setExposedOnly] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return findings.filter((f) => {
      if (severity !== "ALL" && f.severity !== severity) return false;
      if (status !== "ALL" && f.status !== status) return false;
      if (exposedOnly && !f.internetExposed) return false;
      if (search && !`${f.title} ${f.cveIdentifier} ${f.assetName}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [findings, severity, status, exposedOnly, search]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search findings, CVE, asset…"
          className="w-64 rounded-lg border border-border bg-bg2 px-3 py-1.5 text-sm text-textPrimary placeholder:text-textSecondary focus:border-accent focus:outline-none"
        />
        <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="rounded-lg border border-border bg-bg2 px-3 py-1.5 text-sm text-textPrimary focus:border-accent focus:outline-none">
          <option value="ALL">All severities</option>
          {SEVERITIES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-border bg-bg2 px-3 py-1.5 text-sm text-textPrimary focus:border-accent focus:outline-none">
          <option value="ALL">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-bg2 px-3 py-1.5 text-sm text-textSecondary">
          Internet-exposed only
          <Switch checked={exposedOnly} onChange={setExposedOnly} />
        </div>
        <span className="ml-auto text-xs text-textSecondary">{filtered.length} of {findings.length} findings</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No findings match these filters" description="Try widening severity/status filters." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
              <tr>
                <th className="px-4 py-3">Finding</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">CVSS</th>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Probability</th>
                <th className="px-4 py-3">EAL</th>
                <th className="px-4 py-3">Provenance</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((f) => (
                <tr key={f.findingId} className="border-b border-border/60 last:border-0 hover:bg-bg2/60">
                  <td className="px-4 py-3">
                    <div className="font-medium text-textPrimary">{f.title}</div>
                    <div className="text-xs text-textSecondary">{f.cveIdentifier} · {f.findingId}{f.internetExposed && <span className="ml-2 text-warning">Internet-exposed</span>}</div>
                  </td>
                  <td className="px-4 py-3"><SeverityBadge severity={f.severity} /></td>
                  <td className="px-4 py-3 text-textPrimary">{f.cvss.toFixed(1)}</td>
                  <td className="px-4 py-3 text-textSecondary">
                    <Link href={`/assets/${f.assetId}`} className="hover:text-accent hover:underline">
                      {f.assetName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-textSecondary">{f.serviceName}</td>
                  <td className="px-4 py-3"><StatusBadge status={f.status} /></td>
                  <td className="px-4 py-3 text-textSecondary">{f.probability != null ? formatPercent(f.probability) : "—"}</td>
                  <td className="px-4 py-3 font-medium text-textPrimary">{f.eal > 0 ? formatINR(f.eal) : "—"}</td>
                  <td className="px-4 py-3"><ProvenanceBadge type={f.provenanceType as never} /></td>
                  <td className="px-4 py-3">
                    <Link href={`/impact-explorer/${f.findingId}`} className="flex items-center gap-1 text-xs font-medium text-accent hover:underline">
                      Impact <ArrowUpRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
