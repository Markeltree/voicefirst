"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX, Wrench, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Waveform } from "@/components/ui/waveform";
import { cn, formatDuration } from "@/lib/format";
import type { AgentRole } from "@/lib/types";

export type TestAgent = {
  id: string;
  name: string;
  role: AgentRole;
  greeting: string;
  voice: string;
};

type Speaker = "agent" | "caller" | "tool";
type Step = { speaker: Speaker; text: string; pauseMs: number };
type Line = { speaker: Speaker; text: string; at: number };
type Phase = "idle" | "connecting" | "active" | "ended";

/** Scripted caller for each role. The agent's own greeting always opens the call. */
const scripts: Record<AgentRole, Omit<Step, "pauseMs">[]> = {
  "Appointment booking": [
    { speaker: "caller", text: "Hi, I'd like to book a cleaning sometime next week." },
    { speaker: "agent", text: "Of course. Can I have your full name and date of birth?" },
    { speaker: "caller", text: "Sam Taylor, June 12, 1990." },
    { speaker: "tool", text: "calendar.find_slots · 3 open slots next week" },
    { speaker: "agent", text: "Thanks, Sam. I have Tuesday at 9:30 or Wednesday at 2 o'clock. Which works better?" },
    { speaker: "caller", text: "Tuesday at 9:30, please." },
    { speaker: "tool", text: "calendar.book · Tue 09:30 with Dr. Patel" },
    { speaker: "tool", text: "sms.send · confirmation to +1 555 0164" },
    { speaker: "agent", text: "You're booked for Tuesday at 9:30. I've texted you the details. Anything else?" },
    { speaker: "caller", text: "No, that's perfect. Thanks!" },
  ],
  "Inbound support": [
    { speaker: "caller", text: "Hi, my order hasn't arrived and it's been a week." },
    { speaker: "agent", text: "Sorry about that. What's the email on your account?" },
    { speaker: "caller", text: "sam.taylor@example.com." },
    { speaker: "tool", text: "crm.lookup · order #48213 found" },
    { speaker: "agent", text: "Thanks. Order 48213 shipped Monday and it's out for delivery today, before 6 p.m." },
    { speaker: "caller", text: "Great, that's all I needed." },
    { speaker: "tool", text: "crm.log_call · resolved, sentiment positive" },
    { speaker: "agent", text: "Glad I could help. I've emailed you the tracking link. Have a good day." },
  ],
  "Lead qualification": [
    { speaker: "caller", text: "Sure, I have a couple of minutes." },
    { speaker: "agent", text: "Great. How many people would use the tool day to day?" },
    { speaker: "caller", text: "About thirty, across sales and support." },
    { speaker: "agent", text: "And when are you hoping to have something in place?" },
    { speaker: "caller", text: "Ideally by the end of next quarter." },
    { speaker: "tool", text: "lead.score · 84 / 100 · timeline and need confirmed" },
    { speaker: "agent", text: "That's a strong fit. Can I book you a 30-minute call with an account executive this Thursday?" },
    { speaker: "caller", text: "Thursday afternoon works." },
    { speaker: "tool", text: "calendar.book · Thu 15:00 · Account executives" },
  ],
  "Outbound follow-up": [
    { speaker: "caller", text: "Yes, this is Sam. What's this about?" },
    { speaker: "agent", text: "We're calling about invoice 4471 for $1,240, which was due last Friday." },
    { speaker: "caller", text: "Right, sorry. I can pay it this Wednesday." },
    { speaker: "tool", text: "crm.update · promise to pay Wed, $1,240" },
    { speaker: "agent", text: "Thank you. I've noted Wednesday and I'll text you a payment link now." },
    { speaker: "tool", text: "sms.send · payment link" },
    { speaker: "caller", text: "Got it, thanks." },
  ],
};

function buildSteps(agent: TestAgent): Step[] {
  const pause = (step: Omit<Step, "pauseMs">) =>
    step.speaker === "tool" ? 700 : Math.min(4200, 1100 + step.text.length * 38);
  return [{ speaker: "agent" as const, text: agent.greeting }, ...scripts[agent.role]].map((s) => ({
    ...s,
    pauseMs: pause(s),
  }));
}

function speak(text: string, enabled: boolean) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.05;
  window.speechSynthesis.speak(utterance);
}

export function TestCallDialog({
  open,
  onClose,
  agents,
}: {
  open: boolean;
  onClose: () => void;
  agents: TestAgent[];
}) {
  const callable = agents.filter((a) => a.greeting);
  const [agentId, setAgentId] = useState(callable[0]?.id ?? "");
  const [phase, setPhase] = useState<Phase>("idle");
  const [lines, setLines] = useState<Line[]>([]);
  const [speaking, setSpeaking] = useState<Speaker | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [audio, setAudio] = useState(false);
  const timers = useRef<number[]>([]);
  const startedAt = useRef(0);
  const audioRef = useRef(audio);
  const transcriptRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    audioRef.current = audio;
    if (!audio && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [audio]);

  const agent = callable.find((a) => a.id === agentId) ?? callable[0];

  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const hangUp = useCallback(() => {
    clearTimers();
    setSpeaking(null);
    setPhase((p) => (p === "idle" ? p : "ended"));
  }, [clearTimers]);

  useEffect(() => {
    if (phase !== "active") return;
    const id = window.setInterval(
      () => setElapsed((Date.now() - startedAt.current) / 1000),
      250,
    );
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    transcriptRef.current?.lastElementChild?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [lines]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  function start() {
    if (!agent) return;
    clearTimers();
    setLines([]);
    setElapsed(0);
    setPhase("connecting");

    const steps = buildSteps(agent);
    let delay = 1200;
    timers.current.push(
      window.setTimeout(() => {
        startedAt.current = Date.now();
        setPhase("active");
      }, delay),
    );

    steps.forEach((step) => {
      timers.current.push(
        window.setTimeout(() => {
          setSpeaking(step.speaker === "tool" ? null : step.speaker);
          setLines((prev) => [
            ...prev,
            { ...step, at: (Date.now() - startedAt.current) / 1000 },
          ]);
          if (step.speaker === "agent") speak(step.text, audioRef.current);
        }, delay),
      );
      delay += step.pauseMs;
    });

    timers.current.push(
      window.setTimeout(() => {
        setSpeaking(null);
        setPhase("ended");
      }, delay + 600),
    );
  }

  function close() {
    clearTimers();
    setPhase("idle");
    setLines([]);
    setSpeaking(null);
    onClose();
  }

  const inCall = phase === "connecting" || phase === "active";
  const status =
    phase === "connecting"
      ? { label: "Connecting", tone: "on-air" as const }
      : phase === "active"
        ? speaking === "caller"
          ? { label: "Caller speaking", tone: "on-air" as const }
          : speaking === "agent"
            ? { label: `${agent?.name} speaking`, tone: "voice" as const }
            : { label: "Thinking", tone: "muted" as const }
        : phase === "ended"
          ? { label: "Call ended", tone: "muted" as const }
          : { label: "Ready", tone: "muted" as const };

  return (
    <Modal open={open} onClose={close} label="Test call" size="lg">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 className="font-semibold">Test call</h2>
          <p className="text-xs text-fg-muted">
            Simulated caller. No phone line or minutes are used.
          </p>
        </div>
        <button
          type="button"
          onClick={close}
          className="grid size-8 place-items-center rounded-sm text-fg-muted hover:bg-raised hover:text-fg"
          aria-label="Close test call"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="relative flex flex-col items-center gap-6 overflow-hidden border-b border-line p-6 md:border-r md:border-b-0">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden />

          <label className="relative w-full space-y-1.5">
            <span className="block text-xs font-medium text-fg-muted">Agent</span>
            <select
              className={controlClass}
              value={agent?.id}
              disabled={inCall}
              onChange={(e) => setAgentId(e.target.value)}
            >
              {callable.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} · {a.role}
                </option>
              ))}
            </select>
          </label>

          <div className="relative grid place-items-center py-2">
            <span
              className={cn(
                "absolute size-40 rounded-full blur-2xl transition-colors duration-500",
                speaking === "agent"
                  ? "bg-voice/30"
                  : speaking === "caller"
                    ? "bg-on-air/25"
                    : "bg-voice/10",
              )}
              aria-hidden
            />
            <div
              className={cn(
                "relative grid size-32 place-items-center rounded-full border bg-canvas transition-colors",
                speaking === "agent" ? "orb-pulse border-voice/60" : "border-line-strong",
                speaking === "caller" && "border-on-air/60",
              )}
            >
              <Waveform
                bars={9}
                height={44}
                active={speaking !== null && !muted}
                tone={speaking === "caller" ? "on-air" : "voice"}
                className="w-16"
              />
            </div>
          </div>

          <div className="relative text-center">
            <p className="font-mono text-3xl font-medium tabular-nums">{formatDuration(elapsed)}</p>
            <div className="mt-2 flex justify-center">
              <Badge tone={status.tone} pulse={inCall} dot={!inCall}>
                {status.label}
              </Badge>
            </div>
          </div>

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              disabled={!inCall}
              aria-pressed={muted}
              aria-label={muted ? "Unmute microphone" : "Mute microphone"}
              className="grid size-11 place-items-center rounded-full border border-line-strong bg-raised text-fg-muted transition-colors hover:text-fg disabled:opacity-40"
            >
              {muted ? <MicOff className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
            </button>
            {inCall ? (
              <button
                type="button"
                onClick={hangUp}
                className="grid size-14 place-items-center rounded-full bg-danger text-canvas transition-transform hover:scale-105"
                aria-label="End call"
              >
                <PhoneOff className="size-5" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={start}
                disabled={!agent}
                className="glow grid size-14 place-items-center rounded-full bg-voice text-canvas transition-transform hover:scale-105 disabled:opacity-40"
                aria-label={phase === "ended" ? "Call again" : "Start call"}
              >
                <Phone className="size-5" aria-hidden />
              </button>
            )}
            <button
              type="button"
              onClick={() => setAudio((a) => !a)}
              aria-pressed={audio}
              aria-label={audio ? "Stop reading agent lines aloud" : "Read agent lines aloud"}
              className={cn(
                "grid size-11 place-items-center rounded-full border transition-colors",
                audio
                  ? "border-voice/50 bg-voice/10 text-voice"
                  : "border-line-strong bg-raised text-fg-muted hover:text-fg",
              )}
            >
              {audio ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
            </button>
          </div>
        </div>

        <div className="flex h-[26rem] flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h3 className="text-sm font-medium">Live transcript</h3>
            <span className="text-xs text-fg-subtle">Voice: {agent?.voice}</span>
          </div>
          {lines.length === 0 ? (
            <div className="grid flex-1 place-items-center p-6 text-center">
              <div>
                <p className="text-sm font-medium">
                  {phase === "connecting" ? "Dialing…" : "Start a call to hear your agent"}
                </p>
                <p className="mt-1 text-xs text-fg-muted">
                  Tool calls like bookings and CRM updates appear inline.
                </p>
              </div>
            </div>
          ) : (
            <ol ref={transcriptRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-5">
              {lines.map((line, i) =>
                line.speaker === "tool" ? (
                  <li key={i} className="fade-in flex items-center gap-2 font-mono text-[11px] text-fg-subtle">
                    <Wrench className="size-3 shrink-0 text-voice" aria-hidden />
                    {line.text}
                  </li>
                ) : (
                  <li
                    key={i}
                    className={cn("fade-in flex", line.speaker === "caller" && "justify-end")}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded px-3.5 py-2.5 text-sm leading-relaxed",
                        line.speaker === "agent"
                          ? "rounded-tl-sm border border-voice/20 bg-voice/5"
                          : "rounded-tr-sm bg-raised",
                      )}
                    >
                      <p className="mb-1 flex items-center gap-2 text-[11px] text-fg-subtle">
                        <span
                          className={cn(
                            "font-medium",
                            line.speaker === "agent" ? "text-voice" : "text-on-air",
                          )}
                        >
                          {line.speaker === "agent" ? agent?.name : "Caller"}
                        </span>
                        <span className="font-mono tabular-nums">{formatDuration(line.at)}</span>
                      </p>
                      {line.text}
                    </div>
                  </li>
                ),
              )}
            </ol>
          )}
          {phase === "ended" ? (
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
              <p className="text-xs text-fg-muted">Test calls are not saved to call history.</p>
              <Button variant="secondary" onClick={start}>
                Call again
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
