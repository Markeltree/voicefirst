import type { CSSProperties } from "react";
import { cn } from "@/lib/format";

/** Deterministic bar heights (0 to 1). Same output on server and client. */
export function waveHeight(index: number) {
  return 0.35 + 0.65 * Math.abs(Math.sin(index * 1.7 + 0.6) * Math.cos(index * 0.45));
}

const barTone = {
  voice: "bg-voice",
  "on-air": "bg-on-air",
  muted: "bg-fg-subtle",
} as const;

type WaveformProps = {
  bars?: number;
  height?: number;
  active?: boolean;
  tone?: keyof typeof barTone;
  /** Accessible name. Leave empty for decorative use. */
  label?: string;
  className?: string;
};

/** Audio level bars. Animates only while `active`, and respects reduced motion. */
export function Waveform({
  bars = 24,
  height = 32,
  active = true,
  tone = "voice",
  label,
  className,
}: WaveformProps) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("flex items-center justify-between", className)}
      style={{ height }}
    >
      {Array.from({ length: bars }, (_, i) => {
        const style = {
          height: `${Math.round(waveHeight(i) * 100)}%`,
          "--wave-delay": `${(i * 71) % 800}ms`,
          "--wave-speed": `${850 + ((i * 97) % 600)}ms`,
        } as CSSProperties;
        return (
          <span
            key={i}
            data-idle={!active}
            className={cn(
              "wave-bar block w-[3px] rounded-full",
              barTone[tone],
              !active && "opacity-40",
            )}
            style={style}
          />
        );
      })}
    </div>
  );
}
