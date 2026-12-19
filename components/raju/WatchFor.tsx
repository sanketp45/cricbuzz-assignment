"use client";

import Image from "next/image";
import { useState } from "react";
import { useProto } from "@/lib/proto-store";
import { clips, type Player, type WatchCue } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { IllustrativeLabel, SectionHeader } from "./Small";
import { focusRing, primaryButton, secondaryButton, whiteCard } from "./styles";

/** One line for lists: the first sign, then what it means. */
export function WatchForLine({ cue }: { cue: WatchCue }) {
  return (
    <span className="flex items-center gap-1 text-caption text-primary">
      <span className="shrink-0 rounded-md bg-warning-subtle px-1 py-0.5 text-caption-semibold text-warning">Watch for<span className="sr-only">:</span></span>
      <span className="min-w-0 truncate">{cue.cue.split(",")[0]} = {cue.delivery.toLowerCase()}</span>
    </span>
  );
}

function Thumbnail({ clipId }: { clipId?: string }) {
  const clip = clips.find((item) => item.id === clipId);
  return clip ? (
    <Image src={clip.image} alt="" width={64} height={44} loading="eager" className="h-11 w-16 shrink-0 rounded-md object-cover" />
  ) : (
    <span aria-hidden="true" className="h-11 w-16 shrink-0 rounded-md bg-data-muted" />
  );
}

/** What gives each delivery away, with a quiz and a way onto the match day card. */
export function WatchFor({ player, cues }: { player: Player; cues: WatchCue[] }) {
  const { watchForAdded, actions } = useProto();
  const [quiz, setQuiz] = useState(false);
  const [revealed, setRevealed] = useState<string[]>([]);
  const added = watchForAdded.includes(player.id);

  return (
    <section aria-label="Watch for" className={whiteCard}>
      <SectionHeader title="Watch for" aside={<IllustrativeLabel />} />
      <ul className="mb-3 divide-y divide-(--color-border-divider)">
        {cues.map(({ delivery, cue, clipId }) => {
          const hidden = quiz && !revealed.includes(delivery);
          const content = (
            <>
              <Thumbnail clipId={clipId} />
              <span className="min-w-0 flex-1">
                <span className="block text-body-semibold text-primary">{delivery}</span>
                <span aria-hidden={hidden} className={`block text-caption text-secondary transition-[filter] ${hidden ? "blur-sm select-none" : ""}`}>{cue}</span>
              </span>
            </>
          );
          const row = "flex w-full items-center gap-3 py-3 text-left";
          return (
            <li key={delivery}>
              {quiz ? (
                <button
                  type="button"
                  aria-label={hidden ? `Reveal cue, ${delivery}` : undefined}
                  onClick={() => setRevealed((names) => (names.includes(delivery) ? names : [...names, delivery]))}
                  className={`${row} rounded-lg ${focusRing}`}
                >
                  {content}
                </button>
              ) : (
                <div className={row}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="space-y-2">
        <button type="button" aria-pressed={added} onClick={() => actions.addWatchFor(player.id)} className={added ? secondaryButton : primaryButton}>
          {added ? <><Icon name="check" /> Added to match card</> : "Add to match card"}
        </button>
        <button type="button" aria-pressed={quiz} onClick={() => { setQuiz(!quiz); setRevealed([]); }} className={secondaryButton}>
          {quiz ? "Show all cues" : "Quiz me"}
        </button>
      </div>
    </section>
  );
}
