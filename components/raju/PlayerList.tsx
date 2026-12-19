"use client";

import Link from "next/link";
import type { Player } from "@/lib/raju-data";
import { Avatar } from "./Avatar";
import { Icon } from "./Icons";
import { ThreatPill } from "./Small";
import { focusRing } from "./styles";

/** Players with their own page open it. The rest call onSelect. */
export function PlayerList({ players, onSelect }: { players: Player[]; onSelect: (player: Player) => void }) {
  const row = `flex w-full items-center gap-3 rounded-lg py-3 text-left ${focusRing}`;
  return (
    <ul className="divide-y divide-(--color-border-divider)">
      {players.map((player) => {
        const content = (
          <>
            <Avatar id={player.id} />
            <span className="min-w-0 flex-1">
              <span className="block text-body-semibold text-primary">{player.name}</span>
              <span className="block text-caption text-secondary">{player.summary}</span>
            </span>
            <ThreatPill threat={player.threat} />
            <Icon name="chevron" className="-ml-1 size-4 text-secondary" />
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
