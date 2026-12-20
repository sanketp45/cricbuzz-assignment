"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { IntentPicker } from "@/components/fto/IntentPicker";
import { OverSummary } from "@/components/fto/OverSummary";
import { OverTracker } from "@/components/fto/OverTracker";
import { PitchView, type PitchZone } from "@/components/fto/PitchView";
import { ResultStrip } from "@/components/fto/ResultStrip";
import { WhereDrawer } from "@/components/fto/WhereDrawer";
import { Icon } from "@/components/raju/Icons";
import { Screen, scrollToTop, useGoBack } from "@/components/raju/Screen";
import { focusRing, primaryButton } from "@/components/raju/styles";
import { DELIVERIES, endCue, scenarios, type ScenarioKey, type ZoneId } from "@/lib/faceTheOver";
import { reduceOver, risk, startOver, type OverState } from "@/lib/faceTheOverEngine";
import { useProto } from "@/lib/proto-store";
import { getGroundView, ground, type End } from "@/lib/raju-data";

/** Reads the choices. A new start from the picker or the matchup page remounts the over. */
export function Play() {
  const params = useSearchParams();
  const { overRun } = useProto();
  const mode = params.get("mode") === "bowl" ? "bowl" : "bat";
  const innings = params.get("innings") === "first" ? "first" : "chase";
  const end = params.get("end") === "dravid" ? "dravid" : "kumble";
  const run = `${mode}-${innings}-${end}-${overRun}`;
  return <Over key={run} run={run} scenarioKey={`${mode}-${innings}`} end={end} />;
}

/** The over in progress, so watching a clip and coming back does not start it again. */
let paused: { run: string; state: OverState } | null = null;

function Over({ run, scenarioKey, end }: { run: string; scenarioKey: ScenarioKey; end: End }) {
  const scenario = scenarios[scenarioKey];
  const [state, dispatch] = useReducer(reduceOver, scenarioKey, (key) => (paused?.run === run ? paused.state : startOver(key)));
  useEffect(() => { paused = { run, state }; }, [run, state]);
  /** The ball has reached its zone, so the result can show. */
  const [landed, setLanded] = useState(state.phase === "result");
  const [target, setTarget] = useState<ZoneId | null>(null);
  const [drawer, setDrawer] = useState<{ zone: ZoneId | null } | null>(null);

  const ball = scenario.balls[state.index];
  const { book } = ball;
  const batting = book.mode === "bat";
  const inFlight = state.phase === "result" && !landed;
  const shown = inFlight ? state.calls.slice(0, -1) : state.calls;
  const call = state.phase === "result" ? state.calls[state.calls.length - 1] : undefined;

  const zones: PitchZone[] = batting
    ? DELIVERIES.map(({ id, name }, i) => ({ id, name, value: ball.probs[i], detail: `${ball.probs[i]}%`, label: `${name}, ${ball.probs[i]} percent, open where he bowls` }))
    : book.intents.map((intent) => {
        const value = risk(ball, intent);
        return { id: intent.id as ZoneId, name: intent.name, value, detail: `${value}% wicket`, label: `${intent.name}, ${value} percent wicket chance, aim here` };
      });

  const openDrawer = useCallback((zone: ZoneId | null, from: Element) => {
    // Safari does not focus what you tap, and the drawer hands focus back to it.
    (from as HTMLElement).focus({ preventScroll: true });
    setDrawer({ zone });
  }, []);
  const closeDrawer = useCallback(() => setDrawer(null), []);

  function bowl(intent: string) {
    setLanded(false);
    dispatch({ type: "pick", intent });
  }
  function land() {
    setLanded(true);
    if (call?.out) navigator.vibrate?.(60);
  }
  function move(type: "next" | "again") {
    setTarget(null);
    setLanded(false);
    dispatch({ type });
    scrollToTop();
  }

  return (
    <Screen grey>
      <PlayHeader back={`/matchups/${batting ? "mehta" : "rao"}`} end={end} />
      <main className="flex-1 space-y-2 p-3">
        {state.phase === "summary" ? (
          <OverSummary scenario={scenario} calls={state.calls} onAgain={() => move("again")} />
        ) : (
          <>
            {/* Stays in view while the pitch scrolls under it: the score, and the cue or the result. */}
            <div className="sticky top-0 z-10 -mx-3 -mt-3 space-y-2 bg-section px-3 pt-3 pb-1">
              <OverTracker scenario={scenario} calls={shown} over={state.over && landed} />
              {call && landed ? (
                <ResultStrip ball={ball} call={call} />
              ) : (
                <p className="flex min-h-20 items-center rounded-xl border-l-4 border-status-warning bg-page px-4 py-3 text-body-medium text-primary shadow-xs">
                  {ball.cue} {endCue[book.mode][end]}
                </p>
              )}
            </div>

            <section aria-label="Pitch" className="relative overflow-hidden rounded-xl bg-page shadow-xs">
              <PitchView
                view={book.mode}
                end={end}
                zones={zones}
                max={batting ? 55 : 14}
                selected={target}
                onZone={batting ? openDrawer : (id) => { if (state.phase === "pick") setTarget(id); }}
                ball={call && {
                  key: String(state.index),
                  zone: batting ? DELIVERIES[call.delivery].id : (call.intent as ZoneId),
                  landed,
                  onLand: land,
                }}
              />
              <div className="flex min-h-11 items-center justify-between gap-2 px-3 text-caption text-secondary">
                {batting ? "Tap a zone to see where he lands it" : (
                  <>
                    Tap a zone to aim
                    <button type="button" aria-haspopup="dialog" onClick={(event) => openDrawer(null, event.currentTarget)} className={`min-h-11 rounded-lg text-body-medium text-link ${focusRing}`}>See where Rao generally scores</button>
                  </>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {state.phase !== "summary" && (
        <div className="sticky bottom-0 z-10 border-t border-default bg-page p-3">
          {call && landed ? (
            <button type="button" onClick={() => move("next")} className={`min-h-14 ${primaryButton}`}>{state.over ? "See summary" : "Next ball"}</button>
          ) : batting ? (
            <IntentPicker intents={book.intents} picked={call?.intent ?? null} onPick={bowl} />
          ) : (
            <button type="button" disabled={!target || inFlight} onClick={() => target && bowl(target)} className={`min-h-14 ${primaryButton} disabled:bg-muted disabled:text-muted`}>Bowl it</button>
          )}
        </div>
      )}

      {drawer && <WhereDrawer mode={book.mode} zone={drawer.zone} onClose={closeDrawer} />}
    </Screen>
  );
}

function PlayHeader({ back, end }: { back: string; end: End }) {
  const view = getGroundView(end);
  const goBack = useGoBack(back);
  const [open, setOpen] = useState(false);
  const tip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => { if (!tip.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center gap-1 border-b border-default bg-page pr-3 pl-1">
      <Link href={back} onClick={goBack} aria-label="Close" className={`flex size-11 shrink-0 items-center justify-center rounded-full ${focusRing}`}>
        <Icon name="close" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-body-bold text-heading">Face the over</h1>
      </div>
      <div ref={tip} className="relative">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`min-h-11 rounded-xl border border-strong px-3 text-left text-caption text-secondary ${focusRing}`}>
          <span className="block text-caption-semibold text-primary">{view.endName}</span>
          short {view.short} side {view.shortMetres}m
        </button>
        {open && (
          <p role="status" className="absolute top-full right-0 mt-2 w-64 rounded-xl bg-inverse p-3 text-body text-inverse shadow-md">
            Strip {ground.strip.number} is {ground.strip.metresWest}m west of centre, so the {view.short} side is short from this end: {view.shortMetres}m against {view.longMetres}m. For a right hand batter.
          </p>
        )}
      </div>
    </header>
  );
}
