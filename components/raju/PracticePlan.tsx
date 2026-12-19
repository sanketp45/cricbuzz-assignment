"use client";

import { useProto } from "@/lib/proto-store";
import { drills, readinessRules } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { focusRing, secondaryButton } from "./styles";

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

export function PracticePlan() {
  const { yorkerDrillAdded, drillsDone, coachSignOff, actions } = useProto();
  return (
    <>
      <ul className="divide-y divide-(--color-border-divider)">
        {drills.filter((drill) => !drill.needsAdding || yorkerDrillAdded).map((drill) => (
          <CheckRow key={drill.id} title={drill.name} detail={`${drill.session} · ${drill.detail}`} points={readinessRules.drillDone} checked={drillsDone.includes(drill.id)} onToggle={() => actions.toggleDrill(drill.id)} />
        ))}
        <CheckRow title="Coach sign off" detail="Coach has seen the plan" points={readinessRules.coachSignOff} checked={coachSignOff} onToggle={() => actions.update({ coachSignOff: !coachSignOff })} />
      </ul>
      {!yorkerDrillAdded && (
        <button type="button" onClick={actions.addYorkerDrill} className={`mt-3 ${secondaryButton}`}>Add yorker drill, +{readinessRules.yorkerDrill}</button>
      )}
    </>
  );
}
