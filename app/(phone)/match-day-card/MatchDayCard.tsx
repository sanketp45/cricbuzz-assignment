"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CueList } from "@/components/raju/CueList";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { SideToggle } from "@/components/raju/SideToggle";
import { primaryButton, secondaryButton, whiteCard } from "@/components/raju/styles";
import { Toast } from "@/components/raju/Toast";
import { useShareCues } from "@/components/raju/useShareCues";
import { useProto } from "@/lib/proto-store";
import { captain, getCues, getWatchCues, match, printNote, routine, sideLabels } from "@/lib/raju-data";

export function MatchDayCard() {
  const quiz = useSearchParams().get("quiz") === "1";
  const { side, end, watchForAdded } = useProto();
  const cues = getCues(side, end);
  const watch = getWatchCues(watchForAdded);
  const { share, message, setMessage } = useShareCues();
  return (
    <Screen grey>
      <ScreenHeader title="Match day card" />
      <main className="space-y-3 p-3 pb-6">
        <article className={whiteCard}>
          <div className="mb-4"><SideToggle /></div>
          <p className="text-caption text-secondary">{match.home} vs {match.away} · {match.start}</p>
          <h2 className="text-h1 text-heading">{sideLabels[side]}</h2>
          {quiz && <p className="mt-1 text-body text-secondary">Say each cue out loud, then tap to check.</p>}
          <div className="mt-1 border-b border-divider">
            <CueList key={`${side}-${end}-${quiz}`} cues={cues} quiz={quiz} />
          </div>
          {watch.map(({ player, cues: watchCues }, i) => (
            <div key={player.id} className="border-b border-divider">
              <h3 className="mt-4 text-body-bold text-heading">Watch for: {player.name}</h3>
              <CueList key={String(quiz)} cues={watchCues} start={cues.length + 1 + watch.slice(0, i).flatMap((item) => item.cues).length} quiz={quiz} />
            </div>
          ))}
          <h3 className="mt-4 mb-1 text-body-bold text-heading">Walk out routine</h3>
          <ol>
            {routine.map((step, i) => <li key={step} className="text-body-relaxed text-body-color">{i + 1}. {step}</li>)}
          </ol>
          <h3 className="mt-4 mb-1 text-body-bold text-heading">{captain.name}</h3>
          <p className="text-body-relaxed text-body-color">{captain.note}</p>
        </article>
        <div className="space-y-2">
          <Link href={quiz ? "/match-day-card" : "/match-day-card?quiz=1"} replace scroll={false} className={primaryButton}>{quiz ? "Show all cues" : "Quiz me"}</Link>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={share} className={secondaryButton}>Share with coach</button>
            <button type="button" onClick={() => window.print()} className={secondaryButton}>Print</button>
          </div>
        </div>
        <p className="text-caption text-muted">{printNote}</p>
      </main>
      {message && <Toast message={message} onDone={() => setMessage(null)} />}
    </Screen>
  );
}
