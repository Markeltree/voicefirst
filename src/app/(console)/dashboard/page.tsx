import type { Metadata } from "next";
import Link from "next/link";
import { CallTable } from "@/components/calls/call-table";
import { OutcomeBreakdown } from "@/components/dashboard/outcome-breakdown";
import { KpiStrip } from "@/components/dashboard/kpi-strip";
import { AreaChart } from "@/components/ui/area-chart";
import { Badge } from "@/components/ui/badge";
import { Avatar, Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Waveform } from "@/components/ui/waveform";
import { getAgents, getAppointments, getCalls, getLeads, getOverview } from "@/lib/api";
import { cn, formatDay, formatNumber, formatTime, formatWeekday } from "@/lib/format";
import { agentStatusMeta } from "@/lib/labels";
import type { RangeKey } from "@/lib/types";

export const metadata: Metadata = { title: "Overview" };

const ranges: { key: RangeKey; label: string }[] = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
];

function RangeSwitch({ current }: { current: RangeKey }) {
  return (
    <nav aria-label="Date range" className="inline-flex rounded-sm border border-line p-0.5">
      {ranges.map((range) => (
        <Link
          key={range.key}
          href={`/dashboard?range=${range.key}`}
          aria-current={current === range.key ? "true" : undefined}
          className={cn(
            "rounded-sm px-3 py-1.5 text-sm transition-colors",
            current === range.key ? "bg-raised text-fg" : "text-fg-muted hover:text-fg",
          )}
        >
          {range.label}
        </Link>
      ))}
    </nav>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range: rangeParam } = await searchParams;
  const range: RangeKey = rangeParam === "30d" ? "30d" : "7d";

  const [overview, calls, agents, appointments, leads] = await Promise.all([
    getOverview(range),
    getCalls(),
    getAgents(),
    getAppointments(),
    getLeads(),
  ]);
  const nextAppointments = appointments
    .filter((a) => a.status !== "cancelled" && a.startsAt >= "2026-12-02T08:00:00Z")
    .slice(0, 4);
  const hotLeads = leads
    .filter((l) => l.stage !== "won" && l.stage !== "lost")
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  const recentCalls = calls.slice(0, 6);
  const inboundTotal = overview.volume.reduce((sum, day) => sum + day.inbound, 0);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Overview"
        description={`How your voice agents performed over the last ${range === "7d" ? "7 days" : "30 days"}.`}
        actions={<RangeSwitch current={range} />}
      />

      <KpiStrip metrics={overview.kpis} />

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="volume-heading" className="surface rounded border border-line p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="volume-heading" className="text-sm font-medium">
              Call volume
            </h2>
            <ul className="flex items-center gap-4 text-xs text-fg-muted">
              <li className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded bg-voice" aria-hidden />
                Inbound
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-0 w-4 border-t border-dashed border-fg-muted" aria-hidden />
                Outbound
              </li>
            </ul>
          </div>
          <AreaChart
            labels={overview.volume.map((day) => formatDay(`${day.date}T00:00:00Z`))}
            series={[
              { name: "Inbound", values: overview.volume.map((d) => d.inbound), kind: "area", color: "voice" },
              { name: "Outbound", values: overview.volume.map((d) => d.outbound), kind: "line", color: "muted" },
            ]}
            summary={`Daily call volume for the last ${range === "7d" ? "7" : "30"} days. ${inboundTotal} inbound calls in total.`}
          />
        </section>

        <section aria-labelledby="outcome-heading" className="surface rounded border border-line p-5">
          <h2 id="outcome-heading" className="text-sm font-medium">
            Outcomes
          </h2>
          <p className="mt-1 text-xs text-fg-subtle">Share of all calls in this period.</p>
          <div className="mt-6">
            <OutcomeBreakdown outcomes={overview.outcomes} />
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          title="Agents"
          description="Status and 30-day volume."
          flush
          action={
            <Link href="/agents" className="text-xs text-voice hover:underline">
              Manage
            </Link>
          }
        >
          <ul className="divide-y divide-line border-t border-line">
            {agents.map((agent) => {
              const status = agentStatusMeta[agent.status];
              return (
                <li key={agent.id}>
                  <Link href={`/agents/${agent.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-raised/50">
                    <span className="grid size-8 place-items-center rounded-sm bg-raised">
                      <Waveform bars={4} height={12} active={agent.status === "live"} tone={agent.status === "live" ? "voice" : "muted"} className="w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{agent.name}</span>
                      <span className="block truncate text-xs text-fg-subtle">{agent.role}</span>
                    </span>
                    <span className="text-right">
                      <Badge tone={status.tone} dot>
                        {status.label}
                      </Badge>
                      <span className="mt-1 block text-[11px] tabular-nums text-fg-subtle">
                        {agent.metrics.calls30d ? `${formatNumber(agent.metrics.calls30d)} calls` : "No traffic"}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card
          title="Up next"
          description="Appointments booked by agents."
          flush
          action={
            <Link href="/appointments" className="text-xs text-voice hover:underline">
              Calendar
            </Link>
          }
        >
          <ul className="divide-y divide-line border-t border-line">
            {nextAppointments.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                <span className="w-16 shrink-0">
                  <span className="block font-mono text-sm tabular-nums">{formatTime(a.startsAt)}</span>
                  <span className="block text-[11px] text-fg-subtle">{formatWeekday(a.startsAt).split(",")[0]}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{a.contactName}</span>
                  <span className="block truncate text-xs text-fg-subtle">
                    {a.service} · by {a.bookedBy}
                  </span>
                </span>
                <span
                  className={cn("size-2 rounded-full", a.status === "confirmed" ? "bg-voice" : "bg-on-air")}
                  aria-label={a.status === "confirmed" ? "Confirmed" : "Awaiting reply"}
                />
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title="Hot leads"
          description="Highest scores from qualifying calls."
          flush
          action={
            <Link href="/leads" className="text-xs text-voice hover:underline">
              Pipeline
            </Link>
          }
        >
          <ul className="divide-y divide-line border-t border-line">
            {hotLeads.map((l) => (
              <li key={l.id} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={l.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{l.name}</span>
                  <span className="block truncate text-xs text-fg-subtle">{l.company}</span>
                </span>
                <span className="w-16">
                  <span className="block text-right text-sm font-medium tabular-nums">{l.score}</span>
                  <span className="mt-1 block h-1 overflow-hidden rounded-full bg-raised">
                    <span className="block h-full rounded-full bg-voice" style={{ width: `${l.score}%` }} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <section aria-labelledby="recent-heading" className="space-y-3">
        <div className="flex items-end justify-between gap-4">
          <h2 id="recent-heading" className="text-base font-semibold">
            Recent calls
          </h2>
          <Link href="/calls" className="text-sm text-voice hover:underline">
            View all calls
          </Link>
        </div>
        <CallTable calls={recentCalls} />
      </section>
    </div>
  );
}
