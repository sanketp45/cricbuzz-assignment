"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/raju/Icons";
import { ConfidenceBadge } from "@/components/raju/Small";
import { focusRing, primaryButton, secondaryButton, whiteCard } from "@/components/raju/styles";
import type { Scenario } from "@/lib/faceTheOver";
import { scoreLine, summarise, type Call } from "@/lib/faceTheOverEngine";
import { useProto } from "@/lib/proto-store";
import { readinessRules } from "@/lib/raju-data";

export function OverSummary({ scenario, calls, onAgain }: { scenario: Scenario; calls: Call[]; onAgain: () => void }) {
  const { drillAdded, homeHref, actions } = useProto();
  const { result, runs, weakSpot } = summarise(scenario, calls);
  const { intents, deliveries, mode } = scenario.balls[0].book;
  const intentName = (id: string) => intents.find((intent) => intent.id === id)!.name;
  const deliveryName = (call: Call) => (mode === "bat" ? deliveries[call.delivery].name : `Rao went ${deliveries[call.delivery].name}`);

  useEffect(() => actions.finishScenario(scenario.key), [actions, scenario.key]);

  return (
    <section aria-label="Over summary" className="space-y-3 motion-safe:animate-rise">
      <div className={whiteCard}>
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
        <ConfidenceBadge>{scenario.sample}</ConfidenceBadge>
      </div>

      <div className="space-y-2">
        <button type="button" onClick={onAgain} className={secondaryButton}>Again</button>
        <button type="button" aria-pressed={drillAdded} onClick={actions.addDrill} className={drillAdded ? secondaryButton : primaryButton}>
          {drillAdded ? <><Icon name="check" /> Drill added · readiness +{readinessRules.yorkerDrill}</> : "Add yorker drill"}
        </button>
        <Link href={homeHref} className={`flex min-h-11 items-center justify-center rounded-lg text-body-medium text-link ${focusRing}`}>Back to Home</Link>
      </div>
    </section>
  );
}
