"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, PhoneCall } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/card";
import { cn, formatTime, formatWeekday } from "@/lib/format";
import { appointmentStatusMeta } from "@/lib/labels";
import type { Appointment } from "@/lib/types";

const DAY_MS = 86_400_000;
const HOURS = Array.from({ length: 10 }, (_, i) => 8 + i); // 08:00 to 17:00 UTC
const ROW_PX = 56;

/** Monday 00:00 UTC of the week containing the given time. */
function weekStart(ms: number) {
  const d = new Date(ms);
  const day = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - day * DAY_MS;
}

const blockTone: Record<Appointment["status"], string> = {
  confirmed: "border-voice/40 bg-voice/10",
  pending: "border-on-air/40 bg-on-air/10",
  rescheduled: "border-voice/25 bg-voice/5 border-dashed",
  cancelled: "border-danger/30 bg-danger/5 opacity-60 line-through",
};

export function AppointmentsView({ appointments, today }: { appointments: Appointment[]; today: string }) {
  const todayMs = Date.parse(today);
  const [start, setStart] = useState(() => weekStart(todayMs));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [calendar, setCalendar] = useState("all");

  const calendars = useMemo(
    () => Array.from(new Set(appointments.map((a) => a.calendar))).sort(),
    [appointments],
  );
  const filtered = appointments.filter((a) => calendar === "all" || a.calendar === calendar);
  const days = Array.from({ length: 7 }, (_, i) => start + i * DAY_MS);
  const inWeek = filtered.filter((a) => {
    const t = Date.parse(a.startsAt);
    return t >= start && t < start + 7 * DAY_MS;
  });
  const upcoming = filtered.filter((a) => Date.parse(a.startsAt) >= todayMs && a.status !== "cancelled");
  const selected = appointments.find((a) => a.id === selectedId) ?? upcoming[0];
  const todayKey = new Date(todayMs).toISOString().slice(0, 10);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <section aria-label="Week calendar" className="surface min-w-0 overflow-hidden rounded border border-line">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStart((s) => s - 7 * DAY_MS)}
              aria-label="Previous week"
              className="grid size-8 place-items-center rounded-sm border border-line text-fg-muted hover:bg-raised hover:text-fg"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setStart((s) => s + 7 * DAY_MS)}
              aria-label="Next week"
              className="grid size-8 place-items-center rounded-sm border border-line text-fg-muted hover:bg-raised hover:text-fg"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
            <h2 className="ml-2 text-sm font-medium">
              {formatWeekday(new Date(start).toISOString())} – {formatWeekday(new Date(start + 6 * DAY_MS).toISOString())}
            </h2>
            <button
              type="button"
              onClick={() => setStart(weekStart(todayMs))}
              className="ml-1 rounded-sm px-2 py-1 text-xs text-voice hover:bg-voice/10"
            >
              Today
            </button>
          </div>
          <select
            value={calendar}
            onChange={(e) => setCalendar(e.target.value)}
            aria-label="Calendar"
            className="h-8 rounded-sm border border-line bg-panel px-2 text-sm"
          >
            <option value="all">All calendars</option>
            {calendars.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <div className="grid min-w-190 grid-cols-[56px_repeat(7,minmax(0,1fr))]">
            <div className="border-b border-line" />
            {days.map((d) => {
              const key = new Date(d).toISOString().slice(0, 10);
              const isToday = key === todayKey;
              return (
                <div key={d} className="border-b border-l border-line px-2 py-2.5 text-center">
                  <p className="text-[11px] uppercase tracking-wide text-fg-subtle">
                    {new Date(d).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}
                  </p>
                  <p
                    className={cn(
                      "mx-auto mt-1 grid size-7 place-items-center rounded-full text-sm tabular-nums",
                      isToday ? "bg-voice font-semibold text-canvas" : "",
                    )}
                  >
                    {new Date(d).getUTCDate()}
                  </p>
                </div>
              );
            })}

            <div className="relative">
              {HOURS.map((h) => (
                <div key={h} style={{ height: ROW_PX }} className="pr-2 text-right font-mono text-[10px] text-fg-subtle">
                  <span className="-translate-y-1.5 inline-block">{String(h).padStart(2, "0")}:00</span>
                </div>
              ))}
            </div>
            {days.map((d) => {
              const items = inWeek.filter((a) => {
                const t = Date.parse(a.startsAt);
                return t >= d && t < d + DAY_MS;
              });
              return (
                <div key={d} className="relative border-l border-line" style={{ height: HOURS.length * ROW_PX }}>
                  {HOURS.map((h, i) => (
                    <div key={h} className="absolute inset-x-0 border-t border-line/60" style={{ top: i * ROW_PX }} aria-hidden />
                  ))}
                  {items.map((a) => {
                    const t = new Date(a.startsAt);
                    const minutes = (t.getUTCHours() - HOURS[0]) * 60 + t.getUTCMinutes();
                    const top = (minutes / 60) * ROW_PX;
                    const height = Math.max(26, (a.durationMin / 60) * ROW_PX - 3);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedId(a.id)}
                        aria-pressed={selected?.id === a.id}
                        className={cn(
                          "absolute inset-x-1 overflow-hidden rounded-sm border px-2 py-1 text-left text-[11px] leading-tight transition-colors",
                          blockTone[a.status],
                          selected?.id === a.id && "ring-1 ring-voice",
                        )}
                        style={{ top: top + 1, height }}
                      >
                        <span className="block truncate font-medium text-fg">{a.contactName}</span>
                        {height >= 36 ? (
                          <span className="block truncate text-fg-muted">
                            {formatTime(a.startsAt)} · {a.service}
                          </span>
                        ) : (
                          <span className="sr-only">
                            {formatTime(a.startsAt)}, {a.service}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
        <ul className="flex flex-wrap gap-4 border-t border-line px-5 py-3 text-xs text-fg-muted">
          {(Object.keys(appointmentStatusMeta) as Appointment["status"][]).map((s) => (
            <li key={s} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-sm border", blockTone[s])} aria-hidden />
              {appointmentStatusMeta[s].label}
            </li>
          ))}
          <li className="ml-auto text-fg-subtle">Times in UTC</li>
        </ul>
      </section>

      <div className="space-y-6">
        {selected ? (
          <section aria-label="Selected appointment" className="surface rounded border border-line p-5">
            <div className="flex items-center gap-3">
              <Avatar name={selected.contactName} className="size-10" />
              <div className="min-w-0">
                <p className="truncate font-medium">{selected.contactName}</p>
                <p className="text-xs text-fg-muted">{selected.contactPhone}</p>
              </div>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              {[
                ["Service", selected.service],
                ["When", `${formatWeekday(selected.startsAt)}, ${formatTime(selected.startsAt)} UTC`],
                ["Length", `${selected.durationMin} min`],
                ["Calendar", selected.calendar],
                ["Booked by", `${selected.bookedBy} (AI agent)`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-fg-muted">{k}</dt>
                  <dd className="text-right">{v}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4">
                <dt className="text-fg-muted">Status</dt>
                <dd>
                  <Badge tone={appointmentStatusMeta[selected.status].tone} dot>
                    {appointmentStatusMeta[selected.status].label}
                  </Badge>
                </dd>
              </div>
            </dl>
            {selected.callId ? (
              <Link
                href={`/calls/${selected.callId}`}
                className="mt-5 inline-flex items-center gap-2 text-sm text-voice hover:underline"
              >
                <PhoneCall className="size-4" aria-hidden />
                Listen to the booking call
              </Link>
            ) : null}
          </section>
        ) : null}

        <section aria-labelledby="upcoming-heading" className="surface rounded border border-line">
          <h2 id="upcoming-heading" className="px-5 pt-5 text-sm font-medium">
            Up next
          </h2>
          <ul className="mt-3 divide-y divide-line">
            {upcoming.slice(0, 6).map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(a.id);
                    setStart(weekStart(Date.parse(a.startsAt)));
                  }}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-raised/60"
                >
                  <span className="w-14 shrink-0 font-mono text-xs tabular-nums text-fg-muted">
                    {formatTime(a.startsAt)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{a.contactName}</span>
                    <span className="block truncate text-xs text-fg-subtle">
                      {formatWeekday(a.startsAt)} · {a.service}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      a.status === "confirmed" ? "bg-voice" : "bg-on-air",
                    )}
                    aria-label={appointmentStatusMeta[a.status].label}
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
