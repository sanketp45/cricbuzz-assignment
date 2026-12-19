"use client";

import { useState } from "react";
import { useProto } from "@/lib/proto-store";
import { getCues, getWatchCues, ILLUSTRATIVE, match, sideLabels } from "@/lib/raju-data";

/** Native share where the browser has it, otherwise copy and say so. */
export function useShare(copied: string) {
  const [message, setMessage] = useState<string | null>(null);
  async function share(title: string, lines: string[]) {
    const text = [title, ...lines, ILLUSTRATIVE].join("\n");
    try {
      if (navigator.share) await navigator.share({ title, text });
      else {
        await navigator.clipboard.writeText(text);
        setMessage(copied);
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage("Could not share. Please try again.");
    }
  }
  return { share, message, setMessage };
}

export function useShareCues() {
  const { side, end, watchForAdded } = useProto();
  const { share, ...rest } = useShare("Cues copied. Paste them to your coach.");
  const watch = getWatchCues(watchForAdded).flatMap(({ player, cues }) => cues.map((cue) => `Watch ${player.name}, ${cue.text}`));
  const lines = [...getCues(side, end).map((cue) => cue.text), ...watch].map((text, i) => `${i + 1}. ${text}`);
  return { ...rest, share: () => share(`${match.home} vs ${match.away} · ${sideLabels[side]}`, lines) };
}
