import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-raised" />
      <path d="M14.6 6.2h2.2v19.6h-2.2z" className="fill-accent" />
      <path d="M16.6 8.4 26 23.6h-9.4z" className="fill-fg" />
    </svg>
  );
}

export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-ink/80 md:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-dvh w-full overflow-y-auto rounded-t-2xl border border-line bg-panel p-5 md:max-w-lg md:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-xl text-muted"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ToggleRow({
  on,
  label,
  hint,
  onClick,
}: {
  on: boolean;
  label: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-line bg-ink px-3 py-3 text-left"
    >
      <span>
        <span className="block font-medium">{label}</span>
        <span className="mt-1 block text-sm text-muted">{hint}</span>
      </span>
      <span className={`h-6 w-11 shrink-0 rounded-full p-0.5 ${on ? "bg-accent" : "bg-raised"}`}>
        <span
          className={`block size-5 rounded-full ${on ? "translate-x-5 bg-accent-ink" : "bg-fg"}`}
        />
      </span>
    </button>
  );
}

export const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-ink px-3 text-fg outline-none";

export const primaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 font-medium text-accent-ink disabled:opacity-40";

export const ghostBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-raised px-4 font-medium text-fg disabled:opacity-40";

export const quietBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-3 font-medium text-muted";
