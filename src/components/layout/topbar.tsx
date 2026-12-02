"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Bot,
  CalendarCheck,
  CornerDownLeft,
  Menu,
  Phone,
  Plus,
  Search,
  Target,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { TestCallDialog, type TestAgent } from "@/components/test-call/test-call-dialog";
import { cn } from "@/lib/format";
import { isActive, navItems } from "./nav";
import { Brand, NavLinks, OnAirCard, useLiveCount } from "./sidebar";

const notifications = [
  {
    icon: AlertTriangle,
    tone: "text-on-air",
    title: "Escalation: Kwame Mensah",
    body: "Sage transferred a refund request to the support line.",
    time: "12 min ago",
  },
  {
    icon: Target,
    tone: "text-voice",
    title: "Hot lead qualified",
    body: "Scout scored Elena Ruiz 92/100 and booked an AE call.",
    time: "1 h ago",
  },
  {
    icon: CalendarCheck,
    tone: "text-success",
    title: "14 appointments booked today",
    body: "Aria is 18% ahead of yesterday at this time.",
    time: "2 h ago",
  },
];

type Command = { id: string; label: string; hint: string; run: () => void; icon: typeof Search };

function CommandMenu({
  open,
  onClose,
  agents,
  onTestCall,
}: {
  open: boolean;
  onClose: () => void;
  agents: TestAgent[];
  onTestCall: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => {
      onClose();
      router.push(href);
    };
    return [
      { id: "test", label: "Start a test call", hint: "Talk to an agent in the browser", icon: Phone, run: () => { onClose(); onTestCall(); } },
      { id: "new-agent", label: "Create agent", hint: "Set up a new voice agent", icon: Plus, run: go("/agents/new") },
      ...navItems.map((item) => ({ id: item.href, label: item.label, hint: item.hint, icon: item.icon, run: go(item.href) })),
      ...agents.map((a) => ({ id: `agent-${a.id}`, label: `Agent: ${a.name}`, hint: a.role, icon: Bot, run: go(`/agents/${a.id}`) })),
    ];
  }, [agents, onClose, onTestCall, router]);

  const results = commands.filter((c) =>
    `${c.label} ${c.hint}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const active = Math.min(index, Math.max(0, results.length - 1));

  function close() {
    setQuery("");
    setIndex(0);
    onClose();
  }

  return (
    <Modal open={open} onClose={close} label="Search and commands" size="md" className="mt-[12vh] mb-auto">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-4 shrink-0 text-fg-subtle" aria-hidden />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIndex((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIndex((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              results[active]?.run();
              setQuery("");
            }
          }}
          placeholder="Search pages, agents, and actions"
          aria-label="Search"
          role="combobox"
          aria-expanded="true"
          aria-controls="command-results"
          aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
          className="h-12 flex-1 bg-transparent text-sm placeholder:text-fg-subtle focus:outline-none"
        />
        <kbd className="rounded-sm border border-line px-1.5 py-0.5 font-mono text-[10px] text-fg-subtle">
          Esc
        </kbd>
      </div>
      <ul id="command-results" role="listbox" className="max-h-80 overflow-y-auto p-2">
        {results.length === 0 ? (
          <li className="px-3 py-6 text-center text-sm text-fg-muted">No matches for “{query}”</li>
        ) : (
          results.map((c, i) => (
            <li
              key={c.id}
              id={`cmd-${c.id}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setIndex(i)}
              onClick={() => {
                c.run();
                setQuery("");
              }}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2.5",
                i === active ? "bg-raised" : "",
              )}
            >
              <c.icon className={cn("size-4 shrink-0", i === active ? "text-voice" : "text-fg-subtle")} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block text-sm">{c.label}</span>
                <span className="block truncate text-xs text-fg-subtle">{c.hint}</span>
              </span>
              {i === active ? <CornerDownLeft className="size-3.5 text-fg-subtle" aria-hidden /> : null}
            </li>
          ))
        )}
      </ul>
    </Modal>
  );
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setUnread(false);
        }}
        aria-expanded={open}
        aria-label={unread ? "Notifications, 3 unread" : "Notifications"}
        className="relative grid size-9 place-items-center rounded-sm border border-line text-fg-muted transition-colors hover:bg-raised hover:text-fg"
      >
        <Bell className="size-4" aria-hidden />
        {unread ? (
          <span className="absolute right-2 top-2 size-1.5 rounded-full bg-voice" aria-hidden />
        ) : null}
      </button>
      {open ? (
        <div className="fade-in absolute right-0 top-11 z-40 w-80 overflow-hidden rounded border border-line-strong bg-panel shadow-2xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-medium">Notifications</p>
            <span className="text-xs text-fg-subtle">Today</span>
          </div>
          <ul className="divide-y divide-line">
            {notifications.map((n) => (
              <li key={n.title} className="flex gap-3 px-4 py-3">
                <n.icon className={cn("mt-0.5 size-4 shrink-0", n.tone)} aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm">{n.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{n.body}</p>
                  <p className="mt-1 text-[11px] text-fg-subtle">{n.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const liveCount = useLiveCount();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="fade-in absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line bg-panel"
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Brand />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-8 place-items-center rounded-sm text-fg-muted hover:bg-raised"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <NavLinks liveCount={liveCount} onNavigate={onClose} />
        </div>
        <div className="p-3">
          <OnAirCard liveCount={liveCount} />
        </div>
      </div>
    </div>
  );
}

export function Topbar({ agents }: { agents: TestAgent[] }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const current = navItems.find((item) => isActive(pathname, item.href));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/80 backdrop-blur-md">
        <div className="flex h-16 items-center gap-3 px-4 md:px-8">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="grid size-9 place-items-center rounded-sm border border-line text-fg-muted md:hidden"
          >
            <Menu className="size-4" aria-hidden />
          </button>

          <p className="hidden items-center gap-2 text-sm md:flex">
            <span className="text-fg-subtle">Northside Health</span>
            <span className="text-fg-subtle" aria-hidden>/</span>
            <span className="font-medium">{current?.label ?? "Console"}</span>
          </p>
          <p className="text-sm font-medium md:hidden">{current?.label ?? "VoiceFirst"}</p>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 items-center gap-2 rounded-sm border border-line px-3 text-sm text-fg-subtle transition-colors hover:border-line-strong hover:text-fg-muted max-sm:w-9 max-sm:justify-center max-sm:px-0 sm:w-56 lg:w-72"
              aria-label="Search (Ctrl K)"
            >
              <Search className="size-4 shrink-0" aria-hidden />
              <span className="hidden flex-1 text-left sm:block">Search…</span>
              <kbd className="hidden rounded-sm border border-line px-1.5 font-mono text-[10px] sm:block">
                Ctrl K
              </kbd>
            </button>
            <Notifications />
            <button
              type="button"
              onClick={() => setCallOpen(true)}
              className="glow inline-flex h-9 items-center gap-2 rounded-sm bg-voice px-3.5 text-sm font-medium text-canvas transition-colors hover:bg-voice/90"
            >
              <Phone className="size-4" aria-hidden />
              <span className="hidden sm:inline">Test call</span>
            </button>
            <span
              className="ml-1 hidden size-9 place-items-center rounded-full bg-raised text-xs font-semibold ring-1 ring-line-strong sm:grid"
              title="Ayesha Khan · Owner"
            >
              AK
            </span>
          </div>
        </div>
      </header>

      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      <CommandMenu
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        agents={agents}
        onTestCall={() => setCallOpen(true)}
      />
      <TestCallDialog open={callOpen} onClose={() => setCallOpen(false)} agents={agents} />
    </>
  );
}
