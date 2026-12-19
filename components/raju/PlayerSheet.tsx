import type { Player } from "@/lib/raju-data";
import { Avatar } from "./Avatar";
import { Sheet } from "./Sheet";
import { ThreatPill } from "./Small";

export function PlayerSheet({ player, onClose }: { player: Player; onClose: () => void }) {
  return (
    <Sheet title={player.name} onClose={onClose}>
      <div className="flex items-center gap-3">
        <Avatar id={player.id} className="size-12" />
        <span className="flex-1 text-body text-secondary">{player.role}</span>
        <ThreatPill threat={player.threat} />
      </div>
      <p className="mt-4 text-caption text-secondary">{player.matchup === "Faces" ? "Plan with the bat" : "Plan with the ball"}</p>
      <p className="text-body-lg text-primary">{player.plan}</p>
      <p className="mt-4 text-caption text-secondary">{player.similar}</p>
    </Sheet>
  );
}
