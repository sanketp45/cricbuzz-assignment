"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/raju/Icons";
import { PitchMap } from "@/components/raju/PitchMap";
import { ScoringZones } from "@/components/raju/ScoringZones";
import { Screen, scrollToTop } from "@/components/raju/Screen";
import { Sheet } from "@/components/raju/Sheet";
import { BallTracker, ConfidenceBadge, IllustrativeLabel, SegmentedToggle } from "@/components/raju/Small";
import { focusRing, primaryButton, secondaryButton } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import {
  getGoal, getMehtaZones, getSummary, likelyDeliveries, playOver, raoZones, scenarios, SIMILAR_SAMPLE,
  type Bar, type DeliveryFilter, type Innings, type Mode, type ScenarioKey,
} from "@/lib/faceTheOver";
import { getGroundView } from "@/lib/raju-data";
import { MehtaDrawer } from "./MehtaDrawer";

const modes = [{ value: "bat", label: "Bat" }, { value: "bowl", label: "Bowl" }] as const;
const inningsLabels: Record<Mode, Record<Innings, string>> = {
  bat: { first: "Batting first", chase: "Chasing" },
  bowl: { first: "Bowling first", chase: "Defending" },
};
const card = "rounded-xl border border-default bg-subtle p-4";
const allZones = getMehtaZones({ delivery: "all", over: null, dew: false });
const topZones: Bar[] = [...raoZones.zones]
  .sort((a, b) => b.share - a.share)
  .slice(0, 4)
  .map((zone) => ({ id: zone.name, label: zone.name, value: zone.share, display: `${zone.share}%` }));

/** Opened from the matchup page, the key changes and the over starts fresh. */
export function FaceTheOver() {
  const { overRun } = useProto();
  return <Over key={overRun} />;
}

function Over() {
  const { end, yorkerDrillAdded, homeHref, actions } = useProto();
  const [mode, setMode] = useState<Mode>("bat");
  const [innings, setInnings] = useState<Innings>("chase");
  /** Balls already played. Its length is the ball index. */
  const [picks, setPicks] = useState<string[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [drawer, setDrawer] = useState<DeliveryFilter | "rao" | null>(null);

  const key: ScenarioKey = `${mode}-${innings}`;
  const scenario = scenarios[key];
  const result = playOver(key, picks);
  const last = result.balls[result.balls.length - 1];
  const option = scenario.options.find((item) => item.id === pick);
  const batting = mode === "bat";
  const view = getGroundView(end);
  const bars = batting ? likelyDeliveries : topZones;
  const max = Math.max(...bars.map((bar) => bar.value));
  const closeDrawer = useCallback(() => setDrawer(null), []);

  const choose = useCallback((id: string) => { setPick(id); setHint(false); }, []);

  function restart() {
    setPicks([]);
    setPick(null);
    setHint(false);
  }
  function next() {
    if (!pick) return setHint(true);
    setPicks([...picks, pick]);
    setPick(null);
    scrollToTop();
  }

  useEffect(() => {
    if (drawer || result.finished) return;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const item = scenarios[key].options[Number(event.key) - 1];
      if (item) choose(item.id);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer, result.finished, key, choose]);

  const summary = result.finished ? getSummary(key, result) : null;

  return (
    <Screen broadcast>
      <header className="sticky top-0 z-20 border-b border-default bg-page px-1 pb-3">
        <div className="flex h-14 items-center gap-1">
          <Link href={homeHref} aria-label="Back to Home" className={`flex size-11 shrink-0 items-center justify-center rounded-full ${focusRing}`}><Icon name="back" /></Link>
          <h1 className="min-w-0 flex-1 text-h1 text-heading">Face the over</h1>
          <IllustrativeLabel />
          <button type="button" aria-label="Reset over" onClick={restart} className={`flex size-11 shrink-0 items-center justify-center rounded-full ${focusRing}`}><Icon name="reset" /></button>
        </div>
        <button
          type="button"
          aria-label={`Bowling from ${view.endName}, short ${view.short} side ${view.shortMetres} metres. Change end`}
          onClick={() => actions.update({ end: end === "kumble" ? "dravid" : "kumble" })}
          className={`ml-3 min-h-11 rounded-full border border-strong bg-subtle px-4 text-caption-semibold text-primary ${focusRing}`}
        >
          {view.endName} · short {view.short} side {view.shortMetres}m ⇄
        </button>
      </header>

      <main className="flex-1 space-y-4 p-4">
        <div className="space-y-2">
          <SegmentedToggle label="Bat or bowl" options={modes} value={mode} onChange={(value) => { setMode(value); restart(); }} />
          <SegmentedToggle
            label="Innings"
            options={(["first", "chase"] as const).map((value) => ({ value, label: inningsLabels[mode][value] }))}
            value={innings}
            onChange={(value) => { setInnings(value); restart(); }}
          />
        </div>

        <section aria-label="Scenario" className={card}>
          <p className="text-caption text-secondary">{scenario.situation}</p>
          <p aria-live="polite" className="mt-1 text-display-score text-heading">{getGoal(key, result)}</p>
          <p className="mt-1 mb-4 text-body text-primary">{scenario.opponent} · {scenario.conditions.toLowerCase()}</p>
          <BallTracker balls={result.balls} finished={result.finished} />
          {last && (
            <p role="status" className="mt-4 text-body text-primary"><span className="font-semibold">{last.revealed}.</span> {last.outcome.text}</p>
          )}
        </section>

        {summary ? (
          <section aria-label="Over summary" className="space-y-3 motion-safe:animate-rise">
            <div className={card}>
              <h2 className="text-h2 text-heading">{summary.plan}</h2>
              <p className="mt-2 text-body text-primary">{summary.played}</p>
              <p className="mt-4 border-l-4 border-status-warning pl-3 text-body-semibold text-primary">{summary.weakSpot}</p>
              <div className="mt-4"><ConfidenceBadge>{SIMILAR_SAMPLE}</ConfidenceBadge></div>
            </div>
            <button type="button" aria-pressed={yorkerDrillAdded} onClick={actions.addYorkerDrill} className={yorkerDrillAdded ? secondaryButton : primaryButton}>
              {yorkerDrillAdded ? <><Icon name="check" /> Added · Practice plan</> : "Add yorker drill"}
            </button>
            <button type="button" onClick={() => { restart(); scrollToTop(); }} className={secondaryButton}>Again</button>
            <Link href={homeHref} className={yorkerDrillAdded ? primaryButton : secondaryButton}>Back to Home</Link>
          </section>
        ) : (
          <>
            <div className="flex gap-3">
              <section className={`min-w-0 flex-1 ${card} pb-2`}>
                <h2 className="text-body-bold text-heading">{batting ? "Likely delivery" : "His scoring zones"}</h2>
                <ul className="mt-1">
                  {bars.map((bar) => (
                    <li key={bar.id}>
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-label={`${bar.label} ${bar.display}. ${batting ? "Show where he bowls it" : "Show all his zones"}`}
                        onClick={() => setDrawer(batting ? (bar.id as DeliveryFilter) : "rao")}
                        className={`flex min-h-11 w-full flex-col justify-center gap-1.5 rounded-md ${focusRing}`}
                      >
                        <span className={`flex w-full justify-between text-primary ${bar.value === max ? "text-caption-bold" : "text-caption"}`}><span>{bar.label}</span><span>{bar.display}</span></span>
                        <span className={`block h-1.5 rounded-r-sm ${bar.value === max ? "bg-brand" : "bg-data-muted"}`} style={{ width: `${(bar.value / max) * 100}%` }} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={batting ? "Pitch map. Tap to see where he bowls" : "Wagon wheel. Tap to see where he scores"}
                onClick={() => setDrawer(batting ? "all" : "rao")}
                className={`flex w-32 shrink-0 flex-col items-center justify-center gap-3 rounded-xl border border-default bg-subtle p-3 ${focusRing}`}
              >
                {batting ? <PitchMap size="mini" cells={allZones.cells} /> : <ScoringZones mini title="Where A Rao scores" data={raoZones} />}
                <span className="flex items-center gap-1 text-left text-caption text-secondary">
                  {batting ? "Tap to see where he bowls" : "Tap to see where he scores"}
                  <Icon name="chevron" className="size-4" />
                </span>
              </button>
            </div>

            <p className="rounded-r-xl border-l-4 border-status-warning bg-subtle p-4 text-body-medium text-primary">{scenario.script[picks.length].hint(end)}</p>

            <section>
              <h2 className="mb-3 text-body-bold text-heading">{batting ? "Your intent" : "Your delivery"}</h2>
              <div className="grid grid-cols-2 gap-3">
                {scenario.options.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={item.id === pick}
                    aria-keyshortcuts={String(i + 1)}
                    onClick={() => choose(item.id)}
                    className={`min-h-13 rounded-xl border-2 px-3 text-body-semibold ${focusRing} ${item.id === pick ? "border-(--color-bg-brand) bg-brand-strong text-inverse" : "border-strong bg-subtle text-primary"}`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </section>

            <section aria-label="Feedback" aria-live="polite">
              {option ? (
                <div className={card}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-h2 text-heading">{option.runs} runs <span className="text-body text-secondary">expected</span></p>
                    <span className={`rounded-md px-2 py-1 text-caption-bold ${batting ? "bg-status-live text-inverse" : "bg-muted text-primary"}`}>{option.wicket}% {batting ? "out risk" : "wicket chance"}</span>
                  </div>
                  <p className="mt-2 mb-3 text-body text-primary">{option.verdict}</p>
                  <ConfidenceBadge>{SIMILAR_SAMPLE}</ConfidenceBadge>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-(--color-text-secondary) p-4 text-body text-secondary">
                  Pick {batting ? "an intent" : "a delivery"} to see the odds.
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {!summary && (
        <div className="sticky bottom-0 z-10 border-t border-default bg-page p-4">
          <p role="status" className={hint ? "mb-2 text-center text-body-medium text-primary" : "sr-only"}>{hint && `Pick ${batting ? "an intent" : "a delivery"} first`}</p>
          <button type="button" aria-disabled={!pick} onClick={next} className={pick ? primaryButton : `${primaryButton} !bg-muted !text-muted`}>Next ball</button>
        </div>
      )}

      {drawer === "rao" && (
        <Sheet title="Where Rao scores" badge={<IllustrativeLabel />} onClose={closeDrawer}>
          <ScoringZones title="Where A Rao scores" data={raoZones} />
        </Sheet>
      )}
      {drawer && drawer !== "rao" && <MehtaDrawer delivery={drawer} onDelivery={setDrawer} onClose={closeDrawer} />}
    </Screen>
  );
}
