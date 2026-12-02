"use client";

import { useState, type FormEvent } from "react";
import { Check, Copy, Eye, EyeOff, KeyRound, Phone, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/card";
import { controlClass, Field } from "@/components/ui/field";
import { Meter } from "@/components/ui/meter";
import { cn, formatDateTime, formatNumber } from "@/lib/format";
import type { PhoneNumber, TeamMember } from "@/lib/types";

const tabs = [
  { key: "general", label: "General" },
  { key: "numbers", label: "Phone numbers" },
  { key: "team", label: "Team" },
  { key: "api", label: "API keys" },
  { key: "usage", label: "Usage & plan" },
] as const;

type TabKey = (typeof tabs)[number]["key"];

function Panel({ title, description, children, footer }: { title: string; description: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section className="surface overflow-hidden rounded border border-line">
      <div className="border-b border-line px-5 py-4">
        <h2 className="font-medium">{title}</h2>
        <p className="mt-0.5 text-sm text-fg-muted">{description}</p>
      </div>
      <div className="p-5">{children}</div>
      {footer ? <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</div> : null}
    </section>
  );
}

function GeneralPanel() {
  const [saved, setSaved] = useState(false);
  const [recording, setRecording] = useState(true);
  const [redact, setRedact] = useState(true);

  function submit(e: FormEvent) {
    e.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  const toggles = [
    { label: "Record calls", hint: "Store audio for playback and quality review for 90 days.", on: recording, set: setRecording },
    { label: "Redact sensitive data", hint: "Mask card numbers, dates of birth, and SSNs in transcripts.", on: redact, set: setRedact },
  ];

  return (
    <form onSubmit={submit}>
      <Panel
        title="Workspace"
        description="Defaults that apply to every agent in this workspace."
        footer={
          <>
            {saved ? (
              <span role="status" className="mr-auto flex items-center gap-1.5 text-sm text-voice">
                <Check className="size-4" aria-hidden /> Saved
              </span>
            ) : null}
            <Button variant="primary" type="submit">
              Save changes
            </Button>
          </>
        }
      >
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="ws-name" label="Workspace name">
            <input id="ws-name" className={controlClass} defaultValue="Northside Health" />
          </Field>
          <Field id="ws-tz" label="Business time zone" hint="Used for business hours and booking windows.">
            <select id="ws-tz" className={controlClass} defaultValue="America/New_York">
              <option value="America/New_York">Eastern Time (US)</option>
              <option value="America/Chicago">Central Time (US)</option>
              <option value="Europe/London">London</option>
              <option value="Asia/Karachi">Karachi</option>
              <option value="Asia/Dubai">Dubai</option>
            </select>
          </Field>
          <Field id="ws-hours" label="Business hours">
            <input id="ws-hours" className={controlClass} defaultValue="Mon–Fri, 08:00–18:00" />
          </Field>
          <Field id="ws-fallback" label="Fallback number" hint="Calls transfer here when an agent escalates.">
            <input id="ws-fallback" className={controlClass} defaultValue="+1 555 0100" />
          </Field>
        </div>
        <ul className="mt-6 divide-y divide-line rounded-sm border border-line">
          {toggles.map((t) => (
            <li key={t.label} className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div>
                <p className="text-sm font-medium">{t.label}</p>
                <p className="text-xs text-fg-muted">{t.hint}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={t.on}
                aria-label={t.label}
                onClick={() => t.set(!t.on)}
                className={cn(
                  "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                  t.on ? "bg-voice" : "bg-line-strong",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-5 rounded-full bg-canvas transition-transform",
                    t.on ? "translate-x-5.5" : "translate-x-0.5",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </form>
  );
}

function NumbersPanel({ numbers }: { numbers: PhoneNumber[] }) {
  return (
    <Panel
      title="Phone numbers"
      description="Each number routes to one agent. Port existing numbers or buy new ones through Twilio."
      footer={
        <Button variant="secondary">
          <Plus className="size-4" aria-hidden />
          Add number
        </Button>
      }
    >
      <ul className="divide-y divide-line rounded-sm border border-line">
        {numbers.map((n) => (
          <li key={n.number} className="flex flex-wrap items-center gap-4 px-4 py-3.5">
            <span className="grid size-9 place-items-center rounded-sm bg-voice/10 text-voice">
              <Phone className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-sm">{n.number}</p>
              <p className="text-xs text-fg-muted">
                {n.label} · {n.provider}
              </p>
            </div>
            <Badge tone="voice">{n.agentName}</Badge>
            <span className="w-24 text-right text-xs tabular-nums text-fg-muted">
              {formatNumber(n.callsToday)} calls today
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function TeamPanel({ team }: { team: TeamMember[] }) {
  const [members, setMembers] = useState(team);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();

  function invite(e: FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address");
      return;
    }
    setMembers((m) => [
      ...m,
      { name: email.split("@")[0], email, role: "Viewer", lastActive: "" },
    ]);
    setEmail("");
    setError(undefined);
  }

  return (
    <Panel title="Team" description="Supervisors can listen in and take over live calls. Viewers have read-only access.">
      <form onSubmit={invite} noValidate className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="flex-1">
          <Field id="invite" label="Invite by email" error={error}>
            <input
              id="invite"
              type="email"
              className={controlClass}
              placeholder="name@company.com"
              value={email}
              aria-invalid={Boolean(error)}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
        </div>
        <Button variant="primary" type="submit" className="sm:mt-7">
          Send invite
        </Button>
      </form>
      <ul className="divide-y divide-line rounded-sm border border-line">
        {members.map((m) => (
          <li key={m.email} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <Avatar name={m.name} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{m.name}</p>
              <p className="truncate text-xs text-fg-muted">{m.email}</p>
            </div>
            <span className="text-xs text-fg-subtle">
              {m.lastActive ? `Active ${formatDateTime(m.lastActive)}` : "Invite sent"}
            </span>
            <Badge tone={m.role === "Owner" ? "voice" : "muted"}>{m.role}</Badge>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function ApiPanel() {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  const key = "vf_live_8c2e1f4a9b7d3e6052a1c9f8";

  async function copy() {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setShown(true);
    }
  }

  return (
    <Panel title="API keys" description="Use the REST API and webhooks to start outbound calls and receive call events.">
      <div className="rounded-sm border border-line p-4">
        <div className="flex flex-wrap items-center gap-3">
          <KeyRound className="size-4 text-voice" aria-hidden />
          <p className="text-sm font-medium">Production key</p>
          <Badge tone="success" dot>
            Active
          </Badge>
          <span className="ml-auto text-xs text-fg-subtle">Created Nov 3, 2026 · Last used 2 min ago</span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <code className="flex-1 truncate rounded-sm border border-line bg-canvas px-3 py-2 font-mono text-sm">
            {shown ? key : `vf_live_${"•".repeat(20)}`}
          </code>
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide key" : "Show key"}
            className="grid size-9 place-items-center rounded-sm border border-line text-fg-muted hover:text-fg"
          >
            {shown ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={copy}
            aria-label="Copy key"
            className="grid size-9 place-items-center rounded-sm border border-line text-fg-muted hover:text-fg"
          >
            {copied ? <Check className="size-4 text-voice" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          </button>
        </div>
      </div>
      <pre className="mt-5 overflow-x-auto rounded-sm border border-line bg-canvas p-4 font-mono text-xs leading-relaxed text-fg-muted">
{`curl https://api.voicefirst.ai/v1/calls \\
  -H "Authorization: Bearer $VOICEFIRST_KEY" \\
  -d agent_id=scout \\
  -d to="+15550134"`}
      </pre>
    </Panel>
  );
}

function UsagePanel() {
  const rows = [
    { label: "Voice minutes", used: 38420, limit: 50000, unit: "min" },
    { label: "Concurrent calls", used: 18, limit: 25, unit: "" },
    { label: "Knowledge storage", used: 1.8, limit: 5, unit: "GB" },
  ];
  return (
    <Panel title="Usage & plan" description="Growth plan · renews Dec 18, 2026.">
      <ul className="space-y-6">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="flex justify-between text-sm">
              <span>{r.label}</span>
              <span className="tabular-nums text-fg-muted">
                {formatNumber(r.used)} / {formatNumber(r.limit)} {r.unit}
              </span>
            </div>
            <div className="mt-2">
              <Meter value={r.used} max={r.limit} tone={r.used / r.limit > 0.85 ? "on-air" : "voice"} label={r.label} />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function SettingsPanels({ numbers, team }: { numbers: PhoneNumber[]; team: TeamMember[] }) {
  const [tab, setTab] = useState<TabKey>("general");
  return (
    <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
      <div role="tablist" aria-label="Settings sections" aria-orientation="vertical" className="flex gap-1 overflow-x-auto lg:flex-col">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls={`panel-${t.key}`}
            onClick={() => setTab(t.key)}
            className={cn(
              "shrink-0 rounded-sm px-3 py-2 text-left text-sm transition-colors",
              tab === t.key ? "bg-voice/10 text-fg" : "text-fg-muted hover:bg-raised hover:text-fg",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="fade-in" key={tab}>
        {tab === "general" ? <GeneralPanel /> : null}
        {tab === "numbers" ? <NumbersPanel numbers={numbers} /> : null}
        {tab === "team" ? <TeamPanel team={team} /> : null}
        {tab === "api" ? <ApiPanel /> : null}
        {tab === "usage" ? <UsagePanel /> : null}
      </div>
    </div>
  );
}
