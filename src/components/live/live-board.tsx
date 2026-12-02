"use client";

import { useEffect, useState } from "react";
import { Badge, toneText } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Waveform } from "@/components/ui/waveform";
import { cn, formatDuration } from "@/lib/format";
import { directionLabel, liveStateMeta } from "@/lib/labels";
import type { LiveCall, LiveState } from "@/lib/types";

const waveTone = (state: LiveState) =>
  state === "agent_speaking" ? "voice" : state === "caller_speaking" ? "on-air" : "muted";

export function LiveBoard({ initialCalls }: { initialCalls: LiveCall[] }) {
  const [selectedId, setSelectedId] = useState<string | undefined>(initialCalls[0]?.id);
  const [handedOff, setHandedOff] = useState<Record<string, boolean>>({});
  // Null until mounted, so server and client render the same first frame.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (initialCalls.length === 0) {
    return (
      <div className="rounded border border-dashed border-line-strong p-12 text-center">
        <p className="font-medium">No calls are live right now</p>
        <p className="mt-1 text-sm text-fg-muted">Calls appear here as soon as they connect.</p>
      </div>
    );
  }

  const selected = initialCalls.find((c) => c.id === selectedId) ?? initialCalls[0];
  const elapsed = (startedAt: string) =>
    now === null ? "--:--" : formatDuration((now - Date.parse(startedAt)) / 1000);
  const stateMeta = liveStateMeta[selected.state];
  const isHandedOff = Boolean(handedOff[selected.id]);

  return (
    <div className="grid gap-px overflow-hidden rounded border border-line bg-line lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <ul className="divide-y divide-line bg-panel" aria-label="Active calls">
        {initialCalls.map((call) => {
          const active = call.id === selected.id;
          return (
            <li key={call.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedId(call.id)}
                className={cn(
                  "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 text-left transition-colors",
                  active ? "bg-raised" : "hover:bg-panel",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{call.contactName}</p>
                  <p className="mt-0.5 truncate text-sm text-fg-muted">
                    {directionLabel[call.direction]} call with {call.agentName}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="font-mono text-sm tabular-nums">{elapsed(call.startedAt)}</span>
                  <Waveform
                    bars={10}
                    height={14}
                    active={call.state !== "processing"}
                    tone={waveTone(call.state)}
                  />
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <section aria-label={`Call with ${selected.contactName}`} className="space-y-8 bg-panel p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{selected.contactName}</h2>
            <p className="mt-1 text-sm text-fg-muted">
              {selected.contactPhone} · {selected.agentName}
            </p>
          </div>
          <Badge tone={stateMeta.tone} pulse>
            {stateMeta.label}
          </Badge>
        </div>

        <div className="space-y-5">
          <div className="flex items-end justify-between gap-6">
            <span className={cn("font-mono text-4xl font-medium tabular-nums", toneText.voice)}>
              {elapsed(selected.startedAt)}
            </span>
            <Button
              variant={isHandedOff ? "secondary" : "primary"}
              onClick={() => setHandedOff((prev) => ({ ...prev, [selected.id]: !isHandedOff }))}
            >
              {isHandedOff ? "Return to agent" : "Take over call"}
            </Button>
          </div>
          <Waveform
            bars={56}
            height={64}
            active={selected.state !== "processing"}
            tone={waveTone(selected.state)}
            label={`${stateMeta.label}. Audio level`}
          />
          {isHandedOff ? (
            <p className="text-sm text-on-air">You are on the call. The agent is muted.</p>
          ) : null}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium">Transcript</h3>
          <ol aria-live="polite" className="space-y-3">
            {selected.transcript.map((line, i) => (
              <li key={i} className="grid grid-cols-[48px_56px_1fr] items-baseline gap-3">
                <span className="font-mono text-xs tabular-nums text-fg-subtle">
                  {formatDuration(line.at)}
                </span>
                <span
                  className={cn(
                    "text-xs font-medium",
                    line.speaker === "agent" ? "text-voice" : "text-fg-muted",
                  )}
                >
                  {line.speaker === "agent" ? "Agent" : "Caller"}
                </span>
                <p className="text-sm leading-relaxed">{line.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
