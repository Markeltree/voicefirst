"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/format";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name for the dialog. */
  label: string;
  /** Maximum width. Set inline so it always wins over the dialog's UA styles. */
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
};

const maxWidth = { sm: "32rem", md: "36rem", lg: "52rem" } as const;

/**
 * Native <dialog> shown with showModal(), so focus trapping, Escape to close,
 * and the inert background come from the browser.
 */
export function Modal({ open, onClose, label, size = "sm", className, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      style={{ maxWidth: maxWidth[size] }}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-hidden rounded border border-line-strong bg-panel p-0 text-fg shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm",
        className,
      )}
    >
      {open ? <div className="fade-in">{children}</div> : null}
    </dialog>
  );
}
