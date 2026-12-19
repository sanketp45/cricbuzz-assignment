"use client";

import { useState } from "react";
import { homeStates, match, season, seasonLine, type HomeState } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { Sheet } from "./Sheet";
import { ConfidenceBadge, IllustrativeLabel } from "./Small";
import { focusOnGreen } from "./styles";

export function MatchHero({ state }: { state: HomeState }) {
  const [open, setOpen] = useState(false);
  const { headline, label } = homeStates[state];
  return (
    <header className="bg-brand-strong px-4 pt-4 pb-2 text-inverse">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-h2">{match.home} vs {match.away}</h1>
        <IllustrativeLabel onGreen />
      </div>
      <p className="text-caption">{match.number} · {match.venue} · {match.start}</p>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
        <span className="text-display-score">{headline}</span>
        <span className="text-body-medium">{label}</span>
      </p>
      <button type="button" onClick={() => setOpen(true)} className={`mt-2 flex min-h-12 w-full items-center gap-2 border-t border-(--color-bg-overlay-white-20) text-left ${focusOnGreen}`}>
        <span className="sr-only">Open Raju&apos;s season.</span>
        <span className="min-w-0 flex-1">
          <span className="block text-caption-semibold">{seasonLine}</span>
          <span className="block text-caption">Last 3: {season.lastThree.join(" · ")}</span>
        </span>
        <Icon name="chevron" className="size-4" />
      </button>
      {open && (
        <Sheet title="Raju's season" onClose={() => setOpen(false)}>
          <p className="text-body text-secondary">{season.hand}, all rounder. Debut season for {match.home}.</p>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            {[["Runs", season.runs], ["Strike rate", season.strikeRate], ["Wickets", season.wickets], ["Economy", season.economy]].map(([name, value]) => (
              <div key={name} className="rounded-xl border border-default bg-subtle p-3">
                <dt className="text-caption text-secondary">{name}</dt>
                <dd className="text-h1 text-heading">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-body-semibold text-primary">Last 3 innings</p>
          <div className="mt-2 mb-4 flex gap-2">
            {season.lastThree.map((score) => (
              <span key={score} className="rounded-full border border-strong px-3 py-1 text-body-semibold text-primary">{score}</span>
            ))}
          </div>
          <ConfidenceBadge>{season.basis}</ConfidenceBadge>
        </Sheet>
      )}
    </header>
  );
}
