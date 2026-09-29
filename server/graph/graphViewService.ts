import { getSingleton } from "../../lib/singleton";
import { applications, assets, businessServices, businessUnits, findings, organization, threatScenarios } from "../data/dataset";
import type { ProvenanceType, VerificationStatus } from "../data/types";

export interface GraphNode {
  id: string;
  type: string;
  label: string;
  layer: number;
  x: number;
  y: number;
  provenanceType: ProvenanceType;
  verificationStatus: VerificationStatus;
  meta?: Record<string, string | number | boolean>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  provenanceType: ProvenanceType;
  confidence: number;
}

function layout(nodesByLayer: GraphNode[][]): GraphNode[] {
  const out: GraphNode[] = [];
  nodesByLayer.forEach((layerNodes, layerIndex) => {
    const total = layerNodes.length;
    layerNodes.forEach((n, i) => {
      out.push({ ...n, layer: layerIndex, x: layerIndex * 210 + 60, y: (i - (total - 1) / 2) * 90 + 340 });
    });
  });
  return out;
}

export interface FullGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export function buildFullGraph(): FullGraph {
  // See lib/singleton.ts — must survive Next.js dev's per-route module
  // re-instantiation, since setNodeVerification() mutates nodes in place.
  return getSingleton("fullGraph", computeFullGraph);
}

function computeFullGraph(): FullGraph {
  const orgNode: GraphNode[] = [{ id: organization.organizationId, type: "Organization", label: organization.name, layer: 0, x: 0, y: 0, provenanceType: "OBSERVED", verificationStatus: "VERIFIED" }];
  const buNodes: GraphNode[] = businessUnits.map((b) => ({ id: b.businessUnitId, type: "BusinessUnit", label: b.name, layer: 1, x: 0, y: 0, provenanceType: "OBSERVED", verificationStatus: "VERIFIED", meta: { criticality: b.criticality } }));
  const svcNodes: GraphNode[] = businessServices.map((s) => ({ id: s.serviceId, type: "BusinessService", label: s.name, layer: 2, x: 0, y: 0, provenanceType: "OBSERVED", verificationStatus: "VERIFIED", meta: { criticality: s.criticality } }));
  const appNodes: GraphNode[] = applications.map((a) => ({ id: a.applicationId, type: "Application", label: a.name, layer: 3, x: 0, y: 0, provenanceType: "OBSERVED", verificationStatus: "VERIFIED", meta: { owner: a.owner ?? "" } }));
  const assetNodes: GraphNode[] = assets.map((a) => ({ id: a.assetId, type: "Asset", label: a.canonicalName, layer: 4, x: 0, y: 0, provenanceType: "OBSERVED", verificationStatus: "VERIFIED", meta: { criticality: a.criticality, internetExposed: a.internetExposed } }));
  const findingNodes: GraphNode[] = findings
    .filter((f) => f.status !== "RESOLVED")
    .map((f) => ({ id: f.findingId, type: "VulnerabilityFinding", label: `${f.cveIdentifier}`, layer: 5, x: 0, y: 0, provenanceType: "OBSERVED", verificationStatus: "VERIFIED", meta: { severity: f.severity, status: f.status } }));
  const scenarioNodes: GraphNode[] = threatScenarios
    .filter((t) => findings.find((f) => f.findingId === t.findingId)?.status !== "RESOLVED")
    .map((t) => ({ id: t.scenarioId, type: "ThreatScenario", label: t.name, layer: 6, x: 0, y: 0, provenanceType: "INFERRED", verificationStatus: t.confidence >= 0.85 ? "VERIFIED" : "NEEDS_REVIEW", meta: { confidence: t.confidence, category: t.category } }));

  const nodes = layout([orgNode, buNodes, svcNodes, appNodes, assetNodes, findingNodes, scenarioNodes]);

  const edges: GraphEdge[] = [];
  let edgeCounter = 0;
  const addEdge = (source: string, target: string, type: string, provenanceType: ProvenanceType, confidence: number) => {
    edgeCounter += 1;
    edges.push({ id: `E${edgeCounter}`, source, target, type, provenanceType, confidence });
  };

  for (const b of businessUnits) addEdge(organization.organizationId, b.businessUnitId, "OWNS", "OBSERVED", 0.99);
  for (const s of businessServices) addEdge(s.businessUnitId, s.serviceId, "PROVIDES", "OBSERVED", 0.98);
  for (const a of applications) addEdge(a.serviceId, a.applicationId, "USES", "OBSERVED", 0.97);
  for (const a of applications) for (const dep of a.dependsOnApplicationIds ?? []) addEdge(a.applicationId, dep, "DEPENDS_ON", "INFERRED", 0.9);
  for (const asset of assets) addEdge(asset.applicationId, asset.assetId, "RUNS_ON", "OBSERVED", 0.96);
  for (const f of findings.filter((f) => f.status !== "RESOLVED")) addEdge(f.assetId, f.findingId, "HAS_FINDING", "OBSERVED", 0.99);
  for (const t of threatScenarios) {
    if (findings.find((f) => f.findingId === t.findingId)?.status === "RESOLVED") continue;
    addEdge(t.findingId, t.scenarioId, "ENABLES", "INFERRED", t.confidence);
    for (const sid of t.affectedServiceIds) addEdge(t.scenarioId, sid, "COULD_AFFECT", "INFERRED", t.confidence);
  }

  return { nodes, edges };
}

export interface GraphQuery {
  nodeType?: string;
  provenanceType?: ProvenanceType;
  verificationStatus?: VerificationStatus;
  search?: string;
  centerNodeId?: string;
  hops?: number;
}

export function queryGraph(query: GraphQuery = {}): FullGraph {
  const { nodes, edges } = buildFullGraph();

  let scopedNodeIds: Set<string> | null = null;
  if (query.centerNodeId) {
    const hops = query.hops ?? 2;
    scopedNodeIds = new Set([query.centerNodeId]);
    let frontier = [query.centerNodeId];
    for (let h = 0; h < hops; h++) {
      const next: string[] = [];
      for (const nodeId of frontier) {
        for (const e of edges) {
          if (e.source === nodeId && !scopedNodeIds.has(e.target)) {
            scopedNodeIds.add(e.target);
            next.push(e.target);
          }
          if (e.target === nodeId && !scopedNodeIds.has(e.source)) {
            scopedNodeIds.add(e.source);
            next.push(e.source);
          }
        }
      }
      frontier = next;
    }
  }

  const filteredNodes = nodes.filter((n) => {
    if (scopedNodeIds && !scopedNodeIds.has(n.id)) return false;
    if (query.nodeType && n.type !== query.nodeType) return false;
    if (query.provenanceType && n.provenanceType !== query.provenanceType) return false;
    if (query.verificationStatus && n.verificationStatus !== query.verificationStatus) return false;
    if (query.search && !n.label.toLowerCase().includes(query.search.toLowerCase())) return false;
    return true;
  });
  const nodeIds = new Set(filteredNodes.map((n) => n.id));
  const filteredEdges = edges.filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target));
  return { nodes: filteredNodes, edges: filteredEdges };
}

export function getNode(nodeId: string): GraphNode | undefined {
  return buildFullGraph().nodes.find((n) => n.id === nodeId);
}

/** Mutates the cached graph's node in place — lets Admin verify/reject inferred nodes directly in the graph explorer. */
export function setNodeVerification(nodeId: string, status: VerificationStatus): GraphNode | undefined {
  const node = buildFullGraph().nodes.find((n) => n.id === nodeId);
  if (!node) return undefined;
  node.verificationStatus = status;
  return node;
}

export function neighborsOf(nodeId: string): { node: GraphNode; edge: GraphEdge }[] {
  const { nodes, edges } = buildFullGraph();
  const result: { node: GraphNode; edge: GraphEdge }[] = [];
  for (const e of edges) {
    if (e.source === nodeId) {
      const n = nodes.find((x) => x.id === e.target);
      if (n) result.push({ node: n, edge: e });
    } else if (e.target === nodeId) {
      const n = nodes.find((x) => x.id === e.source);
      if (n) result.push({ node: n, edge: e });
    }
  }
  return result;
}
