"use client";

import { useState } from "react";
import type { Cue } from "@/lib/raju-data";
import { focusRing } from "./styles";

/** Remount with a key to hide every cue again. */
export function CueList({ cues, start = 1, quiz = false, large = false }: { cues: Cue[]; /** Number of the first cue. */ start?: number; quiz?: boolean; large?: boolean }) {
  const [revealed, setRevealed] = useState<string[]>([]);
  return (
    <ol className="divide-y divide-(--color-border-divider)">
      {cues.map((cue, i) => {
        const hidden = quiz && !revealed.includes(cue.id);
        const row = (
          <>
            <span className={`w-5 shrink-0 ${large ? "text-h2" : "text-body-bold"} text-heading`}>{start + i}</span>
            <span aria-hidden={hidden} className={`min-w-0 flex-1 text-left ${large ? "text-body-lg" : "text-body"} text-primary transition-[filter] ${hidden ? "blur-sm select-none" : ""}`}>
              {cue.text}
            </span>
            <span className="mt-0.5 shrink-0 rounded-md border border-strong px-1.5 py-0.5 text-caption-semibold text-muted">{cue.tag}</span>
          </>
        );
        return (
          <li key={cue.id}>
            {quiz ? (
              <button
                type="button"
                aria-label={hidden ? `Reveal cue ${start + i}, ${cue.tag}` : undefined}
                onClick={() => setRevealed((ids) => (ids.includes(cue.id) ? ids : [...ids, cue.id]))}
                className={`flex min-h-12 w-full items-start gap-2 rounded-lg py-3 ${focusRing}`}
              >
                {row}
              </button>
            ) : (
              <div className="flex min-h-12 items-start gap-2 py-3">{row}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
