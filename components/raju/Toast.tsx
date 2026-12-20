"use client";

import { useEffect } from "react";
import { Icon } from "./Icons";

const offsets = { nothing: "bottom-4", tabs: "bottom-20", actionBar: "bottom-24" };

/** Render it only while there is a message. Closes itself after 4 seconds. */
export function Toast({ message, onDone, above = "tabs" }: { message: string; onDone: () => void; /** What sits at the bottom of the screen. */ above?: keyof typeof offsets }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <div role="status" className={`fixed inset-x-4 z-40 flex items-center gap-2 rounded-xl bg-inverse px-4 py-3 text-body-medium text-inverse shadow-lg motion-safe:animate-rise ${offsets[above]}`}>
      <Icon name="check" />
      {message}
    </div>
  );
}
