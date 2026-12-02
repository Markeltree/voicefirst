"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/format";
import type { Integration, IntegrationCategory } from "@/lib/types";

const categories: Array<IntegrationCategory | "All"> = ["All", "Telephony", "CRM", "Calendar", "Messaging", "Automation"];

export function IntegrationsGrid({ initial }: { initial: Integration[] }) {
  const [items, setItems] = useState(initial);
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [pending, setPending] = useState<string | null>(null);

  const visible = items.filter((i) => category === "All" || i.category === category);
  const connectedCount = items.filter((i) => i.connected).length;

  function toggle(id: string) {
    setPending(id);
    window.setTimeout(() => {
      setItems((all) =>
        all.map((i) =>
          i.id === id ? { ...i, connected: !i.connected, detail: i.connected ? undefined : "Connected just now" } : i,
        ),
      );
      setPending(null);
    }, 900);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Category" className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-3 py-1 text-sm transition-colors",
                category === c ? "border-voice/50 bg-voice/10 text-fg" : "border-line text-fg-muted hover:text-fg",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="text-sm text-fg-muted">
          <span className="font-medium text-fg">{connectedCount}</span> of {items.length} connected
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((i) => (
          <li
            key={i.id}
            className={cn(
              "surface flex flex-col rounded border p-5 transition-colors",
              i.connected ? "border-voice/25" : "border-line",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  "grid size-11 place-items-center rounded-sm font-mono text-sm font-semibold ring-1",
                  i.connected ? "bg-voice/10 text-voice ring-voice/30" : "bg-raised text-fg-muted ring-line-strong",
                )}
                aria-hidden
              >
                {i.mark}
              </span>
              {i.connected ? (
                <Badge tone="success">
                  <Check className="size-3" aria-hidden />
                  Connected
                </Badge>
              ) : (
                <Badge>{i.category}</Badge>
              )}
            </div>
            <h3 className="mt-4 font-medium">{i.name}</h3>
            <p className="mt-1 flex-1 text-sm leading-relaxed text-fg-muted">{i.description}</p>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
              <span className="text-xs text-fg-subtle">{i.detail ?? "Not connected"}</span>
              <Button
                variant={i.connected ? "ghost" : "secondary"}
                onClick={() => toggle(i.id)}
                disabled={pending === i.id}
                className="h-8 px-3 text-xs"
              >
                {pending === i.id ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
                {i.connected ? "Disconnect" : "Connect"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
