import Link from "next/link";
import { getPrimaryCue, type Player } from "@/lib/raju-data";
import { Avatar } from "./Avatar";
import { Icon } from "./Icons";
import { ThreatPill } from "./Small";
import { focusRing } from "./styles";
import { WatchForLine } from "./WatchFor";

/** Each row opens the player's page. */
export function PlayerList({ players }: { players: Player[] }) {
  return (
    <ul className="divide-y divide-(--color-border-divider)">
      {players.map((player) => (
        <li key={player.id}>
          <Link href={`/matchups/${player.id}`} className={`grid w-full grid-cols-[auto_1fr_auto_auto] items-center gap-x-3 gap-y-1 rounded-lg py-3 text-left ${focusRing}`}>
            <Avatar id={player.id} />
            <span className="min-w-0">
              <span className="block text-body-semibold text-primary">{player.name}</span>
              <span className="block text-caption text-secondary">{player.summary}</span>
            </span>
            <ThreatPill threat={player.threat} />
            <Icon name="chevron" className="-ml-1 size-4 text-secondary" />
            {/* Runs under the badge and arrow, so the delivery name is not cut off. */}
            <span className="col-span-3 col-start-2 min-w-0"><WatchForLine cue={getPrimaryCue(player)} /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
