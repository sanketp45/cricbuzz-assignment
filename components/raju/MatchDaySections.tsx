"use client";

import { useRef } from "react";
import { useProto } from "@/lib/proto-store";
import { captain, getWatchCues, homeStates, routine } from "@/lib/raju-data";
import { Avatar } from "./Avatar";
import { CuesCard } from "./CuesCard";
import { Icon } from "./Icons";
import { Message } from "./Message";
import { SectionHeader } from "./Small";
import { primaryButton, whiteCard } from "./styles";
import { Toast } from "./Toast";
import { useShareCues } from "./useShare";

/** Everything to read before the match. Used by the match day card and the bus. */
export function MatchDaySections({ bus = false }: { /** The last look: says the cues are shared, and asks only if they are not. */ bus?: boolean }) {
  const { watchForAdded } = useProto();
  const watch = getWatchCues(watchForAdded);
  const { share, message, setMessage, sharedAt } = useShareCues();
  const sharing = useRef<HTMLDivElement>(null);

  async function onShare() {
    // On the bus the button gives way to the status, so keyboard focus moves there.
    if (await share() && bus) sharing.current?.focus({ preventScroll: true });
  }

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
                  {cues.map((cue) => <p key={cue.id} className="mt-1 text-body text-secondary"><strong className="font-semibold text-strong">{cue.delivery}:</strong> {cue.cue}.</p>)}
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

      <div ref={sharing} tabIndex={-1} className="space-y-3 outline-none">
        {bus && sharedAt ? (
          <div className={`flex gap-3 ${whiteCard}`}>
            <Icon name="check" className="size-6 text-brand-strong" />
            <div>
              <p className="text-body-semibold text-primary">Shared with your analyst, {sharedAt}</p>
              <p className="mt-0.5 text-body text-secondary">{sharedAt === homeStates.bus.clock ? "Ask for your copy in the dressing room." : "It will be on paper in the dressing room."}</p>
            </div>
          </div>
        ) : (
          <>
            <button type="button" onClick={onShare} className={primaryButton}>Share with analyst</button>
            <p className="text-caption text-muted italic">
              {bus ? "Share before you hand in your phone." : "Your analyst prints this before you leave for the ground."} Your walk out routine and message are not included.
            </p>
          </>
        )}
      </div>
      {message && <Toast above={bus ? "tabs" : "nothing"} message={message} onDone={() => setMessage(null)} />}
    </>
  );
}
