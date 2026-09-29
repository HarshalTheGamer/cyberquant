import { buildFullGraph } from "../../../server/graph/graphViewService";
import { GraphExplorer } from "../../../components/graph/GraphExplorer";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function UserKnowledgeGraphPage() {
  const { nodes, edges } = buildFullGraph();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Knowledge Graph" description="Explore how technical findings connect to business services through the organization graph." />
      <GraphExplorer nodes={nodes} edges={edges} />
    </div>
  );
}
