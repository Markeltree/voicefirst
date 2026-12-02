"use client";

import { Square, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, controlClass, describedBy } from "@/components/ui/field";
import { Waveform } from "@/components/ui/waveform";
import { saveAgent } from "@/lib/actions/agents";
import { cn, formatDuration, formatNumber, formatPercent } from "@/lib/format";
import {
  agentRoles,
  agentStatusMeta,
  languageOptions,
  toolMeta,
  voiceOptions,
} from "@/lib/labels";
import type { Agent, AgentTool } from "@/lib/types";
import { validateAgent } from "@/lib/validation";

const toolOrder = Object.keys(toolMeta) as AgentTool[];

type Feedback = { tone: "success" | "danger"; text: string } | null;

type AgentEditorProps = {
  agent: Agent;
  mode: "create" | "edit";
};

export function AgentEditor({ agent, mode }: AgentEditorProps) {
  const router = useRouter();
  const [baseline, setBaseline] = useState(agent);
  const [draft, setDraft] = useState(agent);
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [isPending, startTransition] = useTransition();

  const errors = validateAgent(draft);
  const visibleErrors = submitted ? errors : {};
  const isDirty = JSON.stringify(draft) !== JSON.stringify(baseline);

  const greetingHint = `${formatNumber(draft.greeting.length)} of 240 characters`;
  const instructionsHint = "Describe the job, the limits, and when to hand off to a person.";
  const escalationHint = "Optional. Leave empty if the agent should never transfer.";

  function update<K extends keyof Agent>(key: K, value: Agent[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setFeedback(null);
  }

  function toggleTool(tool: AgentTool) {
    const next = draft.tools.includes(tool)
      ? draft.tools.filter((t) => t !== tool)
      : [...draft.tools, tool];
    update("tools", next);
  }

  function discard() {
    setDraft(baseline);
    setSubmitted(false);
    setFeedback(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.keys(errors).length > 0) {
      setFeedback({ tone: "danger", text: "Fix the highlighted fields before saving." });
      return;
    }

    startTransition(async () => {
      const result = await saveAgent(draft);
      if (!result.ok) {
        setFeedback({ tone: "danger", text: result.error });
        return;
      }
      setBaseline(result.agent);
      setDraft(result.agent);
      setSubmitted(false);
      setFeedback({ tone: "success", text: "Changes saved." });
      if (mode === "create") router.replace(`/agents/${result.agent.id}`);
    });
  }

  const status = agentStatusMeta[draft.status];

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-10">
        <section className="space-y-5">
          <div>
            <h2 className="text-base font-semibold">Identity</h2>
            <p className="mt-1 text-sm text-fg-muted">How the agent introduces itself and who it speaks as.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="agent-name" label="Name" error={visibleErrors.name}>
              <input
                id="agent-name"
                value={draft.name}
                onChange={(e) => update("name", e.target.value)}
                aria-invalid={!!visibleErrors.name}
                aria-describedby={describedBy("agent-name", visibleErrors.name)}
                className={controlClass}
                maxLength={60}
                autoComplete="off"
              />
            </Field>
            <Field id="agent-role" label="Role">
              <select
                id="agent-role"
                value={draft.role}
                onChange={(e) => update("role", e.target.value as Agent["role"])}
                className={controlClass}
              >
                {agentRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="agent-voice" label="Voice">
              <select
                id="agent-voice"
                value={draft.voice}
                onChange={(e) => update("voice", e.target.value)}
                className={controlClass}
              >
                {voiceOptions.map((voice) => (
                  <option key={voice.value} value={voice.value}>
                    {voice.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="agent-language" label="Language">
              <select
                id="agent-language"
                value={draft.language}
                onChange={(e) => update("language", e.target.value)}
                className={controlClass}
              >
                {languageOptions.map((language) => (
                  <option key={language.value} value={language.value}>
                    {language.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </section>

        <section className="space-y-5">
          <div>
            <h2 className="text-base font-semibold">Conversation</h2>
            <p className="mt-1 text-sm text-fg-muted">What the agent says first, and how it handles the call.</p>
          </div>
          <Field
            id="agent-greeting"
            label="Greeting"
            error={visibleErrors.greeting}
            hint={greetingHint}
          >
            <textarea
              id="agent-greeting"
              rows={3}
              value={draft.greeting}
              onChange={(e) => update("greeting", e.target.value)}
              aria-invalid={!!visibleErrors.greeting}
              aria-describedby={describedBy("agent-greeting", visibleErrors.greeting, greetingHint)}
              className={cn(controlClass, "resize-y leading-relaxed")}
            />
          </Field>
          <Field
            id="agent-instructions"
            label="Instructions"
            error={visibleErrors.instructions}
            hint={instructionsHint}
          >
            <textarea
              id="agent-instructions"
              rows={8}
              value={draft.instructions}
              onChange={(e) => update("instructions", e.target.value)}
              aria-invalid={!!visibleErrors.instructions}
              aria-describedby={describedBy("agent-instructions", visibleErrors.instructions, instructionsHint)}
              className={cn(controlClass, "resize-y leading-relaxed")}
            />
          </Field>
        </section>

        <fieldset className="space-y-4">
          <legend className="text-base font-semibold">Tools</legend>
          <p className="text-sm text-fg-muted">Actions the agent can take during a call.</p>
          <ul className="divide-y divide-line overflow-hidden rounded border border-line">
            {toolOrder.map((tool) => {
              const checked = draft.tools.includes(tool);
              return (
                <li key={tool}>
                  <label className="flex cursor-pointer items-start gap-4 px-4 py-3.5 transition-colors hover:bg-panel">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTool(tool)}
                      className="mt-1 size-4 shrink-0 accent-voice"
                    />
                    <span>
                      <span className="block text-sm font-medium">{toolMeta[tool].label}</span>
                      <span className="mt-0.5 block text-sm text-fg-muted">{toolMeta[tool].hint}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <section className="space-y-5">
          <div>
            <h2 className="text-base font-semibold">Escalation</h2>
            <p className="mt-1 text-sm text-fg-muted">Where the call goes when the agent cannot help.</p>
          </div>
          <Field
            id="agent-escalation"
            label="Escalation number"
            error={visibleErrors.escalationNumber}
            hint={escalationHint}
          >
            <input
              id="agent-escalation"
              type="tel"
              value={draft.escalationNumber}
              onChange={(e) => update("escalationNumber", e.target.value)}
              aria-invalid={!!visibleErrors.escalationNumber}
              aria-describedby={describedBy("agent-escalation", visibleErrors.escalationNumber, escalationHint)}
              className={cn(controlClass, "md:max-w-xs")}
            />
          </Field>
        </section>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <Button
            type="submit"
            variant="primary"
            disabled={isPending || (mode === "edit" && !isDirty)}
          >
            {isPending ? "Saving…" : mode === "create" ? "Create agent" : "Save changes"}
          </Button>
          <Button variant="ghost" onClick={discard} disabled={!isDirty || isPending}>
            Discard changes
          </Button>
          {feedback ? (
            <p
              role="status"
              className={cn("text-sm", feedback.tone === "success" ? "text-success" : "text-danger")}
            >
              {feedback.text}
            </p>
          ) : null}
        </div>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
        <section className="space-y-4 surface rounded border border-line p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium">Greeting preview</h2>
            <Badge tone={status.tone} dot>
              {status.label}
            </Badge>
          </div>
          <GreetingPreview text={draft.greeting} />
        </section>

        {mode === "edit" ? (
          <section className="space-y-3 surface rounded border border-line p-5">
            <h2 className="text-sm font-medium">Last 30 days</h2>
            <dl className="divide-y divide-line text-sm">
              <UsageRow label="Calls">
                {draft.metrics.calls30d ? formatNumber(draft.metrics.calls30d) : "—"}
              </UsageRow>
              <UsageRow label="Booking rate">
                {draft.metrics.bookingRate === null || !draft.metrics.calls30d
                  ? "—"
                  : formatPercent(draft.metrics.bookingRate)}
              </UsageRow>
              <UsageRow label="Containment">
                {draft.metrics.calls30d ? formatPercent(draft.metrics.containment) : "—"}
              </UsageRow>
              <UsageRow label="Avg handle time">
                {draft.metrics.avgHandleSec ? formatDuration(draft.metrics.avgHandleSec) : "—"}
              </UsageRow>
            </dl>
          </section>
        ) : null}
      </aside>
    </form>
  );
}

function UsageRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  );
}

const noop = () => () => {};

/** Plays the greeting with the browser's speech voice. Not the production voice. */
function GreetingPreview({ text }: { text: string }) {
  const supported = useSyncExternalStore(
    noop,
    () => "speechSynthesis" in window,
    () => false,
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.speak(utterance);
    setSpeaking(true);
  }

  const hasText = text.trim().length > 0;

  return (
    <div className="space-y-4">
      <blockquote className="rounded border-l-2 border-voice bg-canvas p-4 text-sm leading-relaxed">
        {hasText ? text : "Add a greeting to preview it."}
      </blockquote>
      <div className="flex items-center gap-4">
        <Waveform bars={28} height={28} active={speaking} className="min-w-0 flex-1" />
        <Button
          type="button"
          onClick={toggle}
          disabled={!supported || !hasText}
          className="shrink-0"
        >
          {speaking ? <Square className="size-3.5" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
          {speaking ? "Stop" : "Play"}
        </Button>
      </div>
      {!supported ? (
        <p className="text-xs text-fg-subtle">Speech preview is not available in this browser.</p>
      ) : null}
    </div>
  );
}
