"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Waveform } from "@/components/ui/waveform";
import { cn, formatNumber } from "@/lib/format";
import { isActive, navGroups } from "./nav";

const LIVE_COUNT_POLL_MS = 15_000;

/** Polls the live call count. Keeps the last known value if a request fails. */
export function useLiveCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/live-count", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { count: number };
        if (active) setCount(data.count);
      } catch {
        // Keep the last known count; the next poll retries.
      }
    }

    load();
    const id = window.setInterval(load, LIVE_COUNT_POLL_MS);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, []);

  return count;
}

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-8 place-items-center rounded-sm bg-voice/10 ring-1 ring-voice/30",
        className,
      )}
      aria-hidden
    >
      <svg width="18" height="18" viewBox="0 0 24 24" className="text-voice">
        {[
          [3, 8],
          [7, 14],
          [11, 20],
          [15, 12],
          [19, 6],
        ].map(([x, h], i) => (
          <rect key={i} x={x} y={12 - h / 2} width="2.5" height={h} rx="1.25" fill="currentColor" />
        ))}
      </svg>
    </span>
  );
}

export function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 rounded-sm">
      <Logo />
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight">VoiceFirst</span>
        <span className="block text-[11px] text-fg-subtle">AI voice agents</span>
      </span>
    </Link>
  );
}

/** Navigation shared by the desktop sidebar and the mobile drawer. */
export function NavLinks({
  liveCount,
  onNavigate,
}: {
  liveCount: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="space-y-6">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-fg-subtle">
            {group.label}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-voice/10 text-fg"
                        : "text-fg-muted hover:bg-raised hover:text-fg",
                    )}
                  >
                    {active ? (
                      <span
                        className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-voice"
                        aria-hidden
                      />
                    ) : null}
                    <item.icon
                      className={cn("size-4 shrink-0", active ? "text-voice" : "")}
                      aria-hidden
                    />
                    {item.label}
                    {item.href === "/live" && liveCount > 0 ? (
                      <span className="ml-auto flex items-center gap-1.5 rounded-full bg-on-air/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-on-air">
                        <span className="size-1.5 rounded-full bg-on-air" aria-hidden />
                        {formatNumber(liveCount)}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function OnAirCard({ liveCount }: { liveCount: number }) {
  return (
    <div className="surface rounded border border-line p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-fg-muted">On air now</span>
        <span className="font-mono font-medium tabular-nums text-voice">
          {formatNumber(liveCount)}
        </span>
      </div>
      <Waveform className="mt-3" bars={22} height={22} active={liveCount > 0} tone="voice" />
      <p className="mt-3 text-[11px] text-fg-subtle">4 agents deployed · 4 numbers</p>
    </div>
  );
}

export function Sidebar() {
  const liveCount = useLiveCount();

  return (
    <aside className="hidden border-r border-line bg-panel md:sticky md:top-0 md:flex md:h-dvh md:w-64 md:shrink-0 md:flex-col">
      <div className="px-5 py-5">
        <Brand />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-2">
        <NavLinks liveCount={liveCount} />
      </div>
      <div className="p-3">
        <OnAirCard liveCount={liveCount} />
      </div>
    </aside>
  );
}
