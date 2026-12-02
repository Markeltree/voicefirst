import type { ReactNode } from "react";
import { cn } from "@/lib/format";

type CardProps = {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
  /** Use when the card holds a list that runs edge to edge. */
  flush?: boolean;
};

export function Card({ title, description, action, className, bodyClassName, children, flush }: CardProps) {
  const headingId = title ? `card-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined;
  return (
    <section
      aria-labelledby={headingId}
      className={cn("surface min-w-0 overflow-hidden rounded border border-line", className)}
    >
      {title ? (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
          <div className="min-w-0">
            <h2 id={headingId} className="text-sm font-medium">
              {title}
            </h2>
            {description ? <p className="mt-1 text-xs text-fg-subtle">{description}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={cn(flush ? "mt-4" : "p-5", title && !flush && "pt-4", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full bg-raised text-[11px] font-semibold text-fg-muted ring-1 ring-line-strong",
        className,
      )}
    >
      {letters}
    </span>
  );
}
