"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, Download, Mail, Minus, Phone, PhoneCall, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { cn, formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { leadStageMeta, leadStages } from "@/lib/labels";
import type { Lead, LeadStage } from "@/lib/types";

const signalLabels: Record<keyof Lead["signals"], string> = {
  budget: "Budget",
  authority: "Authority",
  need: "Need",
  timeline: "Timeline",
};

function downloadCsv(rows: Lead[]) {
  const header = ["Name", "Company", "Phone", "Email", "Stage", "Score", "Value", "Source", "Last contact"];
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = rows.map((l) =>
    [l.name, l.company, l.phone, l.email, leadStageMeta[l.stage].label, l.score, l.value, l.source, l.lastContactAt]
      .map(escape)
      .join(","),
  );
  const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "voicefirst-leads.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function ScoreRing({ score, size = 36 }: { score: number; size?: number }) {
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const color =
    score >= 75 ? "var(--color-voice)" : score >= 50 ? "var(--color-on-air)" : "var(--color-fg-subtle)";
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3} className="stroke-line-strong" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`}
          style={{ stroke: color }}
        />
      </svg>
      <span className="absolute text-[11px] font-semibold tabular-nums">{score}</span>
    </span>
  );
}

function LeadDetail({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const stage = leadStageMeta[lead.stage];
  return (
    <>
      <div className="flex items-start justify-between gap-4 border-b border-line p-5">
        <div className="flex items-center gap-3">
          <Avatar name={lead.name} className="size-10 text-xs" />
          <div>
            <h2 className="font-semibold">{lead.name}</h2>
            <p className="text-sm text-fg-muted">{lead.company}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lead"
          className="grid size-8 place-items-center rounded-sm text-fg-muted hover:bg-raised hover:text-fg"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <div className="space-y-6 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <ScoreRing score={lead.score} size={56} />
          <div className="space-y-1.5">
            <Badge tone={stage.tone} dot>
              {stage.label}
            </Badge>
            <p className="text-sm text-fg-muted">
              Est. value <span className="font-medium text-fg">{formatCurrency(lead.value)}</span>
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-medium uppercase tracking-wide text-fg-subtle">
            Qualification signals
          </h3>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {(Object.keys(signalLabels) as Array<keyof Lead["signals"]>).map((key) => {
              const ok = lead.signals[key];
              return (
                <li
                  key={key}
                  className={cn(
                    "flex items-center gap-2 rounded-sm border px-3 py-2 text-sm",
                    ok ? "border-voice/25 bg-voice/5" : "border-line text-fg-muted",
                  )}
                >
                  {ok ? (
                    <Check className="size-3.5 text-voice" aria-label="Confirmed" />
                  ) : (
                    <Minus className="size-3.5" aria-label="Not confirmed" />
                  )}
                  {signalLabels[key]}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-medium uppercase tracking-wide text-fg-subtle">Agent notes</h3>
          <p className="mt-2 text-sm leading-relaxed">{lead.note}</p>
          <p className="mt-2 text-xs text-fg-subtle">
            {lead.agentName} · {formatDateTime(lead.lastContactAt)} UTC · {lead.source}
          </p>
        </div>

        <dl className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-fg-muted">
            <Phone className="size-3.5" aria-hidden />
            <dt className="sr-only">Phone</dt>
            <dd>{lead.phone}</dd>
          </div>
          <div className="flex items-center gap-2 text-fg-muted">
            <Mail className="size-3.5" aria-hidden />
            <dt className="sr-only">Email</dt>
            <dd>{lead.email}</dd>
          </div>
        </dl>

        {lead.lastCallId ? (
          <Link
            href={`/calls/${lead.lastCallId}`}
            className="inline-flex items-center gap-2 text-sm text-voice hover:underline"
          >
            <PhoneCall className="size-4" aria-hidden />
            Open the qualifying call
          </Link>
        ) : null}
      </div>
    </>
  );
}

export function LeadsBrowser({ leads }: { leads: Lead[] }) {
  const [stage, setStage] = useState<LeadStage | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"score" | "recent" | "value">("score");
  const [openId, setOpenId] = useState<string | null>(null);

  const byStage = useMemo(
    () =>
      leadStages.map((s) => {
        const items = leads.filter((l) => l.stage === s);
        return { stage: s, count: items.length, value: items.reduce((sum, l) => sum + l.value, 0) };
      }),
    [leads],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads
      .filter((l) => stage === "all" || l.stage === stage)
      .filter((l) => !q || `${l.name} ${l.company} ${l.email}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "score"
          ? b.score - a.score
          : sort === "value"
            ? b.value - a.value
            : b.lastContactAt.localeCompare(a.lastContactAt),
      );
  }, [leads, stage, query, sort]);

  const open = leads.find((l) => l.id === openId);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {byStage.map((s) => {
          const meta = leadStageMeta[s.stage];
          const active = stage === s.stage;
          return (
            <button
              key={s.stage}
              type="button"
              aria-pressed={active}
              onClick={() => setStage(active ? "all" : s.stage)}
              className={cn(
                "surface rounded border p-4 text-left transition-colors",
                active ? "border-voice/50" : "border-line hover:border-line-strong",
              )}
            >
              <span className="flex items-center justify-between text-xs text-fg-muted">
                {meta.label}
                <span className={cn("size-1.5 rounded-full", active ? "bg-voice" : "bg-line-strong")} aria-hidden />
              </span>
              <span className="mt-2 block text-2xl font-semibold tabular-nums">{s.count}</span>
              <span className="mt-1 block text-xs tabular-nums text-fg-subtle">{formatCurrency(s.value)}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, company, or email"
            aria-label="Search leads"
            className={cn(controlClass, "pl-9")}
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          aria-label="Sort leads"
          className={cn(controlClass, "sm:w-48")}
        >
          <option value="score">Sort by score</option>
          <option value="recent">Most recent contact</option>
          <option value="value">Highest value</option>
        </select>
        <Button variant="secondary" onClick={() => downloadCsv(visible)} disabled={visible.length === 0}>
          <Download className="size-4" aria-hidden />
          Export CSV
        </Button>
      </div>

      <div className="surface overflow-hidden rounded border border-line">
        <div
          aria-hidden
          className="hidden grid-cols-[minmax(0,2fr)_80px_140px_minmax(0,1fr)_110px_130px] gap-4 border-b border-line px-5 py-2.5 text-xs font-medium text-fg-muted md:grid"
        >
          <span>Lead</span>
          <span>Score</span>
          <span>Stage</span>
          <span>Signals</span>
          <span className="text-right">Value</span>
          <span className="text-right">Last contact</span>
        </div>
        {visible.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-fg-muted">No leads match these filters.</p>
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((lead) => {
              const meta = leadStageMeta[lead.stage];
              const confirmed = Object.values(lead.signals).filter(Boolean).length;
              return (
                <li key={lead.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(lead.id)}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-raised/60 md:grid-cols-[minmax(0,2fr)_80px_140px_minmax(0,1fr)_110px_130px] md:gap-4"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Avatar name={lead.name} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{lead.name}</span>
                        <span className="block truncate text-xs text-fg-muted">{lead.company}</span>
                      </span>
                    </span>
                    <span>
                      <ScoreRing score={lead.score} />
                    </span>
                    <span className="hidden md:block">
                      <Badge tone={meta.tone} dot>
                        {meta.label}
                      </Badge>
                    </span>
                    <span className="hidden items-center gap-1 md:flex" aria-label={`${confirmed} of 4 signals confirmed`}>
                      {Object.values(lead.signals).map((ok, i) => (
                        <span key={i} className={cn("h-1.5 w-6 rounded-full", ok ? "bg-voice" : "bg-line-strong")} />
                      ))}
                      <span className="ml-2 text-xs tabular-nums text-fg-subtle">{confirmed}/4</span>
                    </span>
                    <span className="hidden text-right text-sm tabular-nums md:block">{formatCurrency(lead.value)}</span>
                    <span className="hidden text-right text-xs text-fg-muted md:block">
                      {formatDateTime(lead.lastContactAt)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="border-t border-line px-5 py-3 text-xs text-fg-subtle">
          Showing {formatNumber(visible.length)} of {formatNumber(leads.length)} leads · Times in UTC
        </p>
      </div>

      <Modal open={Boolean(open)} onClose={() => setOpenId(null)} label="Lead details">
        {open ? <LeadDetail lead={open} onClose={() => setOpenId(null)} /> : null}
      </Modal>
    </div>
  );
}
