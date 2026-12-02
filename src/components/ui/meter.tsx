import { cn } from "@/lib/format";
import type { Tone } from "@/lib/types";
import { toneBar } from "./badge";

type MeterProps = {
  value: number;
  max: number;
  tone?: Tone;
  label: string;
};

export function Meter({ value, max, tone = "voice", label }: MeterProps) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-1.5 w-full overflow-hidden rounded-full bg-raised"
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", toneBar[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
