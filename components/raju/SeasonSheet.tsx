import { match, season } from "@/lib/raju-data";
import { Avatar } from "./Avatar";
import { Sheet } from "./Sheet";
import { ConfidenceBadge } from "./Small";

export function SeasonSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="My form" onClose={onClose}>
      <div className="flex items-center gap-3">
        <Avatar id="raju" className="size-12" />
        <p className="text-body text-secondary">{season.hand}, all rounder. Debut season for {match.teams[0].name}.</p>
      </div>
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
  );
}
