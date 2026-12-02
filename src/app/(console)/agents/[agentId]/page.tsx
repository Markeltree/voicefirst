import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgentEditor } from "@/components/agents/agent-editor";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { getAgent } from "@/lib/api";
import { agentStatusMeta } from "@/lib/labels";

export const metadata: Metadata = { title: "Agent" };

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;
  const agent = await getAgent(agentId);
  if (!agent) notFound();

  const status = agentStatusMeta[agent.status];

  return (
    <div className="space-y-8">
      <PageHeader
        title={agent.name}
        description={agent.description}
        actions={
          <Badge tone={status.tone} dot>
            {status.label}
          </Badge>
        }
      />
      <AgentEditor agent={agent} mode="edit" />
    </div>
  );
}
