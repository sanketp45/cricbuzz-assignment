"use client";

import { GroundMap } from "@/components/raju/GroundMap";
import { ProbabilityBars } from "@/components/raju/ProbabilityBars";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { SourceNote } from "@/components/raju/Small";
import { whiteCard } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { match, venueStats } from "@/lib/raju-data";

export function Ground() {
  const { end, actions } = useProto();
  return (
    <Screen grey>
      <ScreenHeader title="Ground" parent="/home?state=hotel" />
      <main className="space-y-3 p-3 pb-6">
        <section className={whiteCard}>
          <h2 className="text-h2 text-heading">{match.venue}</h2>
          <p className="mb-4 text-body text-secondary">{match.number} · {match.start}</p>
          <GroundMap end={end} onEndChange={(next) => actions.update({ end: next })} />
        </section>

        <section className={whiteCard}>
          <h2 className="text-h2 text-heading">Average scores</h2>
          <dl className="mt-4 grid grid-cols-2 gap-2">
            {venueStats.averages.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-default bg-subtle p-3">
                <dt className="text-caption text-secondary">{stat.label}</dt>
                <dd className="text-display-score text-heading">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <dl className="mt-2 divide-y divide-(--color-border-divider)">
            {venueStats.records.map((stat) => (
              <div key={stat.label} className="flex justify-between gap-3 py-2.5 text-body text-primary">
                <dt>{stat.label}</dt>
                <dd className="text-body-semibold">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4"><SourceNote>{venueStats.basis}</SourceNote></div>
        </section>

        <section className={whiteCard}>
          <h2 className="text-h2 text-heading">Where the runs come</h2>
          <p className="mb-4 text-body text-secondary">Average first innings, by phase</p>
          <ProbabilityBars label="Average runs by phase" bars={venueStats.phases} basis={venueStats.basis} />
        </section>
      </main>
    </Screen>
  );
}
