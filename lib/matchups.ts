/** One detail page per Mumbai player. ILLUSTRATIVE data only, made up players and numbers. */
import {
  getGroundView, getMehtaPlan, getSwot, ground, LEFT_ARM_NOTE, mehtaStats, pitchGrid, rajuVsLeftArm,
  type End, type PitchData,
} from "./raju-data.ts";

export interface Stat { label: string; value: string }
export interface SwotItem { key: string; title: string; text: string }

/* Batters: every scoring shot, so the wagon wheel and the spike graph always agree */

/** Clockwise from fine leg, right hand bat in the middle, bowler at the bottom. */
export const SHOT_ZONES = ["Fine leg", "Square leg", "Midwicket", "Long on", "Long off", "Cover", "Point", "Third"] as const;
export type ShotFilter = "all" | "few" | "four" | "six";
/** Shots per zone: ones, twos, fours, sixes. */
export type ShotSplit = [ones: number, twos: number, fours: number, sixes: number];
export interface ShotData { balls: number; basis: string; zones: ShotSplit[] }
const RUNS = [1, 2, 4, 6];
const inFilter = (runs: number, filter: ShotFilter) =>
  filter === "all" || (filter === "few" ? runs < 4 : filter === "four" ? runs === 4 : runs === 6);

export const raoShots: ShotData = {
  balls: 96,
  basis: "Based on 96 death balls faced by A Rao",
  zones: [[3, 0, 2, 0], [4, 0, 3, 0], [3, 1, 2, 5], [5, 2, 1, 4], [5, 1, 2, 2], [5, 1, 3, 0], [4, 1, 2, 0], [3, 0, 2, 0]],
};
const patilShots: ShotData = {
  balls: 120,
  basis: "Based on 120 powerplay balls faced by S Patil",
  zones: [[2, 0, 1, 0], [4, 1, 2, 1], [5, 1, 2, 2], [4, 1, 1, 1], [5, 1, 2, 0], [6, 2, 5, 1], [5, 1, 5, 0], [4, 0, 3, 0]],
};

export const countShots = ({ zones }: ShotData, filter: ShotFilter) =>
  zones.flat().reduce((sum, count, i) => sum + (inFilter(RUNS[i % 4], filter) ? count : 0), 0);

/** Runs and share of runs in each zone. */
export function getZoneRuns({ zones }: ShotData, filter: ShotFilter = "all") {
  const runs = zones.map((split) => split.reduce((sum, count, i) => sum + (inFilter(RUNS[i], filter) ? count * RUNS[i] : 0), 0));
  const total = runs.reduce((a, b) => a + b, 0);
  return { total, zones: SHOT_ZONES.map((name, i) => ({ name, runs: runs[i], share: Math.round((runs[i] / total) * 100) })) };
}

export interface Spike { runs: number; /** Part of a full circle, from the top. */ turn: number; /** 1 is the rope. */ reach: number }

/** One line per scoring shot, spread across its zone. Fours stop at the rope, sixes clear it. */
export function getSpikes({ zones }: ShotData, filter: ShotFilter = "all"): Spike[] {
  return zones.flatMap((split, zone) => {
    const shots = split.flatMap((count, i) => Array<number>(count).fill(RUNS[i]));
    return shots
      .map((runs, i) => {
        // A fixed scatter, so the picture is the same every time.
        const step = (i * 5) % shots.length;
        const turn = (zone + (step + 0.5) / shots.length) / zones.length;
        const reach = runs === 6 ? 1.1 : runs === 4 ? 1 : (runs === 2 ? 0.66 : 0.42) + ((i * 7 + zone * 3) % 5) * 0.05;
        return { runs, turn, reach };
      })
      .filter((shot) => inFilter(shot.runs, filter));
  });
}

function batterStats(data: ShotData): Stat[] {
  const scoring = countShots(data, "all");
  const boundaries = countShots(data, "four") + countShots(data, "six");
  return [
    { label: "His strike rate", value: String(Math.round((getZoneRuns(data).total / data.balls) * 100)) },
    { label: "Boundary", value: `${Math.round((boundaries / data.balls) * 100)}%` },
    { label: "Dot ball", value: `${Math.round(((data.balls - scoring) / data.balls) * 100)}%` },
  ];
}

/* Bowlers: where they get you out */

const stats = (economy: string, every: number, dots: number): Stat[] => [
  { label: "Economy", value: economy },
  { label: "Out every", value: `${every} balls` },
  { label: "Dot ball", value: `${dots}%` },
];
const none = [0, 0, 0, 0, 0, 0];

/* All seven */

interface Base {
  /** Plain line above the first card. */
  note: string;
  stats: Stat[];
  swot: (end: End) => SwotItem[];
  plan: (end: End) => string[];
  clipIds: string[];
}
export type Matchup = Base & ({ kind: "bowler"; grid: PitchData } | { kind: "batter"; shots: ShotData });

const swot = (S: string, W: string, O: string, T: string): SwotItem[] => [
  { key: "S", title: "Strength", text: S },
  { key: "W", title: "Weakness", text: W },
  { key: "O", title: "Opportunity", text: O },
  { key: "T", title: "Threat", text: T },
];
const shortSide = (end: End) => {
  const view = getGroundView(end);
  return { text: `Short ${view.short} side boundary, ${view.shortMetres}m`, leg: view.short === "leg" };
};
const protect = (end: End) =>
  `Protect ${shortSide(end).leg ? "midwicket" : "point"}. It is only ${ground.boundaries.west}m from the ${ground.shortEnds[end]}.`;
const bowlerGrid = (basis: string, balls: number[][], outs: number[][]) => pitchGrid(basis, balls, outs);

export const matchups: Record<string, Matchup> = {
  mehta: {
    kind: "bowler",
    note: LEFT_ARM_NOTE,
    stats: mehtaStats,
    grid: rajuVsLeftArm,
    swot: getSwot,
    plan: getMehtaPlan,
    clipIds: ["yorker", "short", "slow", "wide-yorker"],
  },
  joshi: {
    kind: "bowler",
    note: "Based on 96 balls vs leg spin (domestic included)",
    stats: stats("7.4", 16, 33),
    grid: bowlerGrid(
      "Based on 96 balls vs leg spin",
      [[1, 2, 2, 2, 1, 0], [3, 6, 8, 6, 3, 1], [4, 9, 12, 9, 4, 1], [2, 5, 5, 3, 2, 1], [0, 1, 1, 1, 1, 0]],
      [none, [0, 0, 1, 0, 0, 0], [0, 1, 2, 1, 0, 0], [0, 0, 0, 1, 0, 0], none],
    ),
    swot: (end) => swot("Quick feet to the full ball", "Googly on off stump, 2 outs", shortSide(end).text, "Middle overs squeeze"),
    plan: (end) => [
      "Watch his wrist. Play the googly with the spin.",
      "No sweep in your first 10 balls.",
      shortSide(end).leg ? "When he drops short, pull to the short leg side." : "When he drops short, cut to the short off side.",
    ],
    clipIds: ["spin", "straight"],
  },
  nair: {
    kind: "bowler",
    note: "Based on 110 balls vs right arm pace (domestic included)",
    stats: stats("7.9", 22, 44),
    grid: bowlerGrid(
      "Based on 110 balls vs right arm pace",
      [[1, 2, 3, 3, 2, 1], [3, 7, 8, 6, 3, 1], [5, 11, 13, 8, 3, 1], [2, 6, 6, 4, 2, 1], [1, 2, 2, 2, 1, 0]],
      [none, [0, 0, 0, 1, 0, 0], [0, 2, 1, 0, 0, 0], none, [0, 0, 0, 1, 0, 0]],
    ),
    swot: (end) => swot("Strong driving straight", "Good length outside off, 2 outs", shortSide(end).text, "New ball swing in the powerplay"),
    plan: () => ["Leave the ball that swings away.", "Play late and under your eyes.", "Score straight once the swing stops."],
    clipIds: ["pace", "short"],
  },
  khan: {
    kind: "bowler",
    note: "Based on 88 balls vs off spin (domestic included)",
    stats: stats("8.3", 29, 27),
    grid: bowlerGrid(
      "Based on 88 balls vs off spin",
      [[0, 1, 2, 2, 1, 0], [3, 6, 7, 5, 3, 1], [4, 9, 11, 8, 4, 1], [2, 4, 5, 3, 2, 1], [0, 1, 1, 1, 0, 0]],
      [none, [0, 1, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0], none, none],
    ),
    swot: (end) => swot("You use your feet well", "Arm ball on the stumps, 2 outs", shortSide(end).text, "Dots build up if you stay back"),
    plan: () => ["Use your feet and get to the pitch.", "Take the single down the ground.", "Sweep only if he is too straight."],
    clipIds: ["spin", "straight"],
  },
  iyer: {
    kind: "bowler",
    note: "Based on 104 balls vs medium pace (domestic included)",
    stats: stats("8.6", 26, 30),
    grid: bowlerGrid(
      "Based on 104 balls vs medium pace",
      [[1, 2, 3, 3, 1, 0], [3, 7, 8, 6, 3, 1], [4, 10, 11, 8, 3, 1], [2, 6, 6, 5, 2, 1], [0, 2, 2, 2, 1, 0]],
      [none, [0, 0, 1, 0, 0, 0], [0, 2, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0], none],
    ),
    swot: (end) => swot("Strong through the line", "Cutter outside off, 2 outs", shortSide(end).text, "Swinging too early"),
    plan: () => ["Wait for the slower ball.", "Hit through the line, not across it.", "Take him on before the death overs."],
    clipIds: ["slow", "drive"],
  },
  rao: {
    kind: "batter",
    note: raoShots.basis,
    stats: batterStats(raoShots),
    shots: raoShots,
    swot: (end) => swot("Your wide yorker, 0.9 runs a ball", "Your slower ball in dew, 1.8 runs a ball", "Mistimes the slower ball hit straight", shortSide(end).text),
    plan: (end) => ["Wide yorker at the death. Keep it out of his arc.", "If he shuffles across, go at his body.", protect(end)],
    clipIds: ["straight", "yorker"],
  },
  patil: {
    kind: "batter",
    note: patilShots.basis,
    stats: batterStats(patilShots),
    shots: patilShots,
    swot: (end) => swot("Your hard length cramps him", "Width outside off, he cuts and drives", "New ball swing in his first 10 balls", shortSide(end).text),
    plan: (end) => ["Hit a hard length at the top of off.", "No width. Cramp him for room.", protect(end)],
    clipIds: ["drive", "pace"],
  },
};
