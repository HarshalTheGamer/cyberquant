import { buildFullGraph } from "../../../server/graph/graphViewService";
import { GraphExplorer } from "../../../components/graph/GraphExplorer";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function AdminKnowledgeGraphPage() {
  const { nodes, edges } = buildFullGraph();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Knowledge Graph" description="Review the organization graph, inspect evidence, and verify or reject inferred relationships." />
      <GraphExplorer nodes={nodes} edges={edges} adminMode />
    </div>
  );
}
