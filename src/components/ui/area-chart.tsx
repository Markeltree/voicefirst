// Server-rendered SVG chart. No client JavaScript needed.

type Series = {
  name: string;
  values: number[];
  kind: "area" | "line";
  color: "voice" | "muted";
};

type AreaChartProps = {
  labels: string[];
  series: Series[];
  /** Describes the chart for screen readers. */
  summary: string;
};

const W = 720;
const H = 260;
const PAD = { left: 44, right: 8, top: 12, bottom: 28 };

/** Rounds the top of the y-axis up to a clean multiple of 50 in four steps. */
function niceMax(value: number) {
  const step = Math.max(1, Math.ceil((value * 1.1) / 4 / 50)) * 50;
  return step * 4;
}

export function AreaChart({ labels, series, summary }: AreaChartProps) {
  const n = labels.length;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const max = niceMax(Math.max(1, ...series.flatMap((s) => s.values)));
  const baseline = PAD.top + innerH;

  const x = (i: number) => PAD.left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;

  const linePath = (values: number[]) =>
    values
      .map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
      .join(" ");

  const areaPath = (values: number[]) =>
    `${linePath(values)} L${x(n - 1).toFixed(1)} ${baseline} L${x(0).toFixed(1)} ${baseline} Z`;

  const ticks = [0, 1, 2, 3, 4].map((i) => (max / 4) * i);
  const labelEvery = Math.max(1, Math.ceil(n / 6));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className="h-auto w-full">
      <defs>
        <linearGradient id="voice-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--color-voice)", stopOpacity: 0.28 }} />
          <stop offset="100%" style={{ stopColor: "var(--color-voice)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>

      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-line" />
          <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-fg-subtle text-[11px] tabular-nums">
            {Math.round(t)}
          </text>
        </g>
      ))}

      {series.map((s) => {
        const stroke = s.color === "voice" ? "var(--color-voice)" : "var(--color-fg-muted)";
        return (
          <g key={s.name}>
            {s.kind === "area" ? <path d={areaPath(s.values)} fill="url(#voice-area)" /> : null}
            <path
              d={linePath(s.values)}
              fill="none"
              strokeWidth={s.kind === "area" ? 2 : 1.5}
              strokeDasharray={s.kind === "line" ? "4 4" : undefined}
              strokeLinejoin="round"
              style={{ stroke }}
            />
          </g>
        );
      })}

      {labels.map((label, i) =>
        i % labelEvery === 0 || i === n - 1 ? (
          <text
            key={`${label}-${i}`}
            x={x(i)}
            y={H - 8}
            textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
            className="fill-fg-subtle text-[11px]"
          >
            {label}
          </text>
        ) : null,
      )}
    </svg>
  );
}
