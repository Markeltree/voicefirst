"use client";

import { useState, type FormEvent } from "react";
import { FileText, Globe, HelpCircle, Plus, RefreshCw, Search, Trash2, Type, UploadCloud } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { controlClass, Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { cn, formatDateTime, formatNumber } from "@/lib/format";
import { knowledgeKindLabel, knowledgeStatusMeta } from "@/lib/labels";
import type { KnowledgeKind, KnowledgeSource } from "@/lib/types";

const kindIcon: Record<KnowledgeKind, typeof FileText> = {
  document: FileText,
  website: Globe,
  faq: HelpCircle,
  text: Type,
};

const agentNames = ["Aria", "Sage", "Scout", "Relay", "Bridge"];

function AddSourceForm({ onAdd, onCancel }: { onAdd: (s: KnowledgeSource) => void; onCancel: () => void }) {
  const [kind, setKind] = useState<"website" | "document" | "text">("website");
  const [value, setValue] = useState("");
  const [title, setTitle] = useState("");
  const [agents, setAgents] = useState<string[]>(["Aria"]);
  const [error, setError] = useState<string | undefined>();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (kind === "website" && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value.trim())) {
      setError("Enter a valid URL, such as help.example.com");
      return;
    }
    if (kind === "document" && !value) {
      setError("Choose a PDF, DOCX, or TXT file");
      return;
    }
    if (kind === "text" && (value.trim().length < 20 || !title.trim())) {
      setError("Add a title and at least 20 characters of text");
      return;
    }
    if (agents.length === 0) {
      setError("Pick at least one agent to use this source");
      return;
    }
    onAdd({
      id: `kb_${Date.now()}`,
      name: kind === "text" ? title.trim() : value.trim().replace(/^https?:\/\//, ""),
      kind,
      status: "syncing",
      chunks: 0,
      agents,
      updatedAt: new Date().toISOString(),
      sizeLabel: kind === "website" ? "Crawling…" : kind === "text" ? `${value.length} chars` : "Uploading…",
    });
  }

  const tabs = [
    { key: "website", label: "Website", icon: Globe },
    { key: "document", label: "File", icon: UploadCloud },
    { key: "text", label: "Text", icon: Type },
  ] as const;

  return (
    <form onSubmit={submit} noValidate>
      <div className="border-b border-line px-5 py-4">
        <h2 className="font-semibold">Add knowledge</h2>
        <p className="text-xs text-fg-muted">Agents search these sources mid-call to answer questions accurately.</p>
      </div>
      <div className="space-y-5 p-5">
        <div role="tablist" aria-label="Source type" className="grid grid-cols-3 gap-1 rounded-sm border border-line p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={kind === t.key}
              onClick={() => {
                setKind(t.key);
                setValue("");
                setError(undefined);
              }}
              className={cn(
                "flex items-center justify-center gap-2 rounded-[6px] py-2 text-sm transition-colors",
                kind === t.key ? "bg-raised text-fg" : "text-fg-muted hover:text-fg",
              )}
            >
              <t.icon className="size-4" aria-hidden />
              {t.label}
            </button>
          ))}
        </div>

        {kind === "website" ? (
          <Field id="kb-url" label="Website URL" hint="We crawl up to 500 pages under this path and re-sync daily." error={error}>
            <input
              id="kb-url"
              className={controlClass}
              placeholder="help.yourcompany.com"
              value={value}
              aria-invalid={Boolean(error)}
              onChange={(e) => setValue(e.target.value)}
            />
          </Field>
        ) : kind === "document" ? (
          <Field id="kb-file" label="File" hint="PDF, DOCX, or TXT up to 25 MB." error={error}>
            <label
              htmlFor="kb-file"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-sm border border-dashed border-line-strong px-4 py-8 text-center text-sm text-fg-muted hover:border-voice/50"
            >
              <UploadCloud className="size-6 text-voice" aria-hidden />
              {value || "Click to choose a file"}
            </label>
            <input
              id="kb-file"
              type="file"
              accept=".pdf,.docx,.txt"
              className="sr-only"
              onChange={(e) => setValue(e.target.files?.[0]?.name ?? "")}
            />
          </Field>
        ) : (
          <>
            <Field id="kb-title" label="Title">
              <input
                id="kb-title"
                className={controlClass}
                placeholder="Holiday opening hours"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            <Field id="kb-text" label="Content" error={error}>
              <textarea
                id="kb-text"
                rows={5}
                className={controlClass}
                placeholder="We are closed on December 25 and 26. Emergency line: …"
                value={value}
                aria-invalid={Boolean(error)}
                onChange={(e) => setValue(e.target.value)}
              />
            </Field>
          </>
        )}

        <fieldset>
          <legend className="text-sm font-medium">Used by</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {agentNames.map((name) => {
              const on = agents.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAgents((a) => (on ? a.filter((x) => x !== name) : [...a, name]))}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm transition-colors",
                    on ? "border-voice/50 bg-voice/10 text-fg" : "border-line text-fg-muted hover:text-fg",
                  )}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-4">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit">
          Add source
        </Button>
      </div>
    </form>
  );
}

export function KnowledgeManager({ initialSources }: { initialSources: KnowledgeSource[] }) {
  const [sources, setSources] = useState(initialSources);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);

  const visible = sources.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()));
  const totalChunks = sources.reduce((sum, s) => sum + s.chunks, 0);

  function resync(id: string) {
    setSources((all) => all.map((s) => (s.id === id ? { ...s, status: "syncing" } : s)));
    window.setTimeout(() => {
      setSources((all) =>
        all.map((s) =>
          s.id === id
            ? { ...s, status: "synced", chunks: s.chunks || 41, updatedAt: new Date().toISOString(), sizeLabel: s.sizeLabel.endsWith("…") ? "41 chunks" : s.sizeLabel }
            : s,
        ),
      );
    }, 2200);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Sources", formatNumber(sources.length)],
          ["Indexed chunks", formatNumber(totalChunks)],
          ["Answered from knowledge", "64%"],
          ["Unanswered questions", "37"],
        ].map(([label, value]) => (
          <div key={label} className="surface rounded border border-line p-5">
            <p className="text-sm text-fg-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sources"
            aria-label="Search sources"
            className={cn(controlClass, "pl-9")}
          />
        </div>
        <Button variant="primary" onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden />
          Add source
        </Button>
      </div>

      <div className="surface overflow-hidden rounded border border-line">
        {visible.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-fg-muted">No sources match “{query}”.</p>
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((s) => {
              const Icon = kindIcon[s.kind];
              const status = knowledgeStatusMeta[s.status];
              return (
                <li key={s.id} className="fade-in grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 md:grid-cols-[auto_minmax(0,2fr)_120px_minmax(0,1fr)_110px_auto]">
                  <span className="grid size-9 place-items-center rounded-sm bg-raised text-fg-muted">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{s.name}</p>
                    <p className="mt-0.5 text-xs text-fg-subtle">
                      {knowledgeKindLabel[s.kind]} · {s.sizeLabel} · {formatNumber(s.chunks)} chunks
                    </p>
                  </div>
                  <span className="hidden md:block">
                    <Badge tone={status.tone} pulse={s.status === "syncing"} dot={s.status !== "syncing"}>
                      {status.label}
                    </Badge>
                  </span>
                  <span className="hidden flex-wrap gap-1 md:flex">
                    {s.agents.map((a) => (
                      <span key={a} className="rounded-full border border-line px-2 py-0.5 text-[11px] text-fg-muted">
                        {a}
                      </span>
                    ))}
                  </span>
                  <span className="hidden text-xs text-fg-muted md:block">{formatDateTime(s.updatedAt)}</span>
                  <span className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => resync(s.id)}
                      disabled={s.status === "syncing"}
                      aria-label={`Re-sync ${s.name}`}
                      className="grid size-8 place-items-center rounded-sm text-fg-muted hover:bg-raised hover:text-fg disabled:opacity-40"
                    >
                      <RefreshCw className={cn("size-4", s.status === "syncing" && "animate-spin")} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSources((all) => all.filter((x) => x.id !== s.id))}
                      aria-label={`Remove ${s.name}`}
                      className="grid size-8 place-items-center rounded-sm text-fg-muted hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} label="Add knowledge">
        <AddSourceForm
          onCancel={() => setAdding(false)}
          onAdd={(source) => {
            setSources((all) => [source, ...all]);
            setAdding(false);
            resync(source.id);
          }}
        />
      </Modal>
    </div>
  );
}
