"use client";

import Link from "next/link";
import { useState } from "react";
import { GroundSheet } from "@/components/raju/GroundSheet";
import { Icon } from "@/components/raju/Icons";
import { ReadinessRing } from "@/components/raju/ReadinessRing";
import { Sheet } from "@/components/raju/Sheet";
import { ConfidenceBadge, SectionHeader, ThreatPill } from "@/components/raju/Small";
import { card, focusRing } from "@/components/raju/styles";
import { ThreatScatter } from "@/components/raju/ThreatScatter";
import { useProto } from "@/lib/proto-store";
import { drills, getGroundView, ground, homeStates, topMatchups, type Player, type Readiness } from "@/lib/raju-data";

export function HotelHome({ readiness }: { readiness: Readiness }) {
  const { end, yorkerDrillAdded } = useProto();
  const [player, setPlayer] = useState<Player | null>(null);
  const [groundOpen, setGroundOpen] = useState(false);
  const view = getGroundView(end);
  const rowClass = `flex min-h-16 w-full items-center gap-3 rounded-lg py-3 text-left ${focusRing}`;

  return (
    <div className="space-y-8 px-4 py-6">
      <section>
        <SectionHeader title="Readiness" aside={homeStates.hotel.moment} />
        <ReadinessRing parts={readiness} />
        <div className="mt-3"><ConfidenceBadge>Based on your prep since the last match</ConfidenceBadge></div>
        {yorkerDrillAdded && (
          <p className="mt-3 flex items-center gap-2 text-body text-primary">
            <Icon name="check" /> {drills[0].name} · {drills[0].session}
          </p>
        )}
      </section>

      <section>
        <SectionHeader title="Who to prepare for" />
        <ThreatScatter onSelect={setPlayer} />
      </section>

      <section>
        <SectionHeader title="Top 3 matchups" />
        <ul className="divide-y divide-(--color-border-divider) border-y border-divider">
          {topMatchups.map((item) => {
            const content = (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block text-body-semibold text-primary">{item.name}</span>
                  <span className="block text-caption text-secondary">{item.matchup} · {item.role}</span>
                </span>
                <ThreatPill threat={item.threat} />
                <Icon name="chevron" className="size-4" />
              </>
            );
            return (
              <li key={item.id}>
                {item.href ? (
                  <Link href={item.href} className={rowClass}>{content}</Link>
                ) : (
                  <button type="button" onClick={() => setPlayer(item)} className={rowClass}>{content}</button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <SectionHeader title="Ground" />
        <button type="button" onClick={() => setGroundOpen(true)} className={`flex w-full items-center gap-3 text-left ${card} ${focusRing}`}>
          <span className="min-w-0 flex-1">
            <span className="block text-body-semibold text-primary">Short side is {view.short}, {view.shortMetres}m</span>
            <span className="block text-caption text-secondary">Bowling from {view.endName} · Long side {view.longMetres}m</span>
            <span className="block text-caption text-secondary">{ground.status}</span>
          </span>
          <Icon name="chevron" className="size-4" />
        </button>
        <ul aria-label="Conditions" className="mt-3 flex flex-wrap gap-2">
          {ground.conditions.map((item) => (
            <li key={item} className="rounded-full border border-strong px-3 py-1 text-caption-semibold text-muted">{item}</li>
          ))}
        </ul>
      </section>

      {groundOpen && <GroundSheet onClose={() => setGroundOpen(false)} />}
      {player && (
        <Sheet title={player.name} onClose={() => setPlayer(null)}>
          <div className="flex items-center gap-2"><ThreatPill threat={player.threat} /><span className="text-body text-secondary">{player.role}</span></div>
          <p className="mt-4 text-caption text-secondary">{player.matchup === "Faces" ? "Plan with the bat" : "Plan with the ball"}</p>
          <p className="text-body-lg text-primary">{player.plan}</p>
          <p className="mt-4 text-caption text-secondary">{player.similar}</p>
        </Sheet>
      )}
    </div>
  );
}
