import Link from "next/link";
import type { Player } from "@/lib/raju-data";
import { Avatar } from "./Avatar";
import { Icon } from "./Icons";
import { ThreatPill } from "./Small";
import { focusRing } from "./styles";

/** Each row opens the player's page. */
export function PlayerList({ players }: { players: Player[] }) {
  return (
    <ul className="divide-y divide-(--color-border-divider)">
      {players.map((player) => (
        <li key={player.id}>
          <Link href={`/matchups/${player.id}`} className={`flex w-full items-center gap-3 rounded-lg py-3 text-left ${focusRing}`}>
            <Avatar id={player.id} />
            <span className="min-w-0 flex-1">
              <span className="block text-body-semibold text-primary">{player.name}</span>
              <span className="block text-body text-secondary">{player.summary}</span>
            </span>
            <ThreatPill threat={player.threat} />
            <Icon name="chevron" className="-ml-1 size-4 text-secondary" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
