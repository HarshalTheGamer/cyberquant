import Link from "next/link";
import { Globe } from "lucide-react";
import { getAssetsView } from "../../../server/security/securityViewService";
import { formatINR } from "../../../lib/format";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function AssetsPage() {
  const assets = getAssetsView();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Assets" description="Drill into any asset for its risk drivers and open findings." />
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="px-4 py-3">Asset</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Criticality</th>
              <th className="px-4 py-3">Open findings</th>
              <th className="px-4 py-3">Risk score</th>
              <th className="px-4 py-3">EAL</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.assetId} className="border-b border-border/60 last:border-0 hover:bg-bg2/60">
                <td className="px-4 py-3">
                  <Link href={`/assets/${a.assetId}`} className="font-medium text-textPrimary hover:text-accent hover:underline">
                    {a.canonicalName}
                  </Link>
                  <div className="flex items-center gap-1 text-xs text-textSecondary">
                    {a.assetId}
                    {a.internetExposed && (
                      <span className="ml-1 flex items-center gap-0.5 text-warning">
                        <Globe size={11} /> exposed
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-textSecondary">{a.type}</td>
                <td className="px-4 py-3 text-textSecondary">{Math.round(a.criticality * 100)}%</td>
                <td className="px-4 py-3 text-textSecondary">{a.openFindings}</td>
                <td className="px-4 py-3 text-textPrimary">{a.riskScore}/100</td>
                <td className="px-4 py-3 font-medium text-textPrimary">{a.eal > 0 ? formatINR(a.eal) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
