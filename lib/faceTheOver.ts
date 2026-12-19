/**
 * Everything the Face the over screen shows. All of it is illustrative: made up
 * players, made up numbers. Shared match, ground and player data is in raju-data.ts.
 */
import { getGroundView, ground, LEFT_ARM_SAMPLE, PAR, type End } from "./raju-data";


export type Mode = "bat" | "bowl";
export type Innings = "first" | "chase";
export type ScenarioKey = `${Mode}-${Innings}`;

export interface Option {
  id: string;
  name: string;
  runs: number;
  /** Chance of losing (bat) or taking (bowl) a wicket, in percent. */
  wicket: number;
  /** One line verdict shown after the pick. */
  verdict: string;
}

export interface Outcome { runs: number; out?: boolean; text: string }

interface Ball {
  /** Key into the scenario's outcome table. */
  kind: string;
  hint: (end: End) => string;
  /** Outcomes that differ from the table on this ball only. */
  override?: Record<string, Outcome>;
}

export interface Bar { id: string; label: string; value: number; display: string }

export interface Scenario {
  key: ScenarioKey;
  title: string;
  situation: string;
  opponent: string;
  conditions: string;
  sample: string;
  options: Option[];
  /** Names for what is revealed after the pick. */
  kinds: Record<string, string>;
  outcomes: Record<string, Record<string, Outcome>>;
  script: Ball[];
  chart: { title: string; start: number; reference: number; referenceLabel: string };
}

export const OVER_BALLS = 6;
const CHASE_NEED = 18;
const FIRST_START = 158;
const FIRST_TARGET = 172;
const BOWL_FIRST_START = 168;
const BOWL_FIRST_LIMIT = 10;
const DEFEND = 12;

export const likelyDeliveries: Bar[] = [
  { id: "yorker", label: "Yorker", value: 45, display: "45%" },
  { id: "wideYorker", label: "Wide yorker", value: 25, display: "25%" },
  { id: "slowBouncer", label: "Slow bouncer", value: 20, display: "20%" },
  { id: "length", label: "Length", value: 10, display: "10%" },
];

/** Where A Rao scores at the death, clockwise from fine leg, bowler at the bottom. */
export const raoZones = {
  basis: "Based on 96 death balls faced by A Rao",
  zones: [
    { name: "Fine leg", share: 6 },
    { name: "Square leg", share: 9 },
    { name: "Midwicket", share: 24 },
    { name: "Long on", share: 21 },
    { name: "Long off", share: 15 },
    { name: "Cover", share: 11 },
    { name: "Point", share: 8 },
    { name: "Third", share: 6 },
  ],
};

const deliveryNames = Object.fromEntries(likelyDeliveries.map((d) => [d.id, d.label]));

const batOutcomes: Scenario["outcomes"] = {
  yorker: {
    defend: { runs: 0, text: "Blocked back to Mehta. Safe, but the ball is gone." },
    rotate: { runs: 0, text: "Too quick to turn. It hits the pad and drops dead." },
    boundary: { runs: 0, text: "Swung and missed. It just clears off stump." },
    digOut: { runs: 1, text: "Jammed out to mid on. Quick single." },
  },
  wideYorker: {
    defend: { runs: 0, text: "Left alone, inside the line. Dot ball." },
    rotate: { runs: 1, text: "Squeezed to point for one." },
    boundary: { runs: 0, text: "Reached for it and missed. Dot ball." },
    digOut: { runs: 4, text: "Bat down late. It runs fine past third for four." },
  },
  slowBouncer: {
    defend: { runs: 0, text: "Ducked under it. Dot ball." },
    rotate: { runs: 1, text: "Helped round the corner for one." },
    boundary: { runs: 4, text: "Waited for it and pulled it in front of square. Four." },
    digOut: { runs: 0, text: "Bat too low. It sails over the top." },
  },
  length: {
    defend: { runs: 0, text: "Blocked a ball that was there to hit." },
    rotate: { runs: 1, text: "Pushed to long on for one." },
    boundary: { runs: 6, text: "In the slot, hit clean and straight. Six." },
    digOut: { runs: 1, text: "Worked away for one. It was there to hit." },
  },
};

const bowledByYorker: Ball["override"] = {
  boundary: { runs: 0, out: true, text: "Swung across a yorker. Bowled, middle stump." },
};

const batHints = {
  first: () => "Mehta goes full first ball 7 in 10 times. Stay deep in crease.",
  wide: () => "Third is up in the ring. Late and fine is open.",
  full: () => "He has just missed wide. Expect full and straight.",
  slow: () => "He has changed his grip. Wait for the ball.",
  legSide: (end: End) => {
    const view = getGroundView(end);
    return view.short === "leg"
      ? `Fine leg is up. Turn it to the short leg side (${view.shortMetres}m) and run two.`
      : `Fine leg is up. Turn it to the long leg side (${view.legMetres}m) and run two.`;
  },
  slot: () => "The ball is wet. If he misses his yorker, it is in the slot.",
};

const bowlKinds = {
  deep: "Batter stayed deep",
  clearLeg: "Batter cleared the front leg",
  across: "Batter moved across",
  charge: "Batter charged",
};

const bowlHints = {
  deep: () => "Rao is deep in his crease.",
  clearLeg: (end: End) => `Rao wants the ${getGroundView(end).short === "leg" ? `short leg side (${ground.boundaries.west}m)` : `long leg side (${ground.boundaries.east}m)`}.`,
  across: () => "Rao is shuffling. Watch his back foot.",
  charge: () => "Rao has to go now. He may come down the pitch.",
};

export const scenarios: Record<ScenarioKey, Scenario> = {
  "bat-chase": {
    key: "bat-chase",
    title: `Need ${CHASE_NEED} off ${OVER_BALLS}`,
    situation: "MUM 186 · BLR 169/5 after 19 overs",
    opponent: "R Mehta, left arm pace",
    conditions: "Dew, wet ball",
    sample: LEFT_ARM_SAMPLE,
    options: [
      { id: "defend", name: "Defend", runs: 0, wicket: 4, verdict: "Safe, but a dot ball makes the next one harder." },
      { id: "rotate", name: "Rotate", runs: 0.9, wicket: 6, verdict: "Keeps the score moving. Hard to do against a yorker." },
      { id: "boundary", name: "Boundary", runs: 2.1, wicket: 22, verdict: "Only if he misses his length. A yorker bowls you." },
      { id: "digOut", name: "Dig out", runs: 1.1, wicket: 5, verdict: "Best answer to the yorker. Run hard on contact." },
    ],
    kinds: deliveryNames,
    outcomes: batOutcomes,
    script: [
      { kind: "yorker", hint: batHints.first },
      { kind: "wideYorker", hint: batHints.wide },
      { kind: "yorker", hint: batHints.full, override: bowledByYorker },
      { kind: "slowBouncer", hint: batHints.slow },
      { kind: "yorker", hint: batHints.legSide, override: { rotate: { runs: 2, text: "Turned off the pads, fine leg was up. Back for two." } } },
      { kind: "length", hint: batHints.slot },
    ],
    chart: { title: "Required rate", start: CHASE_NEED, reference: CHASE_NEED, referenceLabel: "Start" },
  },
  "bat-first": {
    key: "bat-first",
    title: `Push for ${FIRST_TARGET}+`,
    situation: `BLR ${FIRST_START}/5 after 19 overs, par ${PAR}`,
    opponent: "R Mehta, left arm pace",
    conditions: "Dry ball, high risk OK",
    sample: LEFT_ARM_SAMPLE,
    options: [
      { id: "defend", name: "Defend", runs: 0, wicket: 4, verdict: "Safe, but a dot ball makes the next one harder." },
      { id: "rotate", name: "Rotate", runs: 1, wicket: 6, verdict: "Keeps the score moving. Hard to do against a yorker." },
      { id: "boundary", name: "Boundary", runs: 2.3, wicket: 20, verdict: "Only if he misses his length. A yorker bowls you." },
      { id: "digOut", name: "Dig out", runs: 1.1, wicket: 5, verdict: "Best answer to the yorker. Run hard on contact." },
    ],
    kinds: deliveryNames,
    outcomes: batOutcomes,
    script: [
      { kind: "yorker", hint: batHints.first },
      { kind: "length", hint: () => "If he misses his yorker, it is in the slot." },
      { kind: "slowBouncer", hint: batHints.slow },
      { kind: "wideYorker", hint: batHints.wide },
      { kind: "yorker", hint: batHints.full, override: bowledByYorker },
      { kind: "yorker", hint: batHints.legSide, override: { rotate: { runs: 2, text: "Turned off the pads, fine leg was up. Back for two." } } },
    ],
    chart: { title: "Projected total", start: FIRST_TARGET, reference: FIRST_TARGET, referenceLabel: "Target" },
  },
  "bowl-first": {
    key: "bowl-first",
    title: `Keep it under ${BOWL_FIRST_LIMIT}`,
    situation: `MUM ${BOWL_FIRST_START}/6 after 19 overs`,
    opponent: "A Rao, finisher",
    conditions: "Dry ball, slower balls grip",
    sample: raoZones.basis,
    options: [
      { id: "yorker", name: "Yorker", runs: 1.7, wicket: 7, verdict: "Good plan, but a small miss is a full toss." },
      { id: "wideYorker", name: "Wide yorker", runs: 1.3, wicket: 5, verdict: "Takes away his leg side. Watch the wide line." },
      { id: "slower", name: "Slower", runs: 1, wicket: 12, verdict: "The dry ball grips. Your best option here." },
      { id: "bouncer", name: "Bouncer", runs: 1.5, wicket: 8, verdict: "Works once. He will wait for the second." },
    ],
    kinds: bowlKinds,
    outcomes: {
      deep: {
        yorker: { runs: 2, text: "Dug out past midwicket for two." },
        wideYorker: { runs: 1, text: "Sliced to the sweeper for one." },
        slower: { runs: 1, text: "It gripped. Mistimed to long on for one." },
        bouncer: { runs: 4, text: "He was waiting. Pulled for four." },
      },
      clearLeg: {
        yorker: { runs: 1, text: "Squeezed to long on for one." },
        wideYorker: { runs: 2, text: "Out of his arc, sliced behind point for two." },
        slower: { runs: 0, text: "Through the shot too early. Dot ball." },
        bouncer: { runs: 2, text: "Top edge lands safe. Two." },
      },
      across: {
        yorker: { runs: 4, text: "Scooped over fine leg for four." },
        wideYorker: { runs: 2, text: "He was already across. Driven for two." },
        slower: { runs: 1, text: "It gripped. Bunted to cover for one." },
        bouncer: { runs: 0, text: "Cramped for room. Dot ball." },
      },
      charge: {
        yorker: { runs: 1, text: "Yorked himself. Inside edge for one." },
        wideYorker: { runs: 1, text: "Reached it with one hand. One run." },
        slower: { runs: 0, out: true, text: "Nowhere near the pitch of it. Caught at long on." },
        bouncer: { runs: 1, text: "Gloved over the keeper for one." },
      },
    },
    script: [
      { kind: "clearLeg", hint: bowlHints.clearLeg },
      { kind: "deep", hint: bowlHints.deep },
      { kind: "across", hint: bowlHints.across },
      { kind: "charge", hint: bowlHints.charge },
      { kind: "deep", hint: bowlHints.deep },
      { kind: "clearLeg", hint: bowlHints.clearLeg },
    ],
    chart: { title: "Projected total", start: BOWL_FIRST_START + BOWL_FIRST_LIMIT, reference: BOWL_FIRST_START + BOWL_FIRST_LIMIT, referenceLabel: "Limit" },
  },
  "bowl-chase": {
    key: "bowl-chase",
    title: `Defend ${DEFEND} off ${OVER_BALLS}`,
    situation: "MUM batting, A Rao on strike",
    opponent: "A Rao, finisher",
    conditions: "Dew, wet ball, wide yorker safer",
    sample: raoZones.basis,
    options: [
      { id: "yorker", name: "Yorker", runs: 1.6, wicket: 8, verdict: "A wet ball can slip into a full toss." },
      { id: "wideYorker", name: "Wide yorker", runs: 0.9, wicket: 6, verdict: "Safest with a wet ball. Cuts off midwicket." },
      { id: "slower", name: "Slower", runs: 1.8, wicket: 10, verdict: "It will not grip in the dew. Risky." },
      { id: "bouncer", name: "Bouncer", runs: 1.4, wicket: 7, verdict: "A surprise ball only. Use it once." },
    ],
    kinds: bowlKinds,
    outcomes: {
      deep: {
        yorker: { runs: 2, text: "Dug out past midwicket for two." },
        wideYorker: { runs: 1, text: "Sliced to the sweeper for one." },
        slower: { runs: 1, text: "It held up a touch. One to long on." },
        bouncer: { runs: 4, text: "He was waiting. Pulled for four." },
      },
      clearLeg: {
        yorker: { runs: 1, text: "Squeezed to long on for one." },
        wideYorker: { runs: 0, text: "Out of his arc. Swing and a miss." },
        slower: { runs: 4, text: "Wet ball, no grip. Hit over midwicket for four." },
        bouncer: { runs: 2, text: "Top edge lands safe. Two." },
      },
      across: {
        yorker: { runs: 6, text: "The wet ball slips into a full toss. Six." },
        wideYorker: { runs: 2, text: "He was already across. Driven for two." },
        slower: { runs: 1, text: "Bunted to cover for one." },
        bouncer: { runs: 0, text: "Cramped for room. Dot ball." },
      },
      charge: {
        yorker: { runs: 1, text: "Yorked himself. Inside edge for one." },
        wideYorker: { runs: 0, text: "He cannot reach it. Dot ball." },
        slower: { runs: 0, out: true, text: "Nowhere near the pitch of it. Caught at long on." },
        bouncer: { runs: 1, text: "Gloved over the keeper for one." },
      },
    },
    script: [
      { kind: "deep", hint: bowlHints.deep },
      { kind: "clearLeg", hint: bowlHints.clearLeg },
      { kind: "across", hint: bowlHints.across },
      { kind: "deep", hint: bowlHints.deep },
      { kind: "charge", hint: bowlHints.charge },
      { kind: "clearLeg", hint: bowlHints.clearLeg },
    ],
    chart: { title: "Runs left", start: DEFEND, reference: DEFEND, referenceLabel: "Start" },
  },
};

export interface PlayedBall { option: Option; kind: string; revealed: string; outcome: Outcome }

export interface OverResult {
  balls: PlayedBall[];
  runs: number;
  wickets: number;
  finished: boolean;
  /** Chart value before the first ball, then after each ball. */
  series: number[];
}

function chartValue(key: ScenarioKey, runs: number, balls: number) {
  const left = OVER_BALLS - balls;
  switch (key) {
    case "bat-chase":
      return left ? (Math.max(0, CHASE_NEED - runs) / left) * OVER_BALLS : Math.max(0, CHASE_NEED - runs);
    case "bat-first":
      return Math.round(FIRST_START + runs + (left * (FIRST_TARGET - FIRST_START)) / OVER_BALLS);
    case "bowl-first":
      return Math.round(BOWL_FIRST_START + runs + (left * BOWL_FIRST_LIMIT) / OVER_BALLS);
    case "bowl-chase":
      return Math.max(0, DEFEND - runs);
  }
}

/** Plays a list of choices through the script. Same choices, same over, every time. */
export function playOver(key: ScenarioKey, picks: string[]): OverResult {
  const scenario = scenarios[key];
  const result: OverResult = { balls: [], runs: 0, wickets: 0, finished: false, series: [chartValue(key, 0, 0)] };
  for (const pick of picks) {
    if (result.finished) break;
    const ball = scenario.script[result.balls.length];
    const option = scenario.options.find((o) => o.id === pick);
    if (!ball || !option) break;
    const outcome = ball.override?.[pick] ?? scenario.outcomes[ball.kind][pick];
    result.balls.push({ option, kind: ball.kind, revealed: scenario.kinds[ball.kind], outcome });
    result.runs += outcome.runs;
    if (outcome.out) result.wickets += 1;
    const bowled = result.balls.length;
    // The required rate has no meaning once the over is done.
    if (!(key === "bat-chase" && bowled === OVER_BALLS)) result.series.push(chartValue(key, result.runs, bowled));
    result.finished = bowled === OVER_BALLS || (key === "bowl-chase" && result.runs >= DEFEND);
  }
  return result;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** The big goal line. It moves after every ball. */
export function getGoal(key: ScenarioKey, { runs, balls }: OverResult) {
  if (!balls.length) return scenarios[key].title;
  const left = OVER_BALLS - balls.length;
  switch (key) {
    case "bat-chase": return runs >= CHASE_NEED ? "Chase done" : !left ? (runs === CHASE_NEED - 1 ? "Scores level" : "Chase missed") : `Need ${CHASE_NEED - runs} off ${left}`;
    case "bat-first": return FIRST_START + runs >= FIRST_TARGET ? `Past ${FIRST_TARGET}` : !left ? `${FIRST_TARGET - FIRST_START - runs} short of ${FIRST_TARGET}` : `${FIRST_TARGET - FIRST_START - runs} more for ${FIRST_TARGET}`;
    case "bowl-first": return runs >= BOWL_FIRST_LIMIT ? "Limit passed" : !left ? "Job done" : `Under ${BOWL_FIRST_LIMIT - runs} off ${left}`;
    case "bowl-chase": return runs >= DEFEND ? "MUM win" : !left ? (runs === DEFEND - 1 ? "Scores level" : "Defended") : `Defend ${DEFEND - runs} off ${left}`;
  }
}

const targets: Record<ScenarioKey, number> = {
  "bat-chase": CHASE_NEED,
  "bat-first": FIRST_TARGET - FIRST_START,
  "bowl-first": BOWL_FIRST_LIMIT,
  "bowl-chase": DEFEND,
};

export function getSummary(key: ScenarioKey, result: OverResult) {
  const { runs, balls } = result;
  const batting = key.startsWith("bat");
  // What the choices are worth on average, not what the script happened to give.
  const expected = Math.round(balls.reduce((sum, ball) => sum + ball.option.runs, 0));

  let verdict: string;
  switch (key) {
    case "bat-chase":
      verdict = runs >= CHASE_NEED ? "BLR win off the last ball" : runs === CHASE_NEED - 1 ? "Scores level, super over" : `BLR lose by ${plural(CHASE_NEED - 1 - runs, "run")}`;
      break;
    case "bat-first":
      verdict = `BLR finish on ${FIRST_START + runs}`;
      break;
    case "bowl-first":
      verdict = `MUM finish on ${BOWL_FIRST_START + runs}`;
      break;
    case "bowl-chase":
      verdict = runs >= DEFEND ? "MUM win" : runs === DEFEND - 1 ? "Scores level, super over" : `BLR win by ${plural(DEFEND - 1 - runs, "run")}`;
  }

  let weakSpot: string;
  if (batting) {
    // Runs left behind against each kind of yorker, the ball he bowls most.
    const missed = (kind: string) =>
      balls.filter((ball) => ball.kind === kind).reduce((sum, ball) => {
        const best = Math.max(...Object.values(scenarios[key].outcomes[kind]).map((outcome) => outcome.runs));
        return sum + (ball.outcome.out ? OVER_BALLS : best - ball.outcome.runs);
      }, 0);
    weakSpot = missed("yorker") > missed("wideYorker") ? "yorker" : "wide yorker";
  } else {
    weakSpot = balls.reduce((a, b) => (b.outcome.runs > a.outcome.runs ? b : a)).option.name.toLowerCase();
  }

  return {
    plan: `Your plan: about ${plural(expected, "run")} of ${targets[key]}`,
    played: `${plural(runs, "run")}${result.wickets ? `, ${plural(result.wickets, "wicket")}` : ""} this over. ${verdict}.`,
    weakSpot: `Weak spot: ${weakSpot}`,
  };
}

/* Where Mehta bowls: the mini map and its drawer */

export const ZONE_LENGTHS = ["Yorker", "Full", "Good", "Short"] as const;
export const ZONE_LINES = ["Wide off", "Off", "Stumps", "Leg"] as const;
/** Row by line, for example "yorker-stumps". Used in the clips address. */
export const zoneId = (row: number, col: number) =>
  `${ZONE_LENGTHS[row]}-${ZONE_LINES[col]}`.toLowerCase().replace(" ", "-");

export type DeliveryId = "yorker" | "wideYorker" | "slowBouncer" | "length";
export type DeliveryFilter = DeliveryId | "all";
export type OverFilter = "18" | "20" | null;

/** Where each delivery lands, in share points. Rows are ZONE_LENGTHS, columns ZONE_LINES. */
const landing: Record<DeliveryId, number[][]> = {
  yorker: [[0, 9, 26, 6], [0, 0, 4, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
  wideYorker: [[19, 3, 0, 0], [3, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
  slowBouncer: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [2, 6, 8, 4]],
  length: [[0, 0, 0, 0], [0, 2, 0, 0], [0, 4, 4, 0], [0, 0, 0, 0]],
};
type Mix = Record<DeliveryId, number>;
/** Over 18 and over 20 average out to the likely delivery bars. */
const mixes: Record<"18" | "20" | "both", Mix> = {
  both: Object.fromEntries(likelyDeliveries.map((d) => [d.id, d.value])) as Mix,
  "18": { yorker: 40, wideYorker: 20, slowBouncer: 24, length: 16 },
  "20": { yorker: 50, wideYorker: 30, slowBouncer: 16, length: 4 },
};
/** With dew the ball slips: fewer yorkers and slower balls, more on a length. */
const dewShift: Mix = { yorker: -8, wideYorker: 4, slowBouncer: -6, length: 10 };
const sampleBalls = { all: 48, dew: 18 };

/** Percent of balls in each zone for the chosen filters. Always adds up to 100. */
export function getMehtaZones({ delivery, over, dew }: { delivery: DeliveryFilter; over: OverFilter; dew: boolean }) {
  const mix = mixes[over ?? "both"];
  const ids = delivery === "all" ? likelyDeliveries.map((d) => d.id as DeliveryId) : [delivery];
  const raw = ZONE_LENGTHS.map((_, row) =>
    ZONE_LINES.map((_, col) =>
      ids.reduce((sum, id) => {
        const total = landing[id].flat().reduce((a, b) => a + b, 0);
        return sum + (landing[id][row][col] / total) * (mix[id] + (dew ? dewShift[id] : 0));
      }, 0),
    ),
  );
  const total = raw.flat().reduce((a, b) => a + b, 0);
  const exact = raw.flat().map((value) => (value / total) * 100);
  const cells = exact.map(Math.floor);
  // Hand the rounding leftovers to the largest remainders.
  exact
    .map((value, i) => ({ i, rest: value - cells[i] }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, 100 - cells.reduce((a, b) => a + b, 0))
    .forEach(({ i }) => { cells[i] += 1; });
  const balls = (dew ? sampleBalls.dew : sampleBalls.all) / (over ? 2 : 1);
  return {
    cells: ZONE_LENGTHS.map((_, row) => cells.slice(row * ZONE_LINES.length, (row + 1) * ZONE_LINES.length)),
    subtitle: `${over ? `Over ${over}` : "Overs 18 and 20"} · last ${balls} balls${dew ? " with dew" : ""}`,
  };
}

export interface ZoneRecord { balls: number; runs: number; outs: number; dots: number; tip: string }

/**
 * The player against similar left arm pace, by zone. Adds up to the matchup page:
 * 142 balls, 10 outs, strike rate 118, 38% dots.
 */
export const zoneRecords: ZoneRecord[][] = [
  [
    { balls: 4, runs: 2, outs: 0, dots: 3, tip: "Bat down late and let it run past third." },
    { balls: 6, runs: 4, outs: 1, dots: 3, tip: "Open the face late. Do not reach for it." },
    { balls: 22, runs: 12, outs: 5, dots: 11, tip: "Your danger zone. Deep in crease, dig out and run." },
    { balls: 2, runs: 3, outs: 0, dots: 0, tip: "Turn it off your pads and run hard." },
  ],
  [
    { balls: 3, runs: 3, outs: 0, dots: 1, tip: "Step across and hit it through cover." },
    { balls: 6, runs: 8, outs: 0, dots: 2, tip: "Drive it straight. Keep the bat face full." },
    { balls: 15, runs: 19, outs: 1, dots: 5, tip: "Clear the front leg and hit straight." },
    { balls: 1, runs: 2, outs: 0, dots: 0, tip: "Pick it up over midwicket." },
  ],
  [
    { balls: 4, runs: 3, outs: 0, dots: 2, tip: "Leave it if it is wide. He wants the edge." },
    { balls: 9, runs: 9, outs: 1, dots: 4, tip: "Play late. The edge is his wicket here." },
    { balls: 20, runs: 22, outs: 1, dots: 8, tip: "There to hit at the death. Go straight." },
    { balls: 1, runs: 1, outs: 0, dots: 0, tip: "Work it into the gap for two." },
  ],
  [
    { balls: 3, runs: 4, outs: 0, dots: 1, tip: "Upper cut only if you are set." },
    { balls: 10, runs: 18, outs: 0, dots: 3, tip: "Cut it hard. This is a scoring ball." },
    { balls: 34, runs: 54, outs: 1, dots: 11, tip: "Your strength. Wait for it and pull." },
    { balls: 2, runs: 4, outs: 0, dots: 0, tip: "Help it round the corner." },
  ],
];
export const SIMILAR_SAMPLE = "142 balls vs similar types";
export const SMALL_SAMPLE = 10;
