"use client";

import Link from "next/link";
import { getPrimaryCue, type Player } from "@/lib/raju-data";
import { Avatar } from "./Avatar";
import { Icon } from "./Icons";
import { ThreatPill } from "./Small";
import { focusRing } from "./styles";
import { WatchForLine } from "./WatchFor";

/** Players with their own page open it. The rest call onSelect. */
export function PlayerList({ players, watchFor = false, onSelect }: {
  players: Player[];
  /** Adds the bowler's main cue under each row. */
  watchFor?: boolean;
  onSelect: (player: Player) => void;
}) {
  const row = `grid w-full grid-cols-[auto_1fr_auto_auto] items-center gap-x-3 gap-y-1.5 rounded-lg py-3 text-left ${focusRing}`;
  return (
    <ul className="divide-y divide-(--color-border-divider)">
      {players.map((player) => {
        const cue = watchFor && getPrimaryCue(player);
        const content = (
          <>
            <Avatar id={player.id} />
            <span className="min-w-0">
              <span className="block text-body-semibold text-primary">{player.name}</span>
              <span className="block text-caption text-secondary">{player.summary}</span>
            </span>
            <ThreatPill threat={player.threat} />
            <Icon name="chevron" className="-ml-1 size-4 text-secondary" />
            {/* Runs under the badge and arrow, so the delivery name is not cut off. */}
            {cue && <span className="col-span-3 col-start-2 min-w-0"><WatchForLine cue={cue} /></span>}
          </>
        );
        return (
          <li key={player.id}>
            {player.href ? (
              <Link href={player.href} className={row}>{content}</Link>
            ) : (
              <button type="button" onClick={() => onSelect(player)} className={row}>{content}</button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
