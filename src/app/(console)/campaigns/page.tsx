import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Meter } from "@/components/ui/meter";
import { PageHeader } from "@/components/ui/page-header";
import { getCampaigns } from "@/lib/api";
import { cn, formatDay, formatNumber, formatPercent } from "@/lib/format";
import { campaignStatusMeta } from "@/lib/labels";

export const metadata: Metadata = { title: "Campaigns" };

const columns = "md:grid-cols-[minmax(0,2fr)_minmax(0,1.6fr)_120px_90px_110px]";

const headings = ["Campaign", "Reached", "Status", "Booked", "Started"];

export default async function CampaignsPage() {
  const campaigns = await getCampaigns();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Campaigns"
        description="Outbound calling programs. Each campaign runs one agent against a contact list."
      />

      <div className="surface overflow-hidden rounded border border-line">
        <div
          className={cn(
            "hidden gap-4 border-b border-line bg-panel px-5 py-2.5 text-xs font-medium text-fg-muted md:grid",
            columns,
          )}
          aria-hidden
        >
          {headings.map((heading) => (
            <span key={heading}>{heading}</span>
          ))}
        </div>

        <ul className="divide-y divide-line">
          {campaigns.map((campaign) => {
            const status = campaignStatusMeta[campaign.status];
            const reachedShare = campaign.contactsTotal
              ? (campaign.contactsReached / campaign.contactsTotal) * 100
              : 0;
            return (
              <li
                key={campaign.id}
                className={cn("grid gap-4 px-5 py-4 md:items-center", columns)}
              >
                <div className="min-w-0">
                  <p className="font-medium">{campaign.name}</p>
                  <p className="mt-0.5 text-sm text-fg-muted">Agent: {campaign.agentName}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between gap-3 text-xs tabular-nums text-fg-muted">
                    <span>
                      {formatNumber(campaign.contactsReached)} of {formatNumber(campaign.contactsTotal)}
                    </span>
                    <span>{formatPercent(reachedShare, 0)}</span>
                  </div>
                  <Meter
                    value={campaign.contactsReached}
                    max={campaign.contactsTotal}
                    tone={status.tone === "muted" ? "muted" : "voice"}
                    label={`${campaign.name} reach`}
                  />
                </div>

                <div>
                  <Badge tone={status.tone} dot>
                    {status.label}
                  </Badge>
                </div>

                <p className="text-sm tabular-nums md:text-right">{formatNumber(campaign.booked)}</p>

                <p className="text-sm text-fg-muted md:text-right">{formatDay(campaign.startedAt)}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
