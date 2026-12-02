import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import type { Tone } from "@/lib/types";

const toneClass: Record<Tone, string> = {
  success: "bg-success/15 text-success",
  voice: "bg-voice/15 text-voice",
  "on-air": "bg-on-air/15 text-on-air",
  danger: "bg-danger/15 text-danger",
  muted: "bg-raised text-fg-muted",
};

export const toneBar: Record<Tone, string> = {
  success: "bg-success",
  voice: "bg-voice",
  "on-air": "bg-on-air",
  danger: "bg-danger",
  muted: "bg-fg-subtle",
};

export const toneText: Record<Tone, string> = {
  success: "text-success",
  voice: "text-voice",
  "on-air": "text-on-air",
  danger: "text-danger",
  muted: "text-fg-muted",
};

type BadgeProps = {
  tone?: Tone;
  dot?: boolean;
  /** Pulsing dot for live states. Implies `dot`. */
  pulse?: boolean;
  className?: string;
  children: ReactNode;
};

export function Badge({ tone = "muted", dot = false, pulse = false, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-xs font-medium",
        toneClass[tone],
        className,
      )}
    >
      {pulse ? (
        <span className="relative flex size-1.5" aria-hidden>
          <span className="on-air-ping absolute inset-0 rounded-full bg-current" />
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
      ) : dot ? (
        <span className="size-1.5 rounded-full bg-current" aria-hidden />
      ) : null}
      {children}
    </span>
  );
}
