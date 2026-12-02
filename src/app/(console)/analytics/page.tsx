import type { Metadata } from "next";
import Link from "next/link";
import { Heatmap, IntentBars, LatencyBar, SentimentBars } from "@/components/analytics/charts";
import { KpiStrip } from "@/components/dashboard/kpi-strip";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { PageHeader } from "@/components/ui/page-header";
import { getAnalytics } from "@/lib/api";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const data = await getAnalytics();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics"
        description="Conversation quality across all agents for the last 30 days: what callers want, how they feel, and when they call."
      />

      <KpiStrip metrics={data.kpis} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card title="Caller sentiment" description="Share of calls per day, last 14 days. Hover a bar for exact shares.">
          <SentimentBars data={data.sentiment} />
        </Card>
        <Card title="Top caller intents" description="Detected from the first 20 seconds of each call.">
          <IntentBars data={data.intents} />
        </Card>
      </div>

      <Card title="When people call" description="Call volume by weekday and hour (UTC). Use it to plan staffing for escalations.">
        <Heatmap data={data.heatmap} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card title="Agent leaderboard" description="Ranked by call volume." flush>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-y border-line text-left text-xs text-fg-muted">
                  <th scope="col" className="px-5 py-2.5 font-medium">Agent</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Calls</th>
                  <th scope="col" className="w-40 px-3 py-2.5 font-medium">Contained</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">CSAT</th>
                  <th scope="col" className="px-5 py-2.5 text-right font-medium">Avg handle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.leaderboard.map((row, i) => (
                  <tr key={row.agentId} className="hover:bg-raised/50">
                    <td className="px-5 py-3">
                      <Link href={`/agents/${row.agentId}`} className="flex items-center gap-3 hover:text-voice">
                        <span className="w-4 font-mono text-xs text-fg-subtle">{i + 1}</span>
                        <span>
                          <span className="block font-medium">{row.name}</span>
                          <span className="block text-xs text-fg-subtle">{row.role}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatNumber(row.calls)}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <Meter value={row.containment} max={100} label={`${row.name} containment`} />
                        <span className="w-12 text-right text-xs tabular-nums text-fg-muted">
                          {formatPercent(row.containment, 0)}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{row.csat.toFixed(1)}</td>
                    <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">
                      {formatDuration(row.avgHandleSec)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Response latency" description="Where the time goes on each conversational turn.">
          <LatencyBar data={data.latency} />
        </Card>
      </div>
    </div>
  );
}
