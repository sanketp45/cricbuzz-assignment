"use client";

import Image from "next/image";
import Link from "next/link";
import { useProto } from "@/lib/proto-store";
import { getClips, type Player } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { IllustrativeLabel, SectionHeader } from "./Small";
import { focusRing, whiteCard } from "./styles";

/** What gives each delivery or shot away. Each row opens its clip. */
export function WatchFor({ player }: { player: Player }) {
  const { watchForAdded, actions } = useProto();
  const added = watchForAdded.includes(player.id);

  return (
    <section aria-label="Watch for" className={`${whiteCard} pb-1`}>
      <SectionHeader title="Watch for" aside={<IllustrativeLabel />} />
      <ul className="divide-y divide-(--color-border-divider) border-b border-divider">
        {player.watchFor.map(({ delivery, cue, clipId }) => {
          const [clip] = getClips([clipId]);
          return (
            <li key={delivery}>
              <Link href={`/clips?bowler=${player.id}&clip=${clipId}`} className={`flex items-center gap-3 rounded-lg py-3 ${focusRing}`}>
                <span className="relative shrink-0">
                  <Image src={clip.image} alt="" width={64} height={44} loading="eager" className="h-11 w-16 rounded-md object-cover" />
                  <span className="absolute inset-0 m-auto flex size-6 items-center justify-center rounded-full bg-page text-brand-strong shadow-sm">
                    <Icon name="play" className="size-4" />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-body-md-medium text-primary">{delivery}</span>
                  <span className="block text-body text-secondary">{cue}</span>
                </span>
                <span className="sr-only">, play clip</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <button type="button" aria-pressed={added} onClick={() => actions.addWatchFor(player.id)} className={`flex min-h-12 items-center gap-1.5 rounded-lg text-body-medium text-link ${focusRing}`}>
        {added && <Icon name="check" className="size-4" />}
        {added ? "Added to match card" : "Add to match card"}
      </button>
    </section>
  );
}
