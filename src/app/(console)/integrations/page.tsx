import type { Metadata } from "next";
import { IntegrationsGrid } from "@/components/integrations/integrations-grid";
import { PageHeader } from "@/components/ui/page-header";
import { getIntegrations } from "@/lib/api";

export const metadata: Metadata = { title: "Integrations" };

export default async function IntegrationsPage() {
  const integrations = await getIntegrations();
  return (
    <div className="space-y-8">
      <PageHeader
        title="Integrations"
        description="Connect telephony, CRM, and calendars so agents can look up callers, book meetings, and log every call."
      />
      <IntegrationsGrid initial={integrations} />
    </div>
  );
}
