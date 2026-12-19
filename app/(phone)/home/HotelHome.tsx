"use client";

import Link from "next/link";
import { useState } from "react";
import { GroundSheet } from "@/components/raju/GroundSheet";
import { Icon } from "@/components/raju/Icons";
import { PlayerList } from "@/components/raju/PlayerList";
import { PlayerSheet } from "@/components/raju/PlayerSheet";
import { ReadinessRing } from "@/components/raju/ReadinessRing";
import { focusRing, whiteCard } from "@/components/raju/styles";
import { ground, homeStates, topMatchups, type Player, type Readiness } from "@/lib/raju-data";

export function HotelHome({ readiness }: { readiness: Readiness }) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [groundOpen, setGroundOpen] = useState(false);
  const tile = `flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-page text-body-medium text-primary shadow-xs ${focusRing}`;

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        <Link href="/matchups" className={tile}><Icon name="people" className="size-4" />Matchups</Link>
        <button type="button" onClick={() => setGroundOpen(true)} className={tile}><Icon name="ground" className="size-4" />Ground</button>
        <Link href="/practice" className={tile}><Icon name="calendar" className="size-4" />Practice</Link>
      </div>

      <section aria-label="Readiness" className={whiteCard}>
        <ReadinessRing parts={readiness} note={homeStates.hotel.note} />
      </section>

      <section className="rounded-xl bg-page px-4 pt-1 pb-1 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-h2 text-heading">Top threats</h2>
          <Link href="/matchups" className={`-mr-2 flex min-h-11 items-center rounded-lg px-2 text-body-medium text-link ${focusRing}`}>View all</Link>
        </div>
        <PlayerList players={topMatchups} onSelect={setPlayer} />
      </section>

      <ul aria-label="Conditions" className="flex flex-wrap gap-2">
        {ground.conditions.map((item) => (
          <li key={item} className="rounded-full border border-default bg-page px-2.5 py-1 text-caption text-primary">{item}</li>
        ))}
      </ul>

      {groundOpen && <GroundSheet onClose={() => setGroundOpen(false)} />}
      {player && <PlayerSheet player={player} onClose={() => setPlayer(null)} />}
    </>
  );
}
