"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/raju/Icons";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { UnderlineTabs } from "@/components/raju/Small";
import { primaryButton, whiteCard } from "@/components/raju/styles";
import { inningsLabels, SCENARIO_KEYS, scenarios, type Innings, type Mode } from "@/lib/faceTheOver";
import { scoreLine } from "@/lib/faceTheOverEngine";
import { useProto } from "@/lib/proto-store";
import { getGroundView, ground } from "@/lib/raju-data";

const modes = [{ value: "bat", label: "Bat" }, { value: "bowl", label: "Bowl" }] as const;
const ends = (["kumble", "dravid"] as const).map((value) => ({ value, label: ground.shortEnds[value] }));

export const playHref = (mode: Mode, innings: Innings, end: string) =>
  `/face-the-over/play?mode=${mode}&innings=${innings}&end=${end}`;

export function ScenarioPicker() {
  const { end, scenariosDone, actions } = useProto();
  const [mode, setMode] = useState<Mode>("bat");
  const [innings, setInnings] = useState<Innings>("chase");
  const scenario = scenarios[`${mode}-${innings}`];
  const view = getGroundView(end);

  return (
    <Screen grey>
      <ScreenHeader title="Face the over" caption="Rehearse the death overs" />
      <main className="flex-1 space-y-3 p-3">
        <section aria-label="Choices" className={`space-y-3 overflow-hidden ${whiteCard} pb-0`}>
          <UnderlineTabs label="Mode" showLabel options={modes} value={mode} onChange={setMode} />
          <UnderlineTabs
            label="Innings"
            showLabel
            options={(["first", "chase"] as const).map((value) => ({ value, label: inningsLabels[mode][value] }))}
            value={innings}
            onChange={setInnings}
          />
          <UnderlineTabs label="End" showLabel options={ends} value={end} onChange={(value) => actions.update({ end: value })} />
        </section>

        <section aria-label="Scenario" aria-live="polite" className={whiteCard}>
          <p className="text-caption text-secondary">{scoreLine(scenario, [])}</p>
          <p className="mt-1 text-display-score text-heading">{scenario.goal}</p>
          <p className="mt-2 text-body-semibold text-primary">vs {scenario.opponent}</p>
          <p className="mt-1 text-body text-secondary">{scenario.conditions}</p>
          <p className="text-body text-secondary">{view.endName}, short {view.short} side {view.shortMetres}m</p>
        </section>

        <section aria-label="Progress" className={whiteCard}>
          <h2 className="text-body-semibold text-heading">{scenariosDone.length} of {SCENARIO_KEYS.length} scenarios done</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {SCENARIO_KEYS.map((key) => {
              const done = scenariosDone.includes(key);
              return (
                <li key={key} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-caption-semibold ${done ? "border-(--color-bg-brand-strong) bg-brand-subtle text-primary" : "border-strong text-secondary"}`}>
                  {done ? <Icon name="check" className="size-4 text-brand-strong" /> : <span aria-hidden="true" className="size-4 rounded-full border-2 border-strong" />}
                  {scenarios[key].name}
                  <span className="sr-only">{done ? ", done" : ", to do"}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <div className="sticky bottom-0 z-10 border-t border-default bg-page p-4">
        <Link href={playHref(mode, innings, end)} onClick={actions.newOver} className={primaryButton}>Start the over</Link>
      </div>
    </Screen>
  );
}
