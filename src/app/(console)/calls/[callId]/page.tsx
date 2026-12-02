import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CallPlayer } from "@/components/calls/call-player";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { getCall } from "@/lib/api";
import { formatDateTime, formatDuration } from "@/lib/format";
import { directionLabel, outcomeMeta, sentimentMeta } from "@/lib/labels";

export const metadata: Metadata = { title: "Call" };

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  );
}

export default async function CallDetailPage({
  params,
}: {
  params: Promise<{ callId: string }>;
}) {
  const { callId } = await params;
  const call = await getCall(callId);
  if (!call) notFound();

  const outcome = outcomeMeta[call.outcome];
  const sentiment = sentimentMeta[call.sentiment];

  return (
    <div className="space-y-8">
      <PageHeader
        title={call.contactName}
        description={`${directionLabel[call.direction]} call handled by ${call.agentName}.`}
        actions={<Badge tone={outcome.tone}>{outcome.label}</Badge>}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <CallPlayer durationSec={call.durationSec} transcript={call.transcript} />

        <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
          <section className="space-y-2">
            <h2 className="text-sm font-medium">Summary</h2>
            <p className="text-sm leading-relaxed text-fg-muted">{call.summary}</p>
          </section>

          <dl className="divide-y divide-line overflow-hidden rounded border border-line text-sm">
            <DetailRow label="Started">{formatDateTime(call.startedAt)} UTC</DetailRow>
            <DetailRow label="Duration">
              {call.durationSec ? formatDuration(call.durationSec) : "No conversation"}
            </DetailRow>
            <DetailRow label="Agent">{call.agentName}</DetailRow>
            <DetailRow label="Phone">{call.contactPhone}</DetailRow>
            <DetailRow label="Sentiment">
              <Badge tone={sentiment.tone} dot>
                {sentiment.label}
              </Badge>
            </DetailRow>
          </dl>
        </aside>
      </div>
    </div>
  );
}
