import Link from "next/link";
import { players, threatLabels, type Threat } from "@/lib/raju-data";
import { ConfidenceBadge } from "./Small";
import { focusRing } from "./styles";

const dot: Record<Threat, string> = { high: "bg-threat-high", medium: "bg-threat-medium", low: "bg-threat-low" };

/** Each dot opens the player's page. */
export function ThreatScatter() {
  return (
    <figure>
      <div className="flex gap-1">
        <span aria-hidden="true" className="rotate-180 text-center text-caption text-secondary [writing-mode:vertical-rl]">Threat to you</span>
        <ul aria-label="Players by how likely you face them and threat" className="relative h-64 flex-1 border-b border-l border-strong">
          {players.map((player) => {
            const content = (
              <>
                <span aria-hidden="true" className={`size-4 rounded-full ${dot[player.threat]}`} />
                <span className="text-caption-semibold whitespace-nowrap text-primary">{player.name} <span className="font-normal text-secondary">({player.matchup === "Faces" ? "Bowler" : "Batter"})</span></span>
                <span className="sr-only">, {player.role}, {player.threat} threat</span>
              </>
            );
            const className = `flex h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 ${focusRing}`;
            return (
              <li key={player.id} className="absolute -translate-x-1/2 translate-y-1/2" style={{ left: `${player.likelihood * 100}%`, bottom: `${player.threatScore * 100}%` }}>
                <Link href={`/matchups/${player.id}`} className={className}>{content}</Link>
              </li>
            );
          })}
        </ul>
      </div>
      <p aria-hidden="true" className="mt-1 pl-5 text-center text-caption text-secondary">How likely you face them</p>
      <figcaption className="mt-3 space-y-2">
        <ul aria-label="Threat colors" className="flex gap-4 text-caption text-secondary">
          {(["high", "medium", "low"] as const).map((threat) => (
            <li key={threat} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-3 rounded-full ${dot[threat]}`} />
              {threatLabels[threat]}
            </li>
          ))}
        </ul>
        <ConfidenceBadge>Based on similar player types, analyst view</ConfidenceBadge>
      </figcaption>
    </figure>
  );
}
