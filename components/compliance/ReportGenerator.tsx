"use client";

import { Fragment, useState } from "react";
import { FileCheck2, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import clsx from "clsx";
import { ComplianceStatusBadge } from "../ui/Badges";
import { Switch } from "../ui/Switch";
import type { ComplianceReport } from "../../server/compliance/reportService";

const REPORT_TYPES = ["EXECUTIVE_SUMMARY", "FRAMEWORK_GAP_REPORT", "EVIDENCE_REPORT", "RISK_LINKED_COMPLIANCE", "AUDIT_ASSESSMENT_SNAPSHOT"];

export function ReportGenerator({ frameworks, initialReports }: { frameworks: string[]; initialReports: ComplianceReport[] }) {
  const [framework, setFramework] = useState(frameworks[0] ?? "");
  const [reportType, setReportType] = useState(REPORT_TYPES[3]);
  const [includeEvidence, setIncludeEvidence] = useState(true);
  const [reports, setReports] = useState(initialReports);
  const [generating, setGenerating] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  async function generate() {
    setGenerating(true);
    try {
      const res = await fetch("/api/compliance/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ framework, reportType, includeEvidence }),
      });
      if (!res.ok) throw new Error();
      const report = await res.json();
      setReports((prev) => [report, ...prev]);
      toast.success(`${reportType.replace(/_/g, " ")} generated for ${framework}`);
    } catch {
      toast.error("Report generation failed.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="card flex flex-wrap items-end gap-3 p-5">
        <div>
          <label className="mb-1 block text-xs text-textSecondary">Framework</label>
          <select value={framework} onChange={(e) => setFramework(e.target.value)} className="rounded-lg border border-border bg-bg2 px-3 py-2 text-sm text-textPrimary focus:border-accent focus:outline-none">
            {frameworks.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-textSecondary">Report type</label>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="rounded-lg border border-border bg-bg2 px-3 py-2 text-sm text-textPrimary focus:border-accent focus:outline-none">
            {REPORT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-bg2 px-3 py-2 text-sm text-textSecondary">
          Include evidence
          <Switch checked={includeEvidence} onChange={setIncludeEvidence} />
        </div>
        <button onClick={generate} disabled={generating} className="ml-auto flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg0 disabled:opacity-50">
          <FileCheck2 size={15} /> {generating ? "Generating…" : "Generate Report"}
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="px-4 py-3">Report</th>
              <th className="px-4 py-3">Framework</th>
              <th className="px-4 py-3">Generated</th>
              <th className="px-4 py-3">Requirements</th>
              <th className="px-4 py-3">Integrity hash</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {reports.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-textSecondary">
                  No reports generated yet.
                </td>
              </tr>
            )}
            {reports.map((r) => {
              const isOpen = expandedId === r.reportId;
              return (
                <Fragment key={r.reportId}>
                  <tr
                    onClick={() => setExpandedId(isOpen ? null : r.reportId)}
                    className="cursor-pointer border-b border-border/60 transition-colors hover:bg-bg2 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-textPrimary">{r.reportId}</div>
                      <div className="text-xs text-textSecondary">{r.reportType.replace(/_/g, " ")}</div>
                    </td>
                    <td className="px-4 py-3 text-textSecondary">{r.framework}</td>
                    <td className="px-4 py-3 text-textSecondary">{new Date(r.createdAt).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 text-textSecondary">{r.requirements.length}</td>
                    <td className="px-4 py-3 font-mono text-xs text-textSecondary">{r.payloadHash.slice(0, 22)}…</td>
                    <td className="px-4 py-3 text-right">
                      <ChevronDown size={14} className={clsx("inline text-textSecondary transition-transform", isOpen && "rotate-180")} />
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-border/60 bg-bg2/40 last:border-0">
                      <td colSpan={6} className="px-4 py-4">
                        {r.requirements.length === 0 ? (
                          <p className="text-xs text-textSecondary">No requirements mapped to this framework yet.</p>
                        ) : (
                          <div className="flex flex-col gap-2">
                            {r.requirements.map((req) => (
                              <div key={req.requirementId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-bg1 px-3 py-2 text-xs">
                                <div>
                                  <div className="font-medium text-textPrimary">{req.reference} — {req.description}</div>
                                  <div className="mt-0.5 text-textSecondary">
                                    {req.evidenceCount} evidence item{req.evidenceCount === 1 ? "" : "s"}
                                    {req.relatedControls.length > 0 && <> · {req.relatedControls.join(", ")}</>}
                                  </div>
                                </div>
                                <ComplianceStatusBadge status={req.status} />
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
