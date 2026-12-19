"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { homeStates, match, type HomeState } from "@/lib/raju-data";
import { SeasonSheet } from "./SeasonSheet";
import { focusRing } from "./styles";

export function MatchCard({ state }: { state: HomeState }) {
  const [formOpen, setFormOpen] = useState(false);
  const { headline, label } = homeStates[state];
  const action = `flex min-h-11 items-center rounded-lg px-2 text-caption-semibold tracking-wide text-primary uppercase ${focusRing}`;
  return (
    <section aria-label="Next match" className="overflow-hidden rounded-xl bg-page shadow-xs">
      <div className="px-4 pt-3.5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-caption text-secondary">{match.number} · {match.league}</p>
          <span className="rounded-md bg-info px-1.5 py-0.5 text-caption-bold text-inverse">{match.format}</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <ul className="space-y-1.5">
            {match.teams.map((team) => (
              <li key={team.code} className="flex items-center gap-2.5 text-body-semibold text-primary">
                <Image src={team.logo} alt="" loading="eager" width={64} height={64} className="h-8 w-9 object-contain" />
                {team.name}
              </li>
            ))}
          </ul>
          <p className="text-right">
            <span className={`block text-heading ${state === "after" ? "text-h2" : "text-display-score"}`}>{headline}</span>
            <span className="block text-caption text-secondary">{label}</span>
          </p>
        </div>
        <p className="mt-2.5 text-caption-semibold text-warning">{match.start} · {match.venueShort}</p>
      </div>
      <div className="flex justify-end gap-2 bg-strip px-2">
        <Link href="/match-day-card" className={action}>Match prep</Link>
        <button type="button" onClick={() => setFormOpen(true)} className={action}>My form</button>
      </div>
      {formOpen && <SeasonSheet onClose={() => setFormOpen(false)} />}
    </section>
  );
}
