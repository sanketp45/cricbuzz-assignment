"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/raju/Icons";
import { SourceNote } from "@/components/raju/Small";
import { Toast, useToast } from "@/components/raju/Toast";
import { primaryButton, secondaryButton, whiteCard } from "@/components/raju/styles";
import type { Scenario } from "@/lib/faceTheOver";
import { scoreLine, summarise, type Call } from "@/lib/faceTheOverEngine";
import { useProto } from "@/lib/proto-store";
import { drills, getDrillToast } from "@/lib/raju-data";

export function OverSummary({ scenario, calls, onAgain }: { scenario: Scenario; calls: Call[]; onAgain: () => void }) {
  const { drillsAdded, actions } = useProto();
  const { result, runs, won, weakSpot } = summarise(scenario, calls);
  const { intents, deliveries, mode } = scenario.balls[0].book;
  const intentName = (id: string) => intents.find((intent) => intent.id === id)!.name;
  const deliveryName = (call: Call) => (mode === "bat" ? deliveries[call.delivery].name : `Rao went ${deliveries[call.delivery].name}`);

  const drill = drills.find(({ from }) => from === (mode === "bat" ? "mehta" : "rao"))!;
  const added = drillsAdded.includes(drill.id);
  const [toast, setToast] = useToast();
  const again = useRef<HTMLButtonElement>(null);

  function add() {
    actions.addDrill(drill.id);
    setToast(getDrillToast([drill.id]));
    // The button he tapped goes away, so focus moves to the one that stays.
    again.current?.focus({ preventScroll: true });
  }

  const addButton = !added && (
    <button type="button" onClick={add} className={won ? secondaryButton : primaryButton}>Add {drill.short} to practice plan</button>
  );

  useEffect(() => actions.finishScenario(scenario.key), [actions, scenario.key]);

  return (
    <section aria-label="Over summary" className="space-y-3 motion-safe:animate-rise">
      <div className={whiteCard}>
        <div className="mb-3 flex items-center gap-3">
          <span className={`flex size-12 shrink-0 items-center justify-center rounded-full text-inverse ${won ? "bg-brand-strong" : "bg-status-live"}`}>
            <Icon name={won ? "check" : "close"} className="size-7" />
          </span>
          <div>
            <p className={`text-body-bold ${won ? "text-brand-strong" : "text-danger"}`}>{won ? "You did it" : "Not this time"}</p>
            <p className="text-caption text-secondary">Goal: {scenario.goal}</p>
          </div>
        </div>
        <h2 className="text-display-score text-heading">{result}</h2>
        <p className="mt-1 text-body text-secondary">
          {calls.some((call) => call.out) && `${runs} ${runs === 1 ? "run" : "runs"} scored. `}{scoreLine(scenario, calls)}
        </p>
      </div>

      <div className={whiteCard}>
        <h3 className="text-h2 text-heading">Your calls</h3>
        <ol className="mt-1 divide-y divide-(--color-border-divider)">
          {calls.map((call, i) => {
            const right = call.intent === call.best;
            return (
              <li key={i} className="flex min-h-12 items-center gap-3 py-2">
                <span className="w-4 text-body-bold text-secondary">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-body-semibold text-primary">{intentName(call.intent)}</span>
                  <span className="block text-caption text-secondary">{deliveryName(call)}</span>
                </span>
                <span className={`text-h2 ${call.out ? "text-status-live" : "text-heading"}`}>{call.out ? "W" : call.runs}</span>
                <span className={right ? "text-brand-strong" : "text-warning"}><Icon name={right ? "check" : "alert"} /></span>
                <span className="sr-only">{right ? "Best call" : `Better: ${intentName(call.best)}`}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className={`border-l-4 border-status-warning ${whiteCard}`}>
        <h3 className="text-h2 text-heading">Weak spot</h3>
        <p className="mt-1 mb-3 text-body text-primary">
          {weakSpot
            ? <>Ball {weakSpot.ball}, {deliveryName(weakSpot)}. You chose {intentName(weakSpot.intent).toLowerCase()}. <strong>Best call: {intentName(weakSpot.best).toLowerCase()}.</strong></>
            : "None this time. Every call was the best one."}
        </p>
        <SourceNote>{scenario.sample}</SourceNote>
      </div>

      {/* After a win he plays again. After a loss the drill comes first, until it is in his plan. */}
      <div className="space-y-2">
        {!won && addButton}
        <button ref={again} type="button" onClick={onAgain} className={won || added ? primaryButton : secondaryButton}>Again</button>
        {won && addButton}
      </div>
      {toast && <Toast message={toast} onDone={() => setToast(null)} above="nothing" />}
    </section>
  );
}
