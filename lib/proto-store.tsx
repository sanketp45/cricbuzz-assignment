"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import {
  drills,
  homeStates,
  type End,
  type Innings,
  type Mode,
  type ScenarioKey,
  type Side,
} from "./raju-data";

const STORAGE_KEY = "raju-proto-v1";

export interface ProtoState {
  yorkerDrillAdded: boolean;
  /** False until Home has shown the toast and played the readiness change. */
  yorkerDrillSeen: boolean;
  drillsDone: string[];
  coachSignOff: boolean;
  end: End;
  side: Side;
  mode: Mode;
  innings: Innings;
  /** Choices made so far in each scenario. The over is replayed from these. */
  overs: Partial<Record<ScenarioKey, string[]>>;
  /** Where "Home" goes back to, so the bus state survives a detour. */
  homeHref: string;
}

const initial: ProtoState = {
  yorkerDrillAdded: false,
  yorkerDrillSeen: false,
  drillsDone: [],
  coachSignOff: false,
  end: "kumble",
  side: "first",
  mode: "bat",
  innings: "chase",
  overs: {},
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
  addYorkerDrill() {
    if (!read().yorkerDrillAdded) update({ yorkerDrillAdded: true, yorkerDrillSeen: false });
  },
  toggleDrill(id: string) {
    const { drillsDone } = read();
    if (!drills.some((drill) => drill.id === id)) return;
    update({ drillsDone: drillsDone.includes(id) ? drillsDone.filter((d) => d !== id) : [...drillsDone, id] });
  },
  pick(key: ScenarioKey, option: string) {
    const { overs } = read();
    update({ overs: { ...overs, [key]: [...(overs[key] ?? []), option] } });
  },
  resetOver(key: ScenarioKey) {
    update({ overs: { ...read().overs, [key]: [] } });
  },
  /** Opens the main demo over from ball one. */
  startMehtaOver() {
    update({ mode: "bat", innings: "chase", end: "kumble", overs: { ...read().overs, "bat-chase": [] } });
  },
  resetDemo() {
    update(initial);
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
