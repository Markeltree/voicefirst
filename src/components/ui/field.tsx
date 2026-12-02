import type { ReactNode } from "react";

export const controlClass =
  "w-full rounded border border-line bg-panel px-3 py-2 text-sm text-fg placeholder:text-fg-subtle transition-colors focus:border-voice focus:outline-none aria-[invalid=true]:border-danger disabled:opacity-50";

/** Links a control to its error or hint text for screen readers. */
export function describedBy(id: string, error?: string, hint?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-fg-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
