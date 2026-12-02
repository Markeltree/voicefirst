"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ConsoleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-start justify-center gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">This page did not load</h1>
      <p className="max-w-md text-sm leading-relaxed text-fg-muted">
        The console could not reach the server. Try again. Your agents keep running
        while this page is unavailable.
      </p>
      <Button variant="primary" onClick={reset}>
        Try again
      </Button>
      {error.digest ? (
        <p className="font-mono text-xs text-fg-subtle">Reference {error.digest}</p>
      ) : null}
    </div>
  );
}
