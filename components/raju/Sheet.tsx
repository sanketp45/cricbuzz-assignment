"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icons";
import { focusRing } from "./styles";

const SLIDE_MS = 250;
/** Letting go past this share of the sheet's height closes it. */
const SWIPE_CLOSE = 0.3;

/**
 * Bottom sheet inside the phone frame. Render it only while open.
 * Closes on the scrim, Esc, the close button or a swipe down, then calls onClose.
 */
export function Sheet({ title, badge, onClose, children }: {
  title: string;
  badge?: React.ReactNode;
  onClose: () => void;
  /** A function gets the close action, so a button inside can slide the sheet away. */
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
}) {
  const panel = useRef<HTMLDivElement>(null);
  const dragFrom = useRef<number | null>(null);
  const [drag, setDrag] = useState(0);
  const [closing, setClosing] = useState(false);
  const titleId = useId();
  const close = useCallback(() => setClosing(true), []);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!closing) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(onClose, reduced ? 0 : SLIDE_MS);
    return () => clearTimeout(timer);
  }, [closing, onClose]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") return close();
      if (event.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>("button, a[href]");
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      const outside = !panel.current.contains(at) || at === panel.current;
      if (event.shiftKey ? at === first || outside : at === last || !panel.current.contains(at)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  function endDrag() {
    if (dragFrom.current === null) return;
    dragFrom.current = null;
    if (drag > (panel.current?.offsetHeight ?? 0) * SWIPE_CLOSE) close();
    else setDrag(0);
  }

  const dragging = drag > 0 && !closing;
  return (
    <div className="fixed inset-0 z-30 flex items-end">
      <div data-scrim aria-hidden="true" onClick={close} className={`absolute inset-0 bg-(--color-bg-scrim) transition-opacity duration-250 ${closing ? "opacity-0" : "opacity-100"}`} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative flex max-h-[85%] w-full flex-col rounded-t-3xl bg-page text-primary outline-none motion-safe:animate-slide-up ${dragging ? "" : "motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-out"}`}
        style={closing ? { transform: "translateY(100%)" } : drag ? { transform: `translateY(${drag}px)` } : undefined}
      >
        <div
          data-drag
          className="shrink-0 touch-none px-4 pt-2 pb-2"
          onPointerDown={(event) => {
            if ((event.target as HTMLElement).closest("button")) return;
            dragFrom.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (dragFrom.current !== null) setDrag(Math.max(0, event.clientY - dragFrom.current));
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div aria-hidden="true" className="mx-auto mb-1 h-1 w-10 rounded-full bg-data-muted" />
          <div className="flex items-center gap-2">
            <h2 id={titleId} className="min-w-0 flex-1 text-h2 text-heading">{title}</h2>
            {badge}
            <button type="button" aria-label="Close" onClick={close} className={`-mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-primary ${focusRing}`}>
              <Icon name="close" />
            </button>
          </div>
        </div>
        <div className="min-h-0 overflow-x-clip overflow-y-auto overscroll-contain px-4 pb-6">{typeof children === "function" ? children(close) : children}</div>
      </div>
    </div>
  );
}
