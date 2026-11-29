"use client";
import { useEffect, useRef, useState } from "react";

/** Small "Actions ▾" dropdown. Each action is { label, onClick, danger? }. */
export default function ActionsMenu({
  actions,
  id,
}: {
  id?: string;
  actions: { label: string; onClick: () => void; danger?: boolean }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  if (actions.length === 0) return null;
  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        id={id}
        onClick={() => setOpen(!open)}
        className="rounded border border-neutral-300 bg-white px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100"
      >
        Actions ▾
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 min-w-[110px] rounded border border-neutral-200 bg-white py-1 shadow-md">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => {
                setOpen(false);
                a.onClick();
              }}
              className={`block w-full px-3 py-1 text-left text-sm hover:bg-neutral-100 ${
                a.danger ? "text-red-600" : "text-neutral-800"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
