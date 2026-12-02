"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { CallTable } from "@/components/calls/call-table";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/field";
import { cn, formatNumber } from "@/lib/format";
import { directionLabel, outcomeMeta } from "@/lib/labels";
import type { CallListItem, CallOutcome, Direction } from "@/lib/types";

type DirectionFilter = "all" | Direction;
const outcomes = Object.keys(outcomeMeta) as CallOutcome[];

export function CallsBrowser({ calls }: { calls: CallListItem[] }) {
  const [query, setQuery] = useState("");
  const [direction, setDirection] = useState<DirectionFilter>("all");
  const [outcome, setOutcome] = useState<"all" | CallOutcome>("all");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return calls.filter(
      (call) =>
        (direction === "all" || call.direction === direction) &&
        (outcome === "all" || call.outcome === outcome) &&
        (!term ||
          [call.contactName, call.contactPhone, call.agentName].some((value) =>
            value.toLowerCase().includes(term),
          )),
    );
  }, [calls, query, direction, outcome]);

  const filtersActive = query !== "" || direction !== "all" || outcome !== "all";

  function clearFilters() {
    setQuery("");
    setDirection("all");
    setOutcome("all");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search calls</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, number, or agent"
            className={cn(controlClass, "pl-9")}
          />
        </label>

        <div role="group" aria-label="Direction" className="inline-flex shrink-0 rounded-sm border border-line p-0.5">
          {(["all", "inbound", "outbound"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={direction === value}
              onClick={() => setDirection(value)}
              className={cn(
                "rounded-sm px-3 py-1.5 text-sm transition-colors",
                direction === value ? "bg-raised text-fg" : "text-fg-muted hover:text-fg",
              )}
            >
              {value === "all" ? "All" : directionLabel[value]}
            </button>
          ))}
        </div>

        <select
          aria-label="Outcome"
          value={outcome}
          onChange={(e) => setOutcome(e.target.value as "all" | CallOutcome)}
          className={cn(controlClass, "md:w-44")}
        >
          <option value="all">All outcomes</option>
          {outcomes.map((value) => (
            <option key={value} value={value}>
              {outcomeMeta[value].label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-h-8 items-center justify-between text-sm text-fg-muted">
        <span aria-live="polite" className="tabular-nums">
          {formatNumber(filtered.length)} of {formatNumber(calls.length)} calls
        </span>
        {filtersActive ? (
          <Button variant="ghost" className="h-8 px-2" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <CallTable calls={filtered} />
      ) : (
        <div className="rounded border border-dashed border-line-strong p-12 text-center text-sm text-fg-muted">
          No calls match these filters.
        </div>
      )}
    </div>
  );
}
