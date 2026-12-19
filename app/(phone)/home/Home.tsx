"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppHeader } from "@/components/raju/AppHeader";
import { BottomNav } from "@/components/raju/BottomNav";
import { MatchCard } from "@/components/raju/MatchCard";
import { Screen } from "@/components/raju/Screen";
import { IllustrativeLabel } from "@/components/raju/Small";
import { Toast } from "@/components/raju/Toast";
import { isHomeState, useProto } from "@/lib/proto-store";
import { getReadiness, getReadinessNote, yorkerDrillToast } from "@/lib/raju-data";
import { AfterHome } from "./AfterHome";
import { BusHome } from "./BusHome";
import { DevSwitcher } from "./DevSwitcher";
import { HotelHome } from "./HotelHome";
import { NetsHome, NightHome } from "./SimpleHomes";

export function Home() {
  const params = useSearchParams();
  const param = params.get("state");
  const state = isHomeState(param) ? param : "hotel";
  const showDev = params.get("demo") !== "0";
  const href = `/home?state=${state}${showDev ? "" : "&demo=0"}`;

  const { ready, drillAdded, drillSeen, drillsDone, coachSignOff, scenariosDone, homeHref, actions } = useProto();
  const [toast, setToast] = useState(false);
  const closeToast = useCallback(() => setToast(false), [setToast]);

  useEffect(() => {
    if (ready && homeHref !== href) actions.update({ homeHref: href });
  }, [ready, homeHref, href, actions]);

  // A newly added drill is held back for a moment, so Raju sees the score rise.
  const fresh = drillAdded && !drillSeen;
  const progress = { drillAdded: drillAdded && !fresh, drillsDone, coachSignOff, scenariosDone };
  const readiness = getReadiness(state, progress);
  const note = getReadinessNote(state, progress);
  const reveal = ready && fresh && readiness !== null;
  useEffect(() => {
    if (!reveal) return;
    const timer = setTimeout(() => {
      actions.update({ drillSeen: true });
      setToast(true);
    }, 600);
    return () => clearTimeout(timer);
  }, [reveal, actions]);

  return (
    <Screen grey from="left" key={state}>
      <AppHeader title="Match prep" />
      <main className="space-y-3 p-3">
        <MatchCard state={state} />
        {/* The key skips the animation when saved progress first loads. */}
        {state === "hotel" && <HotelHome key={String(ready)} readiness={readiness!} note={note} />}
        {state === "nets" && <NetsHome key={String(ready)} readiness={readiness!} note={note} />}
        {state === "night" && <NightHome key={String(ready)} readiness={readiness!} note={note} />}
        {state === "bus" && <BusHome />}
        {state === "after" && <AfterHome />}
        <IllustrativeLabel />
      </main>
      {showDev && <DevSwitcher state={state} />}
      <BottomNav current="Home" />
      {toast && <Toast message={yorkerDrillToast} onDone={closeToast} />}
    </Screen>
  );
}
