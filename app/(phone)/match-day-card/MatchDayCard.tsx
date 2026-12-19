"use client";

import Image from "next/image";
import { Avatar } from "@/components/raju/Avatar";
import { CuesCard } from "@/components/raju/CuesCard";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { SectionHeader } from "@/components/raju/Small";
import { secondaryButton, whiteCard } from "@/components/raju/styles";
import { Toast } from "@/components/raju/Toast";
import { useShareCues } from "@/components/raju/useShareCues";
import { useProto } from "@/lib/proto-store";
import { captain, getWatchCues, match, printNote, routine } from "@/lib/raju-data";

export function MatchDayCard() {
  const { watchForAdded } = useProto();
  const watch = getWatchCues(watchForAdded);
  const { share, message, setMessage } = useShareCues();
  return (
    <Screen grey>
      <ScreenHeader title="Match day card" caption={`${match.home} vs ${match.away} · ${match.start}`} />
      <main className="space-y-3 p-3 pb-6">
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
          <div className="flex gap-3">
            <Image src={captain.image} alt="" width={40} height={40} loading="eager" className="size-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <p className="text-body-semibold text-primary">{captain.name} <span className="text-caption text-secondary">({captain.role})</span></p>
              <p className="mt-1.5 rounded-xl rounded-tl-none bg-section px-3 py-2.5 text-body text-primary">{captain.note}</p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={share} className={secondaryButton}>Share with coach</button>
          <button type="button" onClick={() => window.print()} className={secondaryButton}>Print</button>
        </div>
        <p className="text-caption text-muted">{printNote}</p>
      </main>
      {message && <Toast message={message} onDone={() => setMessage(null)} />}
    </Screen>
  );
}
