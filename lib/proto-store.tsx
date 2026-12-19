"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import type { ScenarioKey } from "./faceTheOver";
import type { CueRating } from "./review";
import {
  drills,
  homeStates,
  type End,
  type Side,
} from "./raju-data";

const STORAGE_KEY = "raju-proto-v1";

export interface ProtoState {
  drillAdded: boolean;
  /** False until Home has shown the toast and played the readiness change. */
  drillSeen: boolean;
  /** Face the over scenarios played to the end. */
  scenariosDone: ScenarioKey[];
  drillsDone: string[];
  /** Bowlers whose watch for cues are on the match day card. */
  watchForAdded: string[];
  coachSignOff: boolean;
  /** After the match: how each cue went, by cue id. */
  cueFeedback: Record<string, CueRating>;
  matchNote: string;
  end: End;
  side: Side;
  /** Goes up each time an over is started, so it begins from ball one. */
  overRun: number;
  /** Where "Home" goes back to, so the bus state survives a detour. */
  homeHref: string;
}

const initial: ProtoState = {
  drillAdded: false,
  drillSeen: false,
  scenariosDone: [],
  drillsDone: [],
  watchForAdded: [],
  coachSignOff: false,
  cueFeedback: {},
  matchNote: "",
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
  addDrill() {
    if (!read().drillAdded) update({ drillAdded: true, drillSeen: false });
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
  resetDemo() {
    update({ ...initial, overRun: read().overRun + 1 });
  },
};

interface ProtoStore extends ProtoState {
  /** False on the server and during hydration, before saved state is known. */
  ready: boolean;
  actions: typeof actions;
}

const ProtoContext = createContext<ProtoStore | null>(null);
const noop = () => () => {};

export function ProtoProvider({ children }: { children: React.ReactNode }) {
  const current = useSyncExternalStore(subscribe, read, () => initial);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const value = useMemo(() => ({ ...current, ready, actions }), [current, ready]);
  return <ProtoContext value={value}>{children}</ProtoContext>;
}

export function useProto() {
  const store = useContext(ProtoContext);
  if (!store) throw new Error("useProto must be used inside ProtoProvider");
  return store;
}

export const isHomeState = (value: string | null): value is keyof typeof homeStates =>
  value !== null && Object.hasOwn(homeStates, value);
