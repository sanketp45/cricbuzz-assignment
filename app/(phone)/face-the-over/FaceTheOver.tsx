"use client";

import { useEffect, useRef, useState } from "react";
import { FeedbackCard } from "@/components/raju/FeedbackCard";
import { PitchMap } from "@/components/raju/PitchMap";
import { ProbabilityBars } from "@/components/raju/ProbabilityBars";
import { ScoringZones } from "@/components/raju/ScoringZones";
import { Screen, ScreenHeader, scrollToTop } from "@/components/raju/Screen";
import { BallTracker, ConfidenceBadge, SectionHeader, SegmentedToggle } from "@/components/raju/Small";
import { focusRing, primaryButton, secondaryButton, whiteCard } from "@/components/raju/styles";
import { useProto, type ProtoState } from "@/lib/proto-store";
import {
  getStatus, ground, likelyDeliveries, mehtaAtDeath, OVER_BALLS, playOver, raoZones, scenarios, type ScenarioKey,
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
      <main className="flex-1 space-y-3 p-3 pb-6">
        <section aria-label="Scenario" className={`space-y-4 ${whiteCard}`}>
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <SegmentedToggle label="Bat or bowl" options={modes} value={mode} onChange={(value) => change({ mode: value })} />
          <SegmentedToggle
            label="Innings"
            options={[{ value: "first", label: "Batting first" }, { value: "chase", label: batting ? "Chasing" : "Defending" }] as const}
            value={innings}
            onChange={(value) => change({ innings: value })}
          />
        </div>

        <div>
          <p className="text-display-score text-heading">{innings === "chase" && !result.finished ? status : scenario.title}</p>
          <p className="text-body text-primary">{scenario.situation}</p>
          <div className="flex items-center justify-between gap-2">
            <p className="text-caption text-secondary">{scenario.opponent}<br />{scenario.conditions}</p>
            <button
              type="button"
              aria-label={`Bowling from ${ground.shortEnds[end]}. Change end`}
              onClick={() => actions.update({ end: end === "kumble" ? "dravid" : "kumble" })}
              className={`min-h-11 shrink-0 rounded-full border border-strong px-3 text-caption-semibold text-primary ${focusRing}`}
            >
              {ground.shortEnds[end]} ⇄
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <BallTracker balls={result.balls} finished={result.finished} />
          <span className="text-right text-caption-semibold text-primary">
            {result.finished ? "Over done" : innings === "chase" ? `${OVER_BALLS - bowled} left` : `${result.runs} off ${bowled}`}
          </span>
        </div>
        </section>

        {phase === "feedback" && (
          <div aria-live="polite" className="space-y-3 motion-safe:animate-rise">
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
                <h2 className="mb-2 text-body-bold text-heading">Likely delivery</h2>
                <ProbabilityBars label="Likely delivery" bars={likelyDeliveries} basis={mehtaAtDeath.basis} />
              </section>
            )}
            <section className={whiteCard}>
              <p className="mb-3 text-body-medium text-primary">{scenario.script[bowled].hint(end)}</p>
              <h2 className="sr-only">{batting ? "Pick your intent" : "Pick your delivery"}</h2>
              <div className="grid grid-cols-2 gap-2">
                {scenario.options.map((option, i) => (
                  <button key={option.id} type="button" aria-keyshortcuts={String(i + 1)} onClick={() => pick(option.id)} className={`min-h-16 rounded-xl border border-strong bg-subtle px-3 py-2 text-left active:bg-muted ${focusRing}`}>
                    <span className="flex justify-between text-body-bold text-primary">
                      {option.name}
                      <span aria-hidden="true" className="text-caption text-secondary">{i + 1}</span>
                    </span>
                    <span className="block text-caption text-secondary">{option.runs} runs · {option.wicket}% {batting ? "out" : "wicket"}</span>
                  </button>
                ))}
              </div>
              <div className="mt-3"><ConfidenceBadge>{scenario.sample}</ConfidenceBadge></div>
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
