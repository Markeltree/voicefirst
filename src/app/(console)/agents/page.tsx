import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { getAgents } from "@/lib/api";
import { cn, formatDay, formatNumber, formatPercent } from "@/lib/format";
import { agentStatusMeta } from "@/lib/labels";

export const metadata: Metadata = { title: "Agents" };

const columns = "md:grid-cols-[minmax(0,2.4fr)_110px_110px_100px_110px_110px]";

const headings = ["Agent", "Status", "Calls (30 days)", "Booked", "Contained", "Updated"];

export default async function AgentsPage() {
  const agents = await getAgents();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Agents"
        description="Voice agents that answer, book, qualify, and follow up on calls."
        actions={
          <ButtonLink href="/agents/new" variant="primary">
            New agent
          </ButtonLink>
        }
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
          {agents.map((agent) => {
            const status = agentStatusMeta[agent.status];
            const noTraffic = agent.metrics.calls30d === 0;
            return (
              <li key={agent.id}>
                <Link
                  href={`/agents/${agent.id}`}
                  className={cn(
                    "grid gap-3 px-5 py-4 transition-colors hover:bg-panel md:items-center md:gap-4",
                    columns,
                  )}
                >
                  <span className="min-w-0">
                    <span className="block font-medium">{agent.name}</span>
                    <span className="mt-0.5 block truncate text-sm text-fg-muted">{agent.role}</span>
                  </span>
                  <span>
                    <Badge tone={status.tone} dot>
                      {status.label}
                    </Badge>
                  </span>
                  <span className="text-sm tabular-nums md:text-right">
                    {noTraffic ? "—" : formatNumber(agent.metrics.calls30d)}
                  </span>
                  <span className="text-sm tabular-nums md:text-right">
                    {agent.metrics.bookingRate === null || noTraffic
                      ? "—"
                      : formatPercent(agent.metrics.bookingRate)}
                  </span>
                  <span className="text-sm tabular-nums md:text-right">
                    {noTraffic ? "—" : formatPercent(agent.metrics.containment)}
                  </span>
                  <span className="text-sm text-fg-muted md:text-right">{formatDay(agent.updatedAt)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
