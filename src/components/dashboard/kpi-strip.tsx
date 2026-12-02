import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/format";
import type { KpiMetric } from "@/lib/types";

export function KpiStrip({ metrics }: { metrics: KpiMetric[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {metrics.map((metric) => {
        const Arrow = metric.direction === "up" ? ArrowUpRight : ArrowDownRight;
        return (
          <div key={metric.label} className="surface rounded border border-line p-5">
            <dt className="text-sm text-fg-muted">{metric.label}</dt>
            <dd className="mt-3 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {metric.value}
            </dd>
            <dd className="mt-3 flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium",
                  metric.good ? "bg-voice/10 text-voice" : "bg-danger/10 text-danger",
                )}
              >
                <Arrow className="size-3 shrink-0" aria-hidden />
                {metric.change}
              </span>
              <span className="text-fg-subtle">vs previous period</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
