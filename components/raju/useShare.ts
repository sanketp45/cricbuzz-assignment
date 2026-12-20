"use client";

import { useState } from "react";
import { isHomeState, useProto } from "@/lib/proto-store";
import { getShareText, getShareTime, match } from "@/lib/raju-data";

/**
 * Sends both sides, so the analyst can print them before the toss is known.
 * Uses the native share where the browser has it, otherwise copies and says so.
 */
export function useShareCues() {
  const { end, watchForAdded, shared, homeHref, actions } = useProto();
  const [message, setMessage] = useState<string | null>(null);
  const title = `${match.home} vs ${match.away} · ${match.start}`;
  const text = getShareText(end, watchForAdded);
  const state = new URLSearchParams(homeHref.split("?")[1]).get("state");

  /** True once the cues are on their way. */
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, text });
        setMessage("Cues shared with your analyst.");
      } else {
        await navigator.clipboard.writeText(text);
        setMessage("Cues copied. Paste them to your analyst.");
      }
      actions.update({ shared: { text, at: getShareTime(isHomeState(state) ? state : "night") } });
      return true;
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage("Could not share. Please try again.");
      return false;
    }
  }
  // A cue changed after sharing means the analyst has an old plan.
  return { share, message, setMessage, sharedAt: shared?.text === text ? shared.at : null };
}
