"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./Icons";
import { focusRing } from "./styles";

/** Bottom sheet inside the phone frame. Render it only while open. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    return () => opener?.focus({ preventScroll: true });
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") onClose();
    if (event.key !== "Tab" || !panel.current) return;
    const items = panel.current.querySelectorAll<HTMLElement>("button, a[href]");
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey ? document.activeElement === first || document.activeElement === panel.current : document.activeElement === last) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end" onKeyDown={onKeyDown}>
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-inverse opacity-60" />
      <div ref={panel} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className="relative max-h-[85%] w-full overflow-y-auto rounded-t-3xl bg-page px-4 pt-3 pb-8 outline-none motion-safe:animate-rise">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-h2 text-heading">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className={`-mr-2 flex size-11 items-center justify-center rounded-full text-primary ${focusRing}`}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
