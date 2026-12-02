import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-start justify-center gap-5 px-6 md:px-16">
      <p className="font-mono text-sm text-fg-subtle">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">This page does not exist</h1>
      <p className="max-w-md text-sm leading-relaxed text-fg-muted">
        The link may be out of date, or the item may have been removed.
      </p>
      <ButtonLink href="/dashboard" variant="primary">
        Go to overview
      </ButtonLink>
    </div>
  );
}
