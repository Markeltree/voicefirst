import { Meter } from "@/components/ui/meter";
import { formatNumber } from "@/lib/format";
import { outcomeMeta } from "@/lib/labels";
import type { OutcomeShare } from "@/lib/types";

export function OutcomeBreakdown({ outcomes }: { outcomes: OutcomeShare[] }) {
  return (
    <ul className="space-y-5">
      {outcomes.map((item) => {
        const meta = outcomeMeta[item.outcome];
        return (
          <li key={item.outcome} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span>{meta.label}</span>
              <span className="tabular-nums text-fg-muted">
                {formatNumber(item.count)}{" "}
                <span className="text-fg-subtle">{Math.round(item.share * 100)}%</span>
              </span>
            </div>
            <Meter value={item.share} max={1} tone={meta.tone} label={`${meta.label} share`} />
          </li>
        );
      })}
    </ul>
  );
}
