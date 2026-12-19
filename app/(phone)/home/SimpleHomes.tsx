"use client";

import Link from "next/link";
import { Icon } from "@/components/raju/Icons";
import { ReadinessRing } from "@/components/raju/ReadinessRing";
import { ConfidenceBadge, SectionHeader } from "@/components/raju/Small";
import { card, focusRing, primaryButton, secondaryButton } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { drills, homeStates, readinessRules, type Readiness } from "@/lib/raju-data";

function ReadinessSection({ parts, aside }: { parts: Readiness; aside: string }) {
  return (
    <section>
      <SectionHeader title="Readiness" aside={aside} />
      <ReadinessRing parts={parts} />
      <div className="mt-3"><ConfidenceBadge>Based on your prep since the last match</ConfidenceBadge></div>
    </section>
  );
}

function CheckRow({ title, detail, points, checked, onToggle }: { title: string; detail: string; points: number; checked: boolean; onToggle: () => void }) {
  return (
    <li>
      <button type="button" role="checkbox" aria-checked={checked} onClick={onToggle} className={`flex min-h-16 w-full items-center gap-3 rounded-lg py-3 text-left ${focusRing}`}>
        <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-md ${checked ? "bg-brand-strong text-inverse" : "border-2 border-strong"}`}>
          {checked && <Icon name="check" className="size-4" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-semibold text-primary">{title}</span>
          <span className="block text-caption text-secondary">{detail}</span>
        </span>
        <span className="text-body-semibold text-muted">+{points}</span>
      </button>
    </li>
  );
}

export function NetsHome({ readiness }: { readiness: Readiness }) {
  const { yorkerDrillAdded, drillsDone, coachSignOff, actions } = useProto();
  return (
    <div className="space-y-8 px-4 py-6">
      <ReadinessSection parts={readiness} aside={homeStates.nets.clock} />
      <section>
        <SectionHeader title="Practice plan" />
        <ul className="divide-y divide-(--color-border-divider) border-y border-divider">
          {drills.filter((drill) => !drill.needsAdding || yorkerDrillAdded).map((drill) => (
            <CheckRow key={drill.id} title={drill.name} detail={`${drill.session} · ${drill.detail}`} points={readinessRules.drillDone} checked={drillsDone.includes(drill.id)} onToggle={() => actions.toggleDrill(drill.id)} />
          ))}
          <CheckRow title="Coach sign off" detail="Coach has seen the plan" points={readinessRules.coachSignOff} checked={coachSignOff} onToggle={() => actions.update({ coachSignOff: !coachSignOff })} />
        </ul>
      </section>
    </div>
  );
}

export function NightHome({ readiness }: { readiness: Readiness }) {
  return (
    <div className="space-y-6 px-4 py-6">
      <ReadinessSection parts={readiness} aside={homeStates.night.clock} />
      <section className={card}>
        <h2 className="text-h2 text-heading">One look, then sleep</h2>
        <p className="mt-1 mb-4 text-body text-secondary">Read your 5 cues once. Nothing new tonight.</p>
        <Link href="/match-day-card" className={primaryButton}>Open match day card</Link>
      </section>
    </div>
  );
}

export function AfterHome() {
  return (
    <div className="px-4 py-6">
      <section className={card}>
        <h2 className="text-h2 text-heading">Review while it is fresh</h2>
        <p className="mt-1 mb-4 text-body text-secondary">Look back at the matchup you prepared for.</p>
        <Link href="/matchups/mehta" className={secondaryButton}>Raju vs R Mehta</Link>
      </section>
    </div>
  );
}
