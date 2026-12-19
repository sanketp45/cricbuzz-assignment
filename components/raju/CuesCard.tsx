"use client";

import { useState } from "react";
import { useProto } from "@/lib/proto-store";
import { getCues } from "@/lib/raju-data";
import { CueList } from "./CueList";
import { CueQuiz } from "./CueQuiz";
import { SideToggle } from "./SideToggle";
import { focusRing, whiteCard } from "./styles";

/** The five cues for batting first or chasing, with a quick quiz on them. */
export function CuesCard({ note, large }: { note?: string; large?: boolean }) {
  const { side, end } = useProto();
  const [quiz, setQuiz] = useState(false);
  const cues = getCues(side, end);
  return (
    <section aria-label="Your cues" className={`${whiteCard} pt-2 pb-1`}>
      <div className="flex items-center justify-between">
        <h2 className="text-h2 text-heading">Your {cues.length} cues</h2>
        <button type="button" onClick={() => setQuiz(true)} className={`-mr-2 flex min-h-11 items-center rounded-lg px-2 text-body-medium text-link ${focusRing}`}>Quiz me</button>
      </div>
      {note && <p className="text-body text-secondary">{note}</p>}
      <SideToggle />
      <CueList cues={cues} large={large} />
      {quiz && <CueQuiz side={side} end={end} onClose={() => setQuiz(false)} />}
    </section>
  );
}
