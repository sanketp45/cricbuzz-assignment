"use client";

import { useState } from "react";
import { isHomeState, useProto, type ProtoState } from "@/lib/proto-store";
import { drills, getReadiness, getScore, homeStates, readinessRules } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { focusRing, secondaryButton } from "./styles";
import { Toast } from "./Toast";

type Progress = Pick<ProtoState, "yorkerDrillAdded" | "drillsDone" | "coachSignOff">;

/** Score for the match state Home was last on, or the hotel if that state has none. */
function scoreFor(homeHref: string, progress: Progress) {
  const state = new URLSearchParams(homeHref.split("?")[1]).get("state");
  const scored = isHomeState(state) && homeStates[state].readiness ? state : "hotel";
  return getScore(getReadiness(scored, progress)!);
}

export function ReadinessNow() {
  const proto = useProto();
  return <>Readiness {scoreFor(proto.homeHref, proto)} of 100</>;
}

function CheckRow({ title, detail, points, checked, onToggle }: { title: string; detail: string; points: number; checked: boolean; onToggle: () => void }) {
  return (
    <li>
      <button type="button" role="checkbox" aria-checked={checked} onClick={onToggle} className={`flex min-h-16 w-full items-center gap-3 rounded-lg py-3.5 text-left ${focusRing}`}>
        <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-md ${checked ? "bg-brand-strong text-inverse motion-safe:animate-pop" : "border-2 border-strong"}`}>
          {checked && <Icon name="check" className="size-4" />}
        </span>
        <span className="min-w-0 flex-1">
          {/* The strike is a background line, so it can draw itself from left to right. */}
          <span className={`bg-[linear-gradient(currentColor,currentColor)] bg-[position:0_55%] bg-no-repeat text-body-semibold transition-[background-size,color] duration-300 motion-reduce:transition-none ${checked ? "bg-[length:100%_1.5px] text-secondary" : "bg-[length:0%_1.5px] text-primary"}`}>
            {title}
          </span>
          <span className="mt-0.5 block text-caption text-secondary">{detail}</span>
        </span>
        <span className={`text-body-semibold ${checked ? "text-brand-strong" : "text-muted"}`}>+{points}</span>
      </button>
    </li>
  );
}

export function PracticePlan() {
  const { yorkerDrillAdded, drillsDone, coachSignOff, homeHref, actions } = useProto();
  const [nudge, setNudge] = useState<{ id: number; text: string } | null>(null);
  const now: Progress = { yorkerDrillAdded, drillsDone, coachSignOff };

  /** Says what changed and the new score. Undoing something stays quiet. */
  function celebrate(text: string, change: Partial<Progress>) {
    const from = scoreFor(homeHref, now);
    const to = scoreFor(homeHref, { ...now, ...change });
    setNudge((last) => ({ id: (last?.id ?? 0) + 1, text: `${text}. Readiness ${from} to ${to}` }));
  }

  return (
    <>
      <ul className="divide-y divide-(--color-border-divider)">
        {drills.filter((drill) => !drill.needsAdding || yorkerDrillAdded).map((drill) => {
          const done = drillsDone.includes(drill.id);
          return (
            <CheckRow
              key={drill.id}
              title={drill.name}
              detail={`${drill.session} · ${drill.detail}`}
              points={readinessRules.drillDone}
              checked={done}
              onToggle={() => {
                actions.toggleDrill(drill.id);
                if (done) setNudge(null);
                else celebrate(`${drill.name} done`, { drillsDone: [...drillsDone, drill.id] });
              }}
            />
          );
        })}
        <CheckRow
          title="Coach sign off"
          detail="Coach has seen the plan"
          points={readinessRules.coachSignOff}
          checked={coachSignOff}
          onToggle={() => {
            actions.update({ coachSignOff: !coachSignOff });
            if (coachSignOff) setNudge(null);
            else celebrate("Coach signed off", { coachSignOff: true });
          }}
        />
      </ul>
      {!yorkerDrillAdded && (
        <button
          type="button"
          onClick={() => {
            // Announced here, so Home does not announce it a second time.
            actions.update({ yorkerDrillAdded: true, yorkerDrillSeen: true });
            celebrate("Yorker drill added", { yorkerDrillAdded: true });
          }}
          className={`mt-3 ${secondaryButton}`}
        >
          Add yorker drill, +{readinessRules.yorkerDrill}
        </button>
      )}
      {nudge && <Toast key={nudge.id} message={nudge.text} onDone={() => setNudge(null)} />}
    </>
  );
}
