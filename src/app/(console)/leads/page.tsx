import type { Metadata } from "next";
import { LeadsBrowser } from "@/components/leads/leads-browser";
import { PageHeader } from "@/components/ui/page-header";
import { getLeads } from "@/lib/api";

export const metadata: Metadata = { title: "Leads" };

export default async function LeadsPage() {
  const leads = await getLeads();
  return (
    <div className="space-y-8">
      <PageHeader
        title="Leads"
        description="Every lead your agents spoke to, scored on budget, authority, need, and timeline. Click a stage to filter."
      />
      <LeadsBrowser leads={leads} />
    </div>
  );
}
