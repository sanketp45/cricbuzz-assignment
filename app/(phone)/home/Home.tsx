"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { MatchHero } from "@/components/raju/MatchHero";
import { Screen } from "@/components/raju/Screen";
import { Toast } from "@/components/raju/Toast";
import { isHomeState, useProto } from "@/lib/proto-store";
import { getReadiness, yorkerDrillToast } from "@/lib/raju-data";
import { BusHome } from "./BusHome";
import { DevSwitcher } from "./DevSwitcher";
import { HotelHome } from "./HotelHome";
import { AfterHome, NetsHome, NightHome } from "./SimpleHomes";

export function Home() {
  const params = useSearchParams();
  const param = params.get("state");
  const state = isHomeState(param) ? param : "hotel";
  const showDev = params.get("demo") !== "0";
  const href = `/home?state=${state}${showDev ? "" : "&demo=0"}`;

  const { ready, yorkerDrillAdded, yorkerDrillSeen, drillsDone, coachSignOff, homeHref, actions } = useProto();
  const [toast, setToast] = useState(false);
  const closeToast = useCallback(() => setToast(false), [setToast]);

  useEffect(() => {
    if (ready && homeHref !== href) actions.update({ homeHref: href });
  }, [ready, homeHref, href, actions]);

  // A newly added drill is held back for a moment, so Raju sees the score rise.
  const fresh = yorkerDrillAdded && !yorkerDrillSeen;
  const readiness = getReadiness(state, { yorkerDrillAdded: yorkerDrillAdded && !fresh, drillsDone, coachSignOff });
  const reveal = ready && fresh && readiness !== null;
  useEffect(() => {
    if (!reveal) return;
    const timer = setTimeout(() => {
      actions.update({ yorkerDrillSeen: true });
      setToast(true);
    }, 600);
    return () => clearTimeout(timer);
  }, [reveal, actions]);

  return (
    <Screen from="left" key={state}>
      <MatchHero state={state} />
      <main className="flex-1">
        {/* The key skips the animation when saved progress first loads. */}
        {state === "hotel" && <HotelHome key={String(ready)} readiness={readiness!} />}
        {state === "nets" && <NetsHome key={String(ready)} readiness={readiness!} />}
        {state === "night" && <NightHome key={String(ready)} readiness={readiness!} />}
        {state === "bus" && <BusHome />}
        {state === "after" && <AfterHome />}
      </main>
      {showDev && <DevSwitcher state={state} />}
      {toast && <Toast message={yorkerDrillToast} onDone={closeToast} />}
    </Screen>
  );
}
