"use client";

import Link from "next/link";
import { Icon } from "@/components/raju/Icons";
import { ConfidenceBadge } from "@/components/raju/Small";
import { primaryButton, secondaryButton, whiteCard } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { getSummary, scenarios, type OverResult, type ScenarioKey } from "@/lib/raju-data";

export function OverSummary({ scenarioKey, result, onReset }: { scenarioKey: ScenarioKey; result: OverResult; onReset: () => void }) {
  const { yorkerDrillAdded, homeHref, actions } = useProto();
  const { verdict, risky, weakness } = getSummary(scenarioKey, result);
  const batting = scenarioKey.startsWith("bat");
  return (
    <section aria-label="Over summary" className="space-y-3 motion-safe:animate-rise">
      <div className={whiteCard}>
        <h2 className="text-h1 text-heading">{verdict}</h2>
        <p className="mt-1 text-body text-primary">
          {result.runs} {result.runs === 1 ? "run" : "runs"} off {result.balls.length} balls{result.wickets ? `, ${result.wickets} wicket` : ""}
        </p>
        <h3 className="mt-4 text-caption text-secondary">{batting ? "Risky choices" : "Costly choices"}</h3>
        {risky.length ? (
          <ul className="divide-y divide-(--color-border-divider)">
            {risky.map((item) => (
              <li key={item.ball} className="flex justify-between gap-3 py-2 text-body text-primary">
                <span>Ball {item.ball}. {item.text}</span>
                <span className="shrink-0 text-body-bold">{item.result}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-body text-primary">None this over.</p>
        )}
        <h3 className="mt-4 text-caption text-secondary">Weakness exposed</h3>
        <p className="mt-1 mb-4 text-body-semibold text-primary">{weakness}</p>
        <ConfidenceBadge>{scenarios[scenarioKey].sample}</ConfidenceBadge>
      </div>
      <button type="button" aria-pressed={yorkerDrillAdded} onClick={actions.addYorkerDrill} className={yorkerDrillAdded ? secondaryButton : primaryButton}>
        {yorkerDrillAdded ? <><Icon name="check" /> Added · Practice plan</> : "Add yorker drill"}
      </button>
      <Link href={homeHref} className={yorkerDrillAdded ? primaryButton : secondaryButton}>Back to Home</Link>
      <button type="button" onClick={onReset} className={secondaryButton}>Reset over</button>
    </section>
  );
}
