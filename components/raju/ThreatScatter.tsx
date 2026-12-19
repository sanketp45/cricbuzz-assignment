"use client";

import Link from "next/link";
import { players, threatLabels, type Player, type Threat } from "@/lib/raju-data";
import { ConfidenceBadge } from "./Small";
import { focusRing } from "./styles";

const dot: Record<Threat, { fill: string; outline: string }> = {
  high: { fill: "bg-threat-high", outline: "border-threat-high" },
  medium: { fill: "bg-threat-medium", outline: "border-threat-medium" },
  low: { fill: "bg-threat-low", outline: "border-threat-low" },
};

/** Players with their own page open it. The rest call onSelect. */
export function ThreatScatter({ onSelect }: { onSelect: (player: Player) => void }) {
  return (
    <figure>
      <div className="flex gap-1">
        <span aria-hidden="true" className="rotate-180 text-center text-caption text-secondary [writing-mode:vertical-rl]">Threat to Raju</span>
        <ul aria-label="Players by how likely Raju faces them and threat" className="relative h-64 flex-1 border-b border-l border-strong">
          {players.map((player) => {
            const colors = dot[player.threat];
            const content = (
              <>
                <span aria-hidden="true" className={`size-4 rounded-full ${player.matchup === "Faces" ? colors.fill : `border-4 bg-page ${colors.outline}`}`} />
                <span className="text-caption-semibold whitespace-nowrap text-primary">{player.name}</span>
                <span className="sr-only">, {player.role}, {player.threat} threat</span>
              </>
            );
            const className = `flex h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 ${focusRing}`;
            return (
              <li key={player.id} className="absolute -translate-x-1/2 translate-y-1/2" style={{ left: `${player.likelihood * 100}%`, bottom: `${player.threatScore * 100}%` }}>
                {player.href ? (
                  <Link href={player.href} className={className}>{content}</Link>
                ) : (
                  <button type="button" onClick={() => onSelect(player)} className={className}>{content}</button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <p aria-hidden="true" className="mt-1 pl-5 text-center text-caption text-secondary">How likely he faces them</p>
      <figcaption className="mt-3 space-y-2">
        <ul aria-label="Threat colors" className="flex gap-4 text-caption text-secondary">
          {(["high", "medium", "low"] as const).map((threat) => (
            <li key={threat} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-3 rounded-full ${dot[threat].fill}`} />
              {threatLabels[threat]}
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-secondary">
          <span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-full bg-(--color-text-secondary)" />Raju bats vs them</span>
          <span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-full border-3 border-(--color-text-secondary)" />Raju bowls to them</span>
        </p>
        <ConfidenceBadge>Based on similar player types, analyst view</ConfidenceBadge>
      </figcaption>
    </figure>
  );
}
