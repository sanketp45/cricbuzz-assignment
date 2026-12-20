"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useProto } from "@/lib/proto-store";
import { getClips, type Player } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { SectionHeader } from "./Small";
import { focusRing, whiteCard } from "./styles";

/** What gives each delivery or shot away. Each row opens its clip. Once added, the link goes and the page says so in a toast. */
export function WatchFor({ player, onAdded }: { player: Player; onAdded?: (message: string) => void }) {
  const { watchForAdded, actions } = useProto();
  const added = watchForAdded.includes(player.id);
  const section = useRef<HTMLElement>(null);

  function add() {
    actions.addWatchFor(player.id);
    onAdded?.(`${player.name} added to match card`);
    // The link is about to go, so keyboard focus moves to the card.
    section.current?.focus({ preventScroll: true });
  }

  return (
    <section ref={section} tabIndex={-1} aria-label="Watch for" className={`${whiteCard} pb-1 outline-none`}>
      <SectionHeader title="Watch for" />
      <ul className={`divide-y divide-(--color-border-divider) ${added ? "" : "border-b border-divider"}`}>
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
      {!added && (
        <button type="button" onClick={add} className={`flex min-h-12 items-center rounded-lg text-body-medium text-link ${focusRing}`}>
          Add to match card
        </button>
      )}
    </section>
  );
}
