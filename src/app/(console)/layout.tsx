import type { ReactNode } from "react";
import { Suspense } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { getAgents } from "@/lib/api";

async function TopbarWithAgents() {
  const agents = await getAgents();
  return (
    <Topbar
      agents={agents.map(({ id, name, role, greeting, voice }) => ({ id, name, role, greeting, voice }))}
    />
  );
}

export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded bg-voice px-3 py-2 text-sm font-medium text-canvas focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      {/* The sidebar and top bar read the URL on the client, so they need a boundary for prerendering. */}
      <Suspense
        fallback={
          <div aria-hidden className="hidden border-r border-line bg-panel md:block md:h-dvh md:w-64 md:shrink-0" />
        }
      >
        <Sidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<div aria-hidden className="h-16 border-b border-line" />}>
          <TopbarWithAgents />
        </Suspense>
        <main id="main" className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
