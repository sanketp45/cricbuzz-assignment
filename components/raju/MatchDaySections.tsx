"use client";

import { useProto } from "@/lib/proto-store";
import { captain, getWatchCues, printNote, routine } from "@/lib/raju-data";
import { Avatar } from "./Avatar";
import { CuesCard } from "./CuesCard";
import { Message } from "./Message";
import { SectionHeader } from "./Small";
import { secondaryButton, whiteCard } from "./styles";
import { Toast } from "./Toast";
import { useShareCues } from "./useShare";

/** Everything to read before the match. Used by the match day card and the bus. */
export function MatchDaySections() {
  const { watchForAdded } = useProto();
  const watch = getWatchCues(watchForAdded);
  const { share, message, setMessage } = useShareCues();
  return (
    <>
      <CuesCard />

      {watch.length > 0 && (
        <section aria-label="Watch for" className={whiteCard}>
          <SectionHeader title="Watch for" />
          <ul className="divide-y divide-(--color-border-divider)">
            {watch.map(({ player, cues }) => (
              <li key={player.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar id={player.id} className="size-10" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-body-semibold text-primary">{player.name}</h3>
                  {cues.map((cue) => <p key={cue.id} className="mt-1 text-body text-secondary">{cue.text}</p>)}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Walk out routine" className={whiteCard}>
        <SectionHeader title="Walk out routine" />
        <ol className="space-y-2">
          {routine.map((step, i) => (
            <li key={step} className="flex gap-2 text-body text-primary"><span className="w-5 shrink-0 text-body-bold text-heading">{i + 1}</span>{step}</li>
          ))}
        </ol>
      </section>

      <section aria-label="Message from your captain" className={whiteCard}>
        <SectionHeader title="Message" />
        <Message from={captain} />
      </section>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={share} className={secondaryButton}>Share with coach</button>
        <button type="button" onClick={() => window.print()} className={secondaryButton}>Print</button>
      </div>
      <p className="text-caption text-muted">{printNote}</p>
      {message && <Toast message={message} onDone={() => setMessage(null)} />}
    </>
  );
}
