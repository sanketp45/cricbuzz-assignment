"use client";

import { useState } from "react";
import { useProto } from "@/lib/proto-store";
import { getCues, ILLUSTRATIVE, match, sideLabels } from "@/lib/raju-data";

/** Native share where the browser has it, otherwise copy and say so. */
export function useShareCues() {
  const { side, end } = useProto();
  const [message, setMessage] = useState<string | null>(null);
  async function share() {
    const title = `${match.home} vs ${match.away} · ${sideLabels[side]}`;
    const text = [title, ...getCues(side, end).map((cue, i) => `${i + 1}. ${cue.text}`), ILLUSTRATIVE].join("\n");
    try {
      if (navigator.share) await navigator.share({ title, text });
      else {
        await navigator.clipboard.writeText(text);
        setMessage("Cues copied. Paste them to your coach.");
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage("Could not share. Try Print.");
    }
  }
  return { share, message, setMessage };
}
