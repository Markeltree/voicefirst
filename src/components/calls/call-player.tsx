"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { waveHeight } from "@/components/ui/waveform";
import { cn, formatDuration } from "@/lib/format";
import type { TranscriptLine } from "@/lib/types";

const BARS = 80;

/**
 * Playback preview. The timeline drives the waveform and transcript highlight.
 * No audio is played yet; connect a recording URL to make this real.
 */
export function CallPlayer({
  durationSec,
  transcript,
}: {
  durationSec: number;
  transcript: TranscriptLine[];
}) {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setPosition((p) => Math.min(durationSec, p + 0.25));
    }, 250);
    return () => window.clearInterval(id);
  }, [playing, durationSec]);

  if (transcript.length === 0) {
    return (
      <div className="rounded border border-dashed border-line-strong p-12 text-center text-sm text-fg-muted">
        No conversation took place, so there is no recording or transcript.
      </div>
    );
  }

  // Playback stops by itself at the end, so "playing" is derived from position.
  const atEnd = position >= durationSec;
  const isPlaying = playing && !atEnd;
  const progress = durationSec ? position / durationSec : 0;
  const playheadBar = Math.floor(progress * BARS);

  let activeIndex = -1;
  transcript.forEach((line, i) => {
    if (line.at <= position) activeIndex = i;
  });

  function togglePlay() {
    if (isPlaying) {
      setPlaying(false);
      return;
    }
    if (atEnd) setPosition(0);
    setPlaying(true);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-5 surface rounded border border-line p-5">
        <div className="flex h-20 items-center justify-between" aria-hidden>
          {Array.from({ length: BARS }, (_, i) => {
            const played = (i + 0.5) / BARS <= progress;
            return (
              <span
                key={i}
                className={cn(
                  "block w-[3px] rounded-full transition-colors",
                  played ? "bg-voice" : "bg-line-strong",
                  isPlaying && i === playheadBar && "wave-bar",
                )}
                style={{ height: `${Math.round(waveHeight(i * 3 + 1) * 100)}%` }}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="primary"
            className="size-10 shrink-0 p-0"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </Button>
          <input
            type="range"
            aria-label="Playback position"
            min={0}
            max={durationSec}
            step={0.25}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            className="min-w-0 flex-1 accent-voice"
          />
          <span className="w-24 shrink-0 text-right font-mono text-sm tabular-nums text-fg-muted">
            {formatDuration(position)} / {formatDuration(durationSec)}
          </span>
        </div>
      </div>

      <section aria-labelledby="transcript-heading" className="space-y-3">
        <h2 id="transcript-heading" className="text-sm font-medium">
          Transcript
        </h2>
        <ol className="space-y-1">
          {transcript.map((line, i) => {
            const isActive = i === activeIndex;
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setPosition(line.at)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "grid w-full grid-cols-[72px_1fr] gap-4 rounded px-3 py-3 text-left transition-colors hover:bg-panel",
                    isActive && "bg-raised",
                  )}
                >
                  <span className="pt-0.5 font-mono text-xs tabular-nums text-fg-subtle">
                    {formatDuration(line.at)}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block text-xs font-medium",
                        line.speaker === "agent" ? "text-voice" : "text-fg-muted",
                      )}
                    >
                      {line.speaker === "agent" ? "Agent" : "Caller"}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed">{line.text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
