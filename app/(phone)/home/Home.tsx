"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";
import { AppHeader } from "@/components/raju/AppHeader";
import { BottomNav } from "@/components/raju/BottomNav";
import { MatchCard } from "@/components/raju/MatchCard";
import { Screen } from "@/components/raju/Screen";
import { Toast, useToast } from "@/components/raju/Toast";
import { isHomeState, useProto } from "@/lib/proto-store";
import { getReadiness, getReadinessNote, getScoreAt } from "@/lib/raju-data";
import { AfterHome } from "./AfterHome";
import { BusHome } from "./BusHome";
import { HotelHome } from "./HotelHome";
import { NetsHome, NightHome } from "./SimpleHomes";

export function Home() {
  const params = useSearchParams();
  const param = params.get("state");
  const state = isHomeState(param) ? param : "hotel";
  const href = `/home?state=${state}`;

  const { ready, drillsAdded, justAdded, drillsDone, coachSignOff, quizDone, homeHref, actions } = useProto();
  const [toast, setToast] = useToast();
  const closeToast = useCallback(() => setToast(null), [setToast]);

  useEffect(() => {
    if (ready && homeHref !== href) actions.update({ homeHref: href });
  }, [ready, homeHref, href, actions]);

  // A newly added drill is held back for a moment, so Raju sees the score rise.
  const progress = { drillsAdded: drillsAdded.filter((id) => !justAdded.includes(id)), drillsDone, coachSignOff, quizDone };
  const readiness = getReadiness(state, progress);
  const note = getReadinessNote(state, progress);
  // The player page already said what was added, so Home only says what it did to the score.
  const [from, to] = [progress, { ...progress, drillsAdded }].map((done) => getScoreAt(state, done));
  const reveal = ready && justAdded.length > 0 && readiness !== null;
  useEffect(() => {
    if (!reveal) return;
    const timer = setTimeout(() => {
      actions.update({ justAdded: [] });
      if (to !== from) setToast(`Readiness ${from} to ${to}`);
    }, 600);
    return () => clearTimeout(timer);
  }, [reveal, from, to, actions, setToast]);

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
      </main>
      <BottomNav current="Home" />
      {toast && <Toast message={toast} onDone={closeToast} />}
    </Screen>
  );
}
