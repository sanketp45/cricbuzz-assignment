/** Face the over: pure functions only. The same choices always give the same over. */
import { BALLS, scenarios, type Ball, type Intent, type Scenario, type ScenarioKey } from "./faceTheOver.ts";
import { PAR } from "./raju-data.ts";

/** How many runs a certain wicket is worth when picking the best call. At 12, digging out wins when the yorker is the likely ball, which is what the cues say. */
export const RISK_WEIGHT = 12;

const sumOver = (ball: Ball, value: (delivery: number) => number) =>
  ball.probs.reduce((sum, percent, delivery) => sum + (percent / 100) * value(delivery), 0);
const rawExpected = (ball: Ball, intent: Intent) =>
  sumOver(ball, (d) => intent.runs[d] * (1 - intent.out[d]));
const rawRisk = (ball: Ball, intent: Intent) => sumOver(ball, (d) => intent.out[d]);

/** Runs to expect, to 1 decimal. */
export const expected = (ball: Ball, intent: Intent) => Math.round(rawExpected(ball, intent) * 10) / 10;

/** Chance of a wicket, as a whole percentage. */
export const risk = (ball: Ball, intent: Intent) => Math.round(rawRisk(ball, intent) * 100);

/** Best trade of runs against the wicket. The bowler wants the opposite of the batter. */
export function bestCall(ball: Ball): Intent {
  const sign = ball.book.mode === "bat" ? 1 : -1;
  const score = (intent: Intent) => sign * (rawExpected(ball, intent) - rawRisk(ball, intent) * RISK_WEIGHT);
  return ball.book.intents.reduce((best, intent) => (score(intent) > score(best) ? intent : best));
}

/** What really happens. No chance involved. */
export function resolve(ball: Ball, intent: Intent) {
  const out = intent.outOn === ball.actual;
  return { delivery: ball.actual, runs: out ? 0 : intent.runs[ball.actual], out };
}

export interface Call { intent: string; best: string; delivery: number; runs: number; out: boolean }

export interface OverState {
  key: ScenarioKey;
  /** The ball being faced, from 0. */
  index: number;
  calls: Call[];
  phase: "pick" | "result" | "summary";
  /** True as soon as the last ball, a wicket or the target ends it. */
  over: boolean;
}

export type OverAction = { type: "pick"; intent: string } | { type: "next" } | { type: "again" };

export const startOver = (key: ScenarioKey): OverState => ({ key, index: 0, calls: [], phase: "pick", over: false });

export function tally(calls: Call[]) {
  return { runs: calls.reduce((sum, call) => sum + call.runs, 0), out: calls.some((call) => call.out), left: BALLS - calls.length };
}

export function reduceOver(state: OverState, action: OverAction): OverState {
  switch (action.type) {
    case "pick": {
      if (state.phase !== "pick") return state;
      const scenario = scenarios[state.key];
      const ball = scenario.balls[state.index];
      const intent = ball.book.intents.find((item) => item.id === action.intent);
      if (!intent) return state;
      const calls = [...state.calls, { intent: intent.id, best: bestCall(ball).id, ...resolve(ball, intent) }];
      const { runs, out, left } = tally(calls);
      return { ...state, calls, phase: "result", over: out || left === 0 || runs >= (scenario.target ?? Infinity) };
    }
    case "next":
      if (state.phase !== "result") return state;
      return state.over ? { ...state, phase: "summary" } : { ...state, index: state.index + 1, phase: "pick" };
    case "again":
      return startOver(state.key);
  }
}

/* Lines that follow the score */

const runsText = (runs: number) => `${runs} ${runs === 1 ? "run" : "runs"}`;

export function goalLine({ key, goal, target, limit }: Scenario, calls: Call[]) {
  if (!calls.length) return goal;
  const { runs, out, left } = tally(calls);
  const done = out || left === 0;
  switch (key) {
    case "bat-chase":
      return runs >= target! ? "Won" : done ? `Short by ${target! - runs}` : `Need ${target! - runs} off ${left}`;
    case "bat-first":
      return goal;
    case "bowl-first":
      return out ? "Rao out" : runs >= limit! ? "Over the limit" : done ? "Job done" : `Keep under ${limit! - runs}`;
    case "bowl-chase":
      if (runs >= target!) return "MUM win";
      return out ? "Rao out" : done ? (runs === target! - 1 ? "Scores level" : "Won") : `Defend ${target! - runs} off ${left}`;
  }
}

/** Live score, and the projected total when there is no chase. */
export function scoreLine({ score, pace }: Scenario, calls: Call[]) {
  if (typeof score === "string") return score;
  const { runs, out, left } = tally(calls);
  const overs = left === 0 ? "20" : calls.length ? `19.${calls.length}` : "19";
  const now = `${score.before}${score.team} ${score.runs + runs}/${score.wickets + (out ? 1 : 0)} after ${overs} overs`;
  return pace ? `${now} · Projected ${Math.round(score.runs + runs + (left / BALLS) * pace)}` : now;
}

/** Did he reach the goal? A tied score is not a win. */
export function isWon({ key, score, target, limit }: Scenario, calls: Call[]) {
  const { runs, out } = tally(calls);
  switch (key) {
    case "bat-chase":
      return runs >= target!;
    case "bat-first":
      return !out && typeof score !== "string" && score.runs + runs >= PAR;
    case "bowl-first":
      return runs < limit!;
    case "bowl-chase":
      return out ? runs < target! : runs < target! - 1;
  }
}

export function summarise(scenario: Scenario, calls: Call[]) {
  const { runs, out } = tally(calls);
  const batting = scenario.key.startsWith("bat");
  const target = scenario.target ?? scenario.limit;
  let result = target ? `${runsText(runs)} of ${target}` : runsText(runs);
  if (out) result = batting ? `Out on ball ${calls.length}` : `Rao out on ball ${calls.length}`;
  else if (scenario.target && runs >= scenario.target) result = batting ? "Chase complete" : `MUM win on ball ${calls.length}`;
  const wrong = calls.findIndex((call) => call.intent !== call.best);
  return { result, runs, won: isWon(scenario, calls), weakSpot: wrong === -1 ? null : { ball: wrong + 1, ...calls[wrong] } };
}
