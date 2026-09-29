"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { GraphView } from "./GraphView";
import { ProvenanceBadge, VerificationBadge } from "../ui/Badges";
import type { GraphEdge, GraphNode } from "../../server/graph/graphViewService";

const NODE_TYPES = ["Organization", "BusinessUnit", "BusinessService", "Application", "Asset", "VulnerabilityFinding", "ThreatScenario"];

export function GraphExplorer({ nodes: initialNodes, edges, adminMode = false }: { nodes: GraphNode[]; edges: GraphEdge[]; adminMode?: boolean }) {
  const [nodes, setNodes] = useState(initialNodes);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [busy, setBusy] = useState(false);

  const filteredNodes = useMemo(() => {
    return nodes.filter((n) => {
      if (typeFilter !== "ALL" && n.type !== typeFilter) return false;
      if (search && !n.label.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [nodes, typeFilter, search]);
  const visibleIds = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes]);
  const filteredEdges = useMemo(() => edges.filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target)), [edges, visibleIds]);

  const neighbors = useMemo(() => {
    if (!selected) return [];
    return edges
      .filter((e) => e.source === selected.id || e.target === selected.id)
      .map((e) => {
        const otherId = e.source === selected.id ? e.target : e.source;
        const node = nodes.find((n) => n.id === otherId);
        return { edge: e, node };
      })
      .filter((x) => x.node);
  }, [edges, nodes, selected]);

  async function sendDecision(action: "verify" | "reject") {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/knowledge-graph/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: selected.id }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.kind === "node") {
        const updated = { ...selected, verificationStatus: action === "verify" ? "VERIFIED" : "REJECTED" } as GraphNode;
        setNodes((prev) => prev.map((n) => (n.id === selected.id ? updated : n)));
        setSelected(updated);
      }
      toast.success(action === "verify" ? "Node verified" : "Node rejected");
    } catch {
      toast.error("No matching review item or graph node for this selection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search nodes…"
            className="w-56 rounded-lg border border-border bg-bg2 px-3 py-1.5 text-sm text-textPrimary placeholder:text-textSecondary focus:border-accent focus:outline-none"
          />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border border-border bg-bg2 px-3 py-1.5 text-sm text-textPrimary focus:border-accent focus:outline-none">
            <option value="ALL">All types</option>
            {NODE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <span className="ml-auto text-xs text-textSecondary">{filteredNodes.length} nodes · {filteredEdges.length} relationships</span>
        </div>
        <GraphView nodes={filteredNodes} edges={filteredEdges} onSelect={setSelected} />
      </div>

      <div className="card p-4">
        {!selected ? (
          <p className="text-sm text-textSecondary">Click a node to inspect its properties, relationships and evidence.</p>
        ) : (
          <div className="flex flex-col gap-3">
            <div>
              <div className="text-xs text-textSecondary">{selected.type}</div>
              <h3 className="text-sm font-semibold text-textPrimary">{selected.label}</h3>
            </div>
            <div className="flex items-center gap-2">
              <ProvenanceBadge type={selected.provenanceType} />
              <VerificationBadge status={selected.verificationStatus} />
            </div>
            {selected.meta && (
              <div className="flex flex-col gap-1 text-xs text-textSecondary">
                {Object.entries(selected.meta).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="capitalize">{k.replace(/([A-Z])/g, " $1")}</span>
                    <span className="text-textPrimary">{String(v)}</span>
                  </div>
                ))}
              </div>
            )}
            <div>
              <div className="mb-1 text-xs font-medium text-textSecondary">Relationships ({neighbors.length})</div>
              <div className="flex max-h-56 flex-col gap-1 overflow-y-auto text-xs">
                {neighbors.map(({ edge, node }) => (
                  <div key={edge.id} className="flex items-center justify-between rounded-md bg-bg2 px-2 py-1">
                    <span className="text-textSecondary">{edge.type}</span>
                    <span className="text-textPrimary">{node?.label}</span>
                  </div>
                ))}
              </div>
            </div>
            {adminMode && (
              <div className="border-t border-border pt-3">
                <div className="flex gap-2">
                  <button onClick={() => sendDecision("verify")} disabled={busy} className="flex-1 rounded-lg bg-success/15 px-3 py-1.5 text-xs font-semibold text-success disabled:opacity-50">
                    Verify
                  </button>
                  <button onClick={() => sendDecision("reject")} disabled={busy} className="flex-1 rounded-lg bg-critical/15 px-3 py-1.5 text-xs font-semibold text-critical disabled:opacity-50">
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
