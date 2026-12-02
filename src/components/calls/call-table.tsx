import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn, formatDateTime, formatDuration } from "@/lib/format";
import { directionLabel, outcomeMeta, sentimentMeta } from "@/lib/labels";
import type { CallListItem } from "@/lib/types";

const headings = ["Started (UTC)", "Contact", "Agent", "Direction", "Duration", "Outcome", "Sentiment"];

export function CallTable({ calls }: { calls: CallListItem[] }) {
  return (
    <div className="surface overflow-x-auto rounded border border-line">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="bg-panel text-left text-xs text-fg-muted">
          <tr>
            {headings.map((heading) => (
              <th
                key={heading}
                scope="col"
                className={cn("px-4 py-2.5 font-medium", heading === "Duration" && "text-right")}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {calls.map((call) => {
            const outcome = outcomeMeta[call.outcome];
            const sentiment = sentimentMeta[call.sentiment];
            return (
              <tr key={call.id} className="transition-colors hover:bg-panel">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs tabular-nums text-fg-muted">
                  {formatDateTime(call.startedAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="relative w-fit">
                    <Link
                      href={`/calls/${call.id}`}
                      className="font-medium after:absolute after:inset-0 after:content-['']"
                    >
                      {call.contactName}
                    </Link>
                    <p className="text-xs tabular-nums text-fg-subtle">{call.contactPhone}</p>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-fg-muted">{call.agentName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-fg-muted">
                  {directionLabel[call.direction]}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {call.durationSec ? formatDuration(call.durationSec) : "—"}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={outcome.tone}>{outcome.label}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={sentiment.tone} dot>
                    {sentiment.label}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
