import type { Metadata } from "next";
import { AgentEditor } from "@/components/agents/agent-editor";
import { PageHeader } from "@/components/ui/page-header";
import { blankAgent } from "@/lib/agent-defaults";

export const metadata: Metadata = { title: "New agent" };

export default function NewAgentPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="New agent"
        description="Set the greeting, the agent's job, and the tools it can use. Save to create it."
      />
      <AgentEditor agent={blankAgent} mode="create" />
    </div>
  );
}
