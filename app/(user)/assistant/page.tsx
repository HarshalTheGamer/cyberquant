import { ChatWindow } from "../../../components/assistant/ChatWindow";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function AssistantPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="AI Assistant" description="Natural-language access to the same structured risk data driving every other page." />
      <ChatWindow />
    </div>
  );
}
