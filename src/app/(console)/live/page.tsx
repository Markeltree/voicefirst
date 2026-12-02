import type { Metadata } from "next";
import { Suspense } from "react";
import { LiveBoard } from "@/components/live/live-board";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Waveform } from "@/components/ui/waveform";
import { getLiveCalls } from "@/lib/api";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Live calls" };

async function LiveContent() {
  const liveCalls = await getLiveCalls();
  return (
    <>
      <PageHeader
        title="Live calls"
        description="Every active conversation, as it happens. Take over when a caller needs a person."
        actions={
          <Badge tone={liveCalls.length ? "on-air" : "muted"} pulse={liveCalls.length > 0}>
            {formatNumber(liveCalls.length)} on air
          </Badge>
        }
      />
      <LiveBoard initialCalls={liveCalls} />
    </>
  );
}

function LiveSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true">
      <div className="space-y-3 border-b border-line pb-6">
        <div className="h-7 w-40 animate-pulse rounded bg-panel" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-panel" />
      </div>
      <div className="grid overflow-hidden rounded border border-line bg-line gap-px lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="h-80 bg-panel p-6">
          <Waveform bars={40} height={64} active={false} tone="muted" />
        </div>
        <div className="h-80 bg-panel" />
      </div>
    </div>
  );
}

export default function LivePage() {
  return (
    <div className="space-y-8">
      <Suspense fallback={<LiveSkeleton />}>
        <LiveContent />
      </Suspense>
    </div>
  );
}
