"use client";

import { useMemo, useState } from "react";
import type { GraphEdge, GraphNode } from "../../server/graph/graphViewService";
import { GraphLegend } from "./GraphLegend";

const TYPE_COLOR: Record<string, string> = {
  Organization: "#4CC9F0",
  BusinessUnit: "#4CC9F0",
  BusinessService: "#4CC9F0",
  Application: "#98A2B3",
  Asset: "#22C55E",
  VulnerabilityFinding: "#EF4444",
  ThreatScenario: "#8B5CF6",
};

const EDGE_COLOR: Record<string, string> = {
  OBSERVED: "#4CC9F0",
  INFERRED: "#8B5CF6",
  DERIVED: "#22C55E",
  ASSUMED: "#F59E0B",
};

export function GraphView({ nodes, edges, onSelect }: { nodes: GraphNode[]; edges: GraphEdge[]; onSelect?: (node: GraphNode) => void }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const bounds = useMemo(() => {
    if (nodes.length === 0) return { minX: 0, minY: 0, width: 800, height: 400 };
    const xs = nodes.map((n) => n.x);
    const ys = nodes.map((n) => n.y);
    // Labels render to the right of each node (x offset 12, up to 25 chars at
    // fontSize 10) — right padding must fit the widest label or it clips.
    const longestLabel = Math.max(...nodes.map((n) => Math.min(n.label.length, 25)), 10);
    const labelPadding = 12 + longestLabel * 6 + 20;
    const minX = Math.min(...xs) - 90;
    const maxX = Math.max(...xs) + Math.max(90, labelPadding);
    const minY = Math.min(...ys) - 50;
    const maxY = Math.max(...ys) + 50;
    return { minX, minY, width: maxX - minX, height: maxY - minY };
  }, [nodes]);

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  function selectNode(node: GraphNode) {
    setSelected(node.id);
    onSelect?.(node);
  }

  return (
    <div className="flex flex-col gap-3">
      <GraphLegend />
      <div className="card overflow-auto p-2">
        <svg width={Math.max(bounds.width, 600)} height={Math.max(bounds.height, 400)} viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`}>
          {edges.map((e) => {
            const source = nodeById.get(e.source);
            const target = nodeById.get(e.target);
            if (!source || !target) return null;
            const dimmed = hovered && hovered !== e.source && hovered !== e.target;
            return (
              <line
                key={e.id}
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke={EDGE_COLOR[e.provenanceType]}
                strokeOpacity={dimmed ? 0.08 : 0.45}
                strokeWidth={1.5}
                strokeDasharray={e.provenanceType === "INFERRED" ? "4 3" : undefined}
              />
            );
          })}
          {nodes.map((n) => {
            const isSelected = selected === n.id;
            return (
              <g
                key={n.id}
                transform={`translate(${n.x}, ${n.y})`}
                onMouseEnter={() => setHovered(n.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => selectNode(n)}
                className="cursor-pointer"
              >
                <circle r={isSelected ? 10 : 7} fill={TYPE_COLOR[n.type] ?? "#98A2B3"} stroke={isSelected ? "#F5F7FA" : "none"} strokeWidth={2} />
                <text x={12} y={4} fontSize={10} fill="#F5F7FA" style={{ pointerEvents: "none" }}>
                  {n.label.length > 26 ? `${n.label.slice(0, 24)}…` : n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
