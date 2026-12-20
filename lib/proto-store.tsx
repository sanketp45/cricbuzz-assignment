"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { ScenarioKey } from "./faceTheOver";
import type { CueRating } from "./review";
import { enterChapter } from "./story";
import {
  drills,
  homeStates,
  type End,
  type Side,
} from "./raju-data";

const STORAGE_KEY = "raju-proto-v1";

export interface ProtoState {
  /** Drills added from a player page. */
  drillsAdded: string[];
  /** Added drills that Home has not announced yet. */
  justAdded: string[];
  /** Face the over scenarios played to the end. */
  scenariosDone: ScenarioKey[];
  drillsDone: string[];
  /** Bowlers whose watch for cues are on the match day card. */
  watchForAdded: string[];
  coachSignOff: boolean;
  /** True once the cue quiz is played to the end, whatever the result. */
  quizDone: boolean;
  /** What the analyst was last sent, and when. */
  shared: { text: string; at: string } | null;
  /** After the match: how each cue went, by cue id. */
  cueFeedback: Record<string, CueRating>;
  matchNote: string;
  /** True once the review is saved. Home then shows only the match and his performance. */
  reviewSaved: boolean;
  end: End;
  side: Side;
  /** Goes up each time an over is started, so it begins from ball one. */
  overRun: number;
  /** Where "Home" goes back to, so the bus state survives a detour. */
  homeHref: string;
}

const initial: ProtoState = {
  drillsAdded: [],
  justAdded: [],
  scenariosDone: [],
  drillsDone: [],
  watchForAdded: [],
  coachSignOff: false,
  quizDone: false,
  shared: null,
  cueFeedback: {},
  matchNote: "",
  reviewSaved: false,
  end: "kumble",
  side: "first",
  overRun: 0,
  homeHref: "/home?state=hotel",
};

let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

function read() {
  if (!loaded) {
    loaded = true;
    try {
      state = { ...initial, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") };
    } catch {
      state = initial;
    }
  }
  return state;
}

function update(patch: Partial<ProtoState>) {
  state = { ...read(), ...patch };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode: the demo still works, it just does not survive a reload.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const actions = {
  update,
  addDrill(id: string) {
    const { drillsAdded, justAdded } = read();
    if (!drillsAdded.includes(id)) update({ drillsAdded: [...drillsAdded, id], justAdded: [...justAdded, id] });
  },
  addWatchFor(playerId: string) {
    const { watchForAdded } = read();
    if (!watchForAdded.includes(playerId)) update({ watchForAdded: [...watchForAdded, playerId] });
  },
  finishScenario(key: ScenarioKey) {
    const { scenariosDone } = read();
    if (!scenariosDone.includes(key)) update({ scenariosDone: [...scenariosDone, key] });
  },
  toggleDrill(id: string) {
    const { drillsDone } = read();
    if (!drills.some((drill) => drill.id === id)) return;
    update({ drillsDone: drillsDone.includes(id) ? drillsDone.filter((d) => d !== id) : [...drillsDone, id] });
  },
  newOver() {
    update({ overRun: read().overRun + 1 });
  },
  /** Moves the story to a chapter, with everything Raju did before it. */
  enterChapter(index: number) {
    update(enterChapter(index, read(), initial));
  },
  resetDemo() {
    update({ ...initial, overRun: read().overRun + 1 });
  },
};

interface ProtoStore extends ProtoState {
  /** False on the server and during hydration, before saved state is known. */
  ready: boolean;
  actions: typeof actions;
}

const noop = () => () => {};

/**
 * Each component reads the store itself. A part of the page that hydrates late still starts from
 * the same state as the server, and only then switches to what is saved.
 */
export function useProto(): ProtoStore {
  const current = useSyncExternalStore(subscribe, read, () => initial);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return useMemo(() => ({ ...current, ready, actions }), [current, ready]);
}

export const isHomeState = (value: string | null): value is keyof typeof homeStates =>
  value !== null && Object.hasOwn(homeStates, value);
