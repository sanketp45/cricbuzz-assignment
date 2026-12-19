"use client";

import { useEffect, useRef, useState } from "react";
import { FeedbackCard } from "@/components/raju/FeedbackCard";
import { PitchMap } from "@/components/raju/PitchMap";
import { ProbabilityBars } from "@/components/raju/ProbabilityBars";
import { ScoringZones } from "@/components/raju/ScoringZones";
import { Screen, ScreenHeader, scrollToTop } from "@/components/raju/Screen";
import { BallTracker, ConfidenceBadge, SectionHeader, UnderlineTabs } from "@/components/raju/Small";
import { focusRing, primaryButton, secondaryButton, whiteCard } from "@/components/raju/styles";
import { useProto, type ProtoState } from "@/lib/proto-store";
import {
  getStatus, ground, likelyDeliveries, mehtaAtDeath, playOver, raoZones, scenarios, type ScenarioKey,
} from "@/lib/raju-data";
import { OverSummary } from "./OverSummary";

const modes = [{ value: "bat", label: "Bat" }, { value: "bowl", label: "Bowl" }] as const;

export function FaceTheOver() {
  const { mode, innings, end, overs, actions } = useProto();
  const key: ScenarioKey = `${mode}-${innings}`;
  const scenario = scenarios[key];
  const result = playOver(key, overs[key] ?? []);
  const [reviewing, setReviewing] = useState(false);
  const nextButton = useRef<HTMLButtonElement>(null);

  const batting = mode === "bat";
  const bowled = result.balls.length;
  const phase = reviewing && bowled ? "feedback" : result.finished ? "summary" : "pick";
  const status = getStatus(key, result);

  function change(patch: Partial<ProtoState>) {
    setReviewing(false);
    actions.update(patch);
  }
  function pick(option: string) {
    actions.pick(key, option);
    setReviewing(true);
  }
  function next() {
    setReviewing(false);
    scrollToTop();
  }
  function reset() {
    actions.resetOver(key);
    next();
  }

  useEffect(() => {
    if (phase !== "feedback") return;
    scrollToTop();
    nextButton.current?.focus({ preventScroll: true });
  }, [phase, bowled]);

  useEffect(() => {
    if (phase !== "pick") return;
    function onKey(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const option = scenarios[key].options[Number(event.key) - 1];
      if (!option) return;
      actions.pick(key, option.id);
      setReviewing(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, key, actions]);

  return (
    <Screen grey>
      <ScreenHeader title="Face the over" />
      <UnderlineTabs label="Bat or bowl" options={modes} value={mode} onChange={(value) => change({ mode: value })} />
      <main className="flex-1 space-y-4 px-3 py-4 pb-8">
        {/* Hidden once the over is under way, to keep the focus on the ball. */}
        {(bowled === 0 || phase === "summary") && (
          <div role="group" aria-label="Match situation" className="grid grid-cols-2 gap-3">
            {(["first", "chase"] as const).map((value) => {
              const selected = value === innings;
              return (
                <button key={value} type="button" aria-pressed={selected} onClick={() => change({ innings: value })} className={`rounded-xl border-2 bg-page p-4 text-left shadow-xs ${focusRing} ${selected ? "border-(--color-bg-brand-strong)" : "border-transparent"}`}>
                  <span className="flex items-center justify-between gap-2 text-caption text-secondary">
                    {value === "first" ? "Batting first" : batting ? "Chasing" : "Defending"}
                    <span aria-hidden="true" className={`size-4 shrink-0 rounded-full ${selected ? "border-5 border-(--color-bg-brand-strong)" : "border-2 border-strong"}`} />
                  </span>
                  <span className="mt-2 block text-body-bold text-heading">{scenarios[`${mode}-${value}`].title}</span>
                </button>
              );
            })}
          </div>
        )}

        <section aria-label="Scenario" className={whiteCard}>
          <p className="text-display-score text-heading">{innings === "chase" && !result.finished ? status : scenario.title}</p>
          <p className="mt-1 text-body text-secondary">{scenario.situation}</p>
          <div className="mt-5 mb-3 flex justify-between text-caption text-secondary">
            <span>This over</span>
            <span>{result.finished ? "Over done" : `${result.runs} off ${bowled}`}</span>
          </div>
          <BallTracker balls={result.balls} finished={result.finished} />
        </section>

        {phase === "feedback" && (
          <div aria-live="polite" className="space-y-4 motion-safe:animate-rise">
            <FeedbackCard scenario={scenario} result={result} />
            <button ref={nextButton} type="button" onClick={next} className={primaryButton}>
              {result.finished ? "See over summary" : `Ball ${bowled + 1}`}
            </button>
          </div>
        )}

        {phase === "summary" && <OverSummary scenarioKey={key} result={result} onReset={reset} />}

        {phase === "pick" && (
          <>
            {batting && (
              <section className={whiteCard}>
                <SectionHeader title="Likely delivery" />
                <ProbabilityBars label="Likely delivery" bars={likelyDeliveries} basis={mehtaAtDeath.basis} />
              </section>
            )}

            <section className={whiteCard}>
              <h2 className="text-h2 text-heading">{batting ? "What will you play?" : "What will you bowl?"}</h2>
              <p className="mt-1 mb-4 text-body text-secondary">{scenario.script[bowled].hint(end)}</p>
              <div className="grid grid-cols-2 gap-3">
                {scenario.options.map((option, i) => (
                  <button key={option.id} type="button" aria-keyshortcuts={String(i + 1)} onClick={() => pick(option.id)} className={`rounded-xl border border-strong bg-page p-4 text-left active:bg-muted ${focusRing}`}>
                    <span className="block text-body-md-medium text-heading">{option.name}</span>
                    <span className="mt-2 block text-caption text-secondary">{option.runs} runs expected</span>
                    <span className="mt-0.5 block text-caption text-secondary">{option.wicket}% {batting ? "out" : "wicket"}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4"><ConfidenceBadge>{scenario.sample}</ConfidenceBadge></div>
            </section>

            <section className={whiteCard}>
              <h2 className="text-h2 text-heading">Conditions</h2>
              <dl className="mt-2 divide-y divide-(--color-border-divider)">
                {[[batting ? "Bowler" : "Batter", scenario.opponent], ["Ball", scenario.conditions]].map(([name, value]) => (
                  <div key={name} className="flex justify-between gap-4 py-3 text-body">
                    <dt className="text-secondary">{name}</dt>
                    <dd className="text-right font-medium text-primary">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex items-center justify-between gap-4 border-t border-divider pt-2 text-body text-secondary">
                Bowling from
                <button
                  type="button"
                  aria-label={`Bowling from ${ground.shortEnds[end]}. Change end`}
                  onClick={() => actions.update({ end: end === "kumble" ? "dravid" : "kumble" })}
                  className={`-mr-2 min-h-11 rounded-lg px-2 text-body-medium text-link ${focusRing}`}
                >
                  {ground.shortEnds[end]} ⇄
                </button>
              </div>
            </section>

            <section className={whiteCard}>
              <SectionHeader title={batting ? "Where Mehta lands it" : "Where Rao scores"} />
              {batting ? <PitchMap title="R Mehta at the death" data={mehtaAtDeath} /> : <ScoringZones title="Where A Rao scores" data={raoZones} />}
            </section>
            {bowled > 0 && <button type="button" onClick={reset} className={secondaryButton}>Reset over</button>}
          </>
        )}
      </main>
    </Screen>
  );
}
