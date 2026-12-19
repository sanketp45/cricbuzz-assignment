"use client";

import { useEffect } from "react";
import { Icon } from "./Icons";

/** Render it only while there is a message. Closes itself after 4 seconds. */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <div role="status" className="fixed inset-x-4 bottom-20 z-40 flex items-center gap-2 rounded-xl bg-inverse px-4 py-3 text-body-medium text-inverse shadow-lg motion-safe:animate-rise">
      <Icon name="check" />
      {message}
    </div>
  );
}
