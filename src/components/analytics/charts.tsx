// Server-rendered SVG and HTML charts for the analytics page.
// Hover details use native <title> tooltips, so no client JavaScript is needed.
import { formatDay, formatNumber } from "@/lib/format";
import type { Analytics } from "@/lib/types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Calls by weekday and hour. One hue, lighter to stronger with volume. */
export function Heatmap({ data }: { data: number[][] }) {
  const max = Math.max(1, ...data.flat());
  const peak = data
    .flatMap((row, d) => row.map((v, h) => ({ v, d, h })))
    .reduce((a, b) => (b.v > a.v ? b : a));

  return (
    <div>
      <div className="overflow-x-auto">
        <div className="min-w-[620px]">
          <div className="grid grid-cols-[36px_repeat(24,minmax(0,1fr))] gap-[2px]">
            <span />
            {Array.from({ length: 24 }, (_, h) => (
              <span key={h} className="pb-1 text-center font-mono text-[9px] text-fg-subtle">
                {h % 3 === 0 ? String(h).padStart(2, "0") : ""}
              </span>
            ))}
            {data.map((row, d) => (
              <div key={d} className="contents">
                <span className="pr-2 text-right text-[11px] leading-[22px] text-fg-subtle">{DAYS[d]}</span>
                {row.map((v, h) => (
                  <span
                    key={h}
                    className="h-[22px] rounded-[3px]"
                    title={`${DAYS[d]} ${String(h).padStart(2, "0")}:00 UTC · ${formatNumber(v)} calls`}
                    style={{
                      background: `color-mix(in oklab, var(--color-voice) ${Math.round(6 + (v / max) * 88)}%, var(--color-raised))`,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-fg-muted">
        <span>
          Busiest hour: <span className="text-fg">{DAYS[peak.d]} {String(peak.h).padStart(2, "0")}:00</span> ·{" "}
          {formatNumber(peak.v)} calls
        </span>
        <span className="flex items-center gap-2">
          Fewer
          <span
            className="h-2 w-24 rounded-full"
            style={{ background: "linear-gradient(90deg, var(--color-raised), var(--color-voice))" }}
            aria-hidden
          />
          More
        </span>
      </div>
    </div>
  );
}

const sentimentKeys = [
  { key: "positive", label: "Positive", color: "var(--color-voice)" },
  { key: "neutral", label: "Neutral", color: "var(--color-line-strong)" },
  { key: "negative", label: "Negative", color: "var(--color-danger)" },
] as const;

/** 100% stacked bars per day, positive at the base. */
export function SentimentBars({ data }: { data: Analytics["sentiment"] }) {
  const W = 640;
  const H = 200;
  const pad = { top: 8, bottom: 24, left: 32, right: 4 };
  const innerH = H - pad.top - pad.bottom;
  const slot = (W - pad.left - pad.right) / data.length;
  const barW = Math.min(26, slot - 6);
  const last = data[data.length - 1];
  const lastTotal = last.positive + last.neutral + last.negative;

  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-4 text-xs text-fg-muted">
        {sentimentKeys.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
            {s.label}
          </li>
        ))}
      </ul>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Daily call sentiment for the last ${data.length} days. Latest day: ${Math.round((last.positive / lastTotal) * 100)}% positive.`}
      >
        {[0, 50, 100].map((t) => {
          const y = pad.top + innerH - (t / 100) * innerH;
          return (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} className="stroke-line" />
              <text x={pad.left - 6} y={y + 3} textAnchor="end" className="fill-fg-subtle text-[10px]">
                {t}%
              </text>
            </g>
          );
        })}
        {data.map((day, i) => {
          const total = day.positive + day.neutral + day.negative;
          const x = pad.left + i * slot + (slot - barW) / 2;
          let y = pad.top + innerH;
          return (
            <g key={day.date}>
              <title>
                {`${formatDay(`${day.date}T00:00:00Z`)}: ${Math.round((day.positive / total) * 100)}% positive, ${Math.round((day.neutral / total) * 100)}% neutral, ${Math.round((day.negative / total) * 100)}% negative`}
              </title>
              {sentimentKeys.map((s) => {
                const h = (day[s.key] / total) * innerH;
                y -= h;
                return (
                  <rect
                    key={s.key}
                    x={x}
                    y={y + 1}
                    width={barW}
                    height={Math.max(0, h - 2)}
                    rx={2}
                    style={{ fill: s.color }}
                  />
                );
              })}
              {i % 2 === 0 || i === data.length - 1 ? (
                <text x={x + barW / 2} y={H - 6} textAnchor="middle" className="fill-fg-subtle text-[10px]">
                  {formatDay(`${day.date}T00:00:00Z`)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function IntentBars({ data }: { data: Analytics["intents"] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <ul className="space-y-4">
      {data.map((d) => (
        <li key={d.intent} title={`${d.intent}: ${formatNumber(d.count)} calls`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span>{d.intent}</span>
            <span className="tabular-nums text-fg-muted">
              {formatNumber(d.count)} <span className="text-fg-subtle">{Math.round((d.count / total) * 100)}%</span>
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-raised">
            <div className="h-full rounded-full bg-voice" style={{ width: `${(d.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** One segmented bar for the response-time budget, with a labeled legend. */
export function LatencyBar({ data }: { data: Analytics["latency"] }) {
  const total = data.reduce((s, d) => s + d.ms, 0);
  const shades = [100, 72, 48, 28];
  return (
    <div>
      <p className="text-3xl font-semibold tabular-nums">
        {total}
        <span className="ml-1 text-base font-normal text-fg-muted">ms</span>
      </p>
      <p className="mt-1 text-xs text-fg-subtle">Median time from caller silence to agent speech</p>
      <div className="mt-5 flex h-3 gap-[2px] overflow-hidden rounded-full">
        {data.map((d, i) => (
          <span
            key={d.label}
            title={`${d.label}: ${d.ms} ms`}
            className="h-full first:rounded-l-full last:rounded-r-full"
            style={{
              width: `${(d.ms / total) * 100}%`,
              background: `color-mix(in oklab, var(--color-voice) ${shades[i] ?? 20}%, var(--color-raised))`,
            }}
          />
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span
              className="size-2.5 shrink-0 rounded-sm"
              style={{ background: `color-mix(in oklab, var(--color-voice) ${shades[i] ?? 20}%, var(--color-raised))` }}
              aria-hidden
            />
            <span className="text-fg-muted">{d.label}</span>
            <span className="ml-auto tabular-nums">{d.ms} ms</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
