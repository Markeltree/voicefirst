import type { Metadata } from "next";
import { KnowledgeManager } from "@/components/knowledge/knowledge-manager";
import { PageHeader } from "@/components/ui/page-header";
import { getKnowledgeSources } from "@/lib/api";

export const metadata: Metadata = { title: "Knowledge base" };

export default async function KnowledgePage() {
  const sources = await getKnowledgeSources();
  return (
    <div className="space-y-8">
      <PageHeader
        title="Knowledge base"
        description="Documents, websites, and FAQs your agents search during calls. Answers stay grounded in what you upload."
      />
      <KnowledgeManager initialSources={sources} />
    </div>
  );
}
