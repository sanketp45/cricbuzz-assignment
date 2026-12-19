/**
 * Face the over: every number and line the screens show. ILLUSTRATIVE data only,
 * made up players and made up numbers. The logic is in faceTheOverEngine.ts.
 */
import { ground, LEFT_ARM_SAMPLE, PAR, type End } from "./raju-data.ts";

export type Mode = "bat" | "bowl";
export type Innings = "first" | "chase";
export type ScenarioKey = `${Mode}-${Innings}`;
export type ZoneId = "yorker" | "wideYorker" | "slowBouncer" | "length" | "slower" | "bouncer";

/** A choice. `runs` and `out` follow the order of the playbook's deliveries. */
export interface Intent {
  id: string;
  name: string;
  runs: number[];
  /** Chance of a wicket, 0 to 1. */
  out: number[];
  /** Index of the delivery that always takes the wicket in this rehearsal. */
  outOn?: number;
}

/** What can happen on a ball, and what you can do about it. */
export interface Playbook {
  mode: Mode;
  /** Bat: what Mehta bowls. Bowl: where Rao tries to hit. */
  deliveries: { id: string; name: string }[];
  intents: Intent[];
}

export interface Ball {
  book: Playbook;
  /** Percent for each delivery. Adds up to 100. */
  probs: number[];
  /** Index of the delivery that really comes. */
  actual: number;
  cue: string;
}

export interface Scenario {
  key: ScenarioKey;
  /** Picker label. */
  name: string;
  goal: string;
  opponent: string;
  conditions: string;
  sample: string;
  /** Batting side at the start of the over, or a plain line when there is no score. */
  score: { before: string; team: string; runs: number; wickets: number } | string;
  /** Runs that win the match for the batting side. */
  target?: number;
  /** Bowling first: stay below this. */
  limit?: number;
  /** Runs expected from the over, for the projected total. */
  pace?: number;
  balls: Ball[];
}

export const BALLS = 6;
export const SCENARIO_KEYS: ScenarioKey[] = ["bat-first", "bat-chase", "bowl-first", "bowl-chase"];
export const inningsLabels: Record<Mode, Record<Innings, string>> = {
  bat: { first: "Batting first", chase: "Chasing" },
  bowl: { first: "Bowling first", chase: "Defending" },
};

/* Bat vs R Mehta */

export const DELIVERIES: { id: ZoneId; name: string }[] = [
  { id: "yorker", name: "Yorker" },
  { id: "wideYorker", name: "Wide yorker" },
  { id: "slowBouncer", name: "Slow bouncer" },
  { id: "length", name: "Length" },
];
const [YORKER, WIDE, SLOW, LENGTH] = [0, 1, 2, 3];

const batBook: Playbook = {
  mode: "bat",
  deliveries: DELIVERIES,
  intents: [
    { id: "defend", name: "Defend", runs: [0, 0, 0, 0], out: [0.03, 0.02, 0.04, 0.02] },
    { id: "rotate", name: "Rotate", runs: [1, 1, 1, 1], out: [0.05, 0.04, 0.08, 0.03] },
    { id: "boundary", name: "Boundary", runs: [4, 4, 6, 6], out: [0.4, 0.15, 0.2, 0.1], outOn: YORKER },
    { id: "digOut", name: "Dig out", runs: [2, 1, 0, 1], out: [0.04, 0.06, 0.1, 0.05] },
  ],
};

/* Bowl vs A Rao */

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

/** The eight zones above, grouped: 33, 36, 19 and 12 percent of his runs. */
const raoAims = [
  { id: "leg", name: "leg side" },
  { id: "straight", name: "straight" },
  { id: "off", name: "off side" },
  { id: "fine", name: "fine" },
];
const RAO_MIX = [33, 36, 19, 12];
const [LEG, STRAIGHT, OFF, FINE] = [0, 1, 2, 3];
export const raoShare = (aim: number) => RAO_MIX[aim];

/**
 * With his usual mix these work out to the agreed numbers: yorker 1.6 runs and 8%,
 * wide yorker 0.9 and 6%, slower 1.8 and 10%, bouncer 1.4 and 7%.
 */
const dewIntents: Intent[] = [
  { id: "yorker", name: "Yorker", runs: [1, 2, 1, 4], out: [0.1, 0.08, 0.06, 0.06] },
  { id: "wideYorker", name: "Wide yorker", runs: [0, 1, 2, 2], out: [0.08, 0.06, 0.04, 0.04] },
  { id: "slower", name: "Slower", runs: [4, 1, 1, 1], out: [0.1, 0.12, 0.08, 0.07], outOn: STRAIGHT },
  { id: "bouncer", name: "Bouncer", runs: [2, 1, 0, 4], out: [0.09, 0.06, 0.05, 0.07] },
];
const dewBook: Playbook = { mode: "bowl", deliveries: raoAims, intents: dewIntents };
/** Dry ball: the slower one grips, 1 run and 12%. */
const dryBook: Playbook = {
  mode: "bowl",
  deliveries: raoAims,
  intents: dewIntents.map((intent) =>
    intent.id === "slower" ? { ...intent, runs: [1, 1, 1, 2], out: [0.12, 0.14, 0.1, 0.09] } : intent,
  ),
};

/* The four scenarios */

type Line = [probs: number[], actual: number, cue: string];
const over = (book: Playbook, lines: Line[]): Ball[] =>
  lines.map(([probs, actual, cue]) => ({ book, probs, actual, cue }));

export const scenarios: Record<ScenarioKey, Scenario> = {
  "bat-chase": {
    key: "bat-chase",
    name: "Bat, chasing",
    goal: "Need 18 off 6",
    opponent: "R Mehta, left arm pace",
    conditions: "Dew on, wet ball",
    sample: LEFT_ARM_SAMPLE,
    score: { before: "MUM 186 · ", team: "BLR", runs: 169, wickets: 5 },
    target: 18,
    balls: over(batBook, [
      [[45, 25, 20, 10], YORKER, "Goes full first ball 7 in 10 times. Stay deep."],
      [[35, 35, 20, 10], WIDE, "After a yorker he often goes wide. Watch the off stump line."],
      [[30, 25, 35, 10], SLOW, "Slower bouncer due. Wait for it, then pull."],
      [[45, 30, 15, 10], YORKER, "Back to the yorker under pressure."],
      [[25, 30, 20, 25], LENGTH, "Misses his length once an over. Be ready to hit."],
      [[55, 25, 10, 10], YORKER, "Last ball: yorker 55%. Dig out and run hard."],
    ]),
  },
  "bat-first": {
    key: "bat-first",
    name: "Bat first",
    goal: `Par ${PAR}`,
    opponent: "R Mehta, left arm pace",
    conditions: "Dry ball, high risk OK",
    sample: LEFT_ARM_SAMPLE,
    score: { before: "", team: "BLR", runs: 158, wickets: 5 },
    pace: 14,
    balls: over(batBook, [
      [[45, 25, 20, 10], WIDE, "Goes full first ball 7 in 10 times. Stay deep."],
      [[35, 20, 30, 15], SLOW, "Dry ball, so his slower one grips. Wait, then pull."],
      [[50, 25, 15, 10], YORKER, "Expect the yorker after a slow one."],
      [[25, 30, 20, 25], LENGTH, "Misses his length once an over. Be ready to hit."],
      [[30, 40, 20, 10], WIDE, "He goes wide to stay out of your arc."],
      [[55, 25, 10, 10], YORKER, "Last ball: yorker 55%. Dig out and run hard."],
    ]),
  },
  "bowl-first": {
    key: "bowl-first",
    name: "Bowl first",
    goal: "Keep under 10",
    opponent: "A Rao, finisher",
    conditions: "Dry ball, slower balls grip",
    sample: raoZones.basis,
    score: { before: "", team: "MUM", runs: 168, wickets: 6 },
    limit: 10,
    pace: 10,
    balls: over(dryBook, [
      [RAO_MIX, LEG, "Rao sits deep and looks leg side. Change your pace."],
      [[28, 24, 16, 32], FINE, "He is shuffling across. Fine leg is in play."],
      [[46, 30, 14, 10], LEG, "Front leg is clearing. Take the pace off."],
      [[24, 26, 38, 12], OFF, "He is making room now. Watch the off side."],
      [[26, 50, 14, 10], STRAIGHT, "He has to go. Expect him to hit straight."],
      [[44, 34, 12, 10], LEG, "Last ball: he swings for midwicket."],
    ]),
  },
  "bowl-chase": {
    key: "bowl-chase",
    name: "Bowl, defending",
    goal: "Defend 12 off 6",
    opponent: "A Rao, finisher",
    conditions: "Dew on, wide yorker safer",
    sample: raoZones.basis,
    score: "MUM batting, A Rao on strike",
    target: 12,
    balls: over(dewBook, [
      [RAO_MIX, LEG, "Wet ball. Rao sits deep and looks leg side."],
      [[30, 45, 15, 10], STRAIGHT, "He is holding his shape. Expect him to hit straight."],
      [[26, 26, 14, 34], FINE, "He is shuffling across. Fine leg is in play."],
      [[48, 30, 12, 10], LEG, "Front leg is clearing. Keep it out of his arc."],
      [[24, 26, 38, 12], OFF, "He expects it wide now. Hide your line."],
      [[44, 34, 12, 10], LEG, "Last ball: he swings for midwicket. Stay wide."],
    ]),
  },
};

/** The end changes only the short side, so it adds one line to each cue. */
export const endCue: Record<Mode, Record<End, string>> = {
  bat: {
    kumble: `Midwicket is ${ground.boundaries.west}m.`,
    dravid: `Open the face, point is ${ground.boundaries.west}m.`,
  },
  bowl: {
    kumble: `Midwicket is only ${ground.boundaries.west}m.`,
    dravid: `Point is only ${ground.boundaries.west}m.`,
  },
};

/* Where Mehta bowls: the drawer grid */

export const MEHTA_SUBTITLE = "Overs 18 and 20 · last 48 balls · illustrative";
export const ZONE_LENGTHS = ["Yorker", "Full", "Good", "Short"] as const;
export const ZONE_LINES = ["Wide off", "Off", "Stumps", "Leg"] as const;
/** Length then line, for example "yorker-wide-off". Used in the clips address. */
export const zoneId = (row: number, col: number) =>
  `${ZONE_LENGTHS[row]}-${ZONE_LINES[col]}`.toLowerCase().replace(" ", "-");

/** Percent of Mehta's balls in each cell. */
export const zoneShares = [
  [12, 9, 20, 4],
  [3, 6, 8, 2],
  [2, 5, 6, 1],
  [1, 4, 14, 3],
];
/** Your strike rate and dismissals vs similar bowlers in each cell. */
export const zoneRecords: { sr: number; outs: number }[][] = [
  [{ sr: 95, outs: 2 }, { sr: 104, outs: 1 }, { sr: 88, outs: 4 }, { sr: 160, outs: 0 }],
  [{ sr: 150, outs: 0 }, { sr: 172, outs: 0 }, { sr: 140, outs: 0 }, { sr: 210, outs: 0 }],
  [{ sr: 130, outs: 0 }, { sr: 145, outs: 0 }, { sr: 120, outs: 0 }, { sr: 180, outs: 0 }],
  [{ sr: 110, outs: 1 }, { sr: 160, outs: 0 }, { sr: 175, outs: 0 }, { sr: 190, outs: 0 }],
];
/** Which length row each zone on the pitch belongs to. */
export const zoneRow: Partial<Record<ZoneId, number>> = { yorker: 0, wideYorker: 0, length: 2, slowBouncer: 3 };
