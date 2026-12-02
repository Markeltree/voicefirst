import type { Metadata } from "next";
import { SettingsPanels } from "@/components/settings/settings-panels";
import { PageHeader } from "@/components/ui/page-header";
import { getWorkspaceSettings } from "@/lib/api";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { numbers, team } = await getWorkspaceSettings();
  return (
    <div className="space-y-8">
      <PageHeader title="Settings" description="Workspace defaults, phone numbers, team access, and API keys." />
      <SettingsPanels numbers={numbers} team={team} />
    </div>
  );
}
