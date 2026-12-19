"use client";

import { useProto } from "@/lib/proto-store";
import { captain, getCues, getWatchCues, ILLUSTRATIVE, match, printNote, routine, sideLabels, type Side } from "@/lib/raju-data";

/** Hidden on screen. Printing any page in the phone frame prints this, one side per sheet. */
export function PrintCard() {
  const { end, watchForAdded } = useProto();
  const watch = getWatchCues(watchForAdded);
  // Added cues make the type one step smaller, so a side still fits one A5 sheet.
  return (
    <div className="hidden print:block">
      {(["first", "chase"] satisfies Side[]).map((side) => (
        <section key={side} data-print-side={side} className="break-after-page bg-page text-strong last:break-after-auto">
          <p className="text-body-semibold">{match.number} · {match.home} vs {match.away} · {match.start}</p>
          <h1 className="mt-1 border-b-2 border-(--color-text-strong) pb-2 text-display-score">{sideLabels[side]}</h1>
          <ol>
            {getCues(side, end).map((cue, i) => (
              <li key={cue.id} className={`flex gap-3 border-b border-(--color-text-strong) ${watch.length ? "py-1 text-body-md-medium" : "py-2.5 text-body-lg"}`}>
                <span className="w-5 font-bold">{i + 1}</span>
                <span className="flex-1">{cue.text}</span>
                <span className="text-body-bold">{cue.tag}</span>
              </li>
            ))}
          </ol>
          {watch.length > 0 && (
            <>
              <h2 className="mt-3 text-body-bold">Watch for</h2>
              {watch.map(({ player, cues }) => <p key={player.id} className={watch.length > 2 ? "text-caption" : "text-note"}><strong>{player.name}.</strong> {cues.map((cue) => cue.text).join(" ")}</p>)}
            </>
          )}
          <h2 className="mt-3 text-body-bold">Walk out routine</h2>
          <ol className="text-body-relaxed">
            {routine.map((step, i) => <li key={step}>{i + 1}. {step}</li>)}
          </ol>
          <p className="mt-3 text-body-relaxed"><strong>{captain.role} {captain.name}.</strong> {captain.note}</p>
          <p className="mt-3 text-caption">{printNote} {ILLUSTRATIVE}.</p>
        </section>
      ))}
    </div>
  );
}
