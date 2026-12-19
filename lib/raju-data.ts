/**
 * Every number, player and cue in the prototype. All of it is made up.
 * Components and screens read from here and never hard code a figure.
 */

export type Threat = "high" | "medium" | "low";
export type End = "kumble" | "dravid";
export type Side = "first" | "chase";
export type Tag = "Bat" | "Bowl";

export const ILLUSTRATIVE = "Illustrative data";

/* Match and season */

export const match = {
  number: "Match 14",
  venue: "M Chinnaswamy Stadium",
  league: "Indian T20 League",
  format: "T20",
  venueShort: "Chinnaswamy, Bengaluru",
  start: "Sat 7:30 PM",
  home: "BLR",
  away: "MUM",
  teams: [
    { code: "BLR", name: "Bangalore", logo: "/teams/blr.png" },
    { code: "MUM", name: "Mumbai", logo: "/teams/mum.png" },
  ],
};

export const season = {
  runs: 68,
  strikeRate: 142,
  wickets: 4,
  economy: 8.1,
  lastThree: ["12", "31*", "25"],
  hand: "Right hand bat",
  basis: "Based on 3 innings, 48 balls faced",
};

/* Home states and readiness */

export type HomeState = "hotel" | "nets" | "night" | "bus" | "after";
export const readinessParts = ["Study", "Rehearse", "Practice", "Recovery"] as const;
/** What counts towards each part, in the same order. */
export const readinessDetails = ["matchups", "overs", "nets", "sleep"];
/** Points per part, in the order of readinessParts. They add up to the score. */
export type Readiness = [number, number, number, number];

export interface HomeStateData {
  name: string;
  /** Fixed demo clock. */
  clock: string;
  headline: string;
  label: string;
  moment: string;
  readiness: Readiness | null;
  /** One line under the readiness heading. */
  note?: string;
}

export const homeStates: Record<HomeState, HomeStateData> = {
  hotel: { name: "Hotel", clock: "Thu 3:00 PM", headline: "2d 04h", label: "to toss", moment: "45 min deep study", readiness: [14, 8, 12, 14], note: "45 min deep study today. Start with Mehta, your biggest threat." },
  nets: { name: "Nets", clock: "Fri 1:00 PM", headline: "1d 06h", label: "to toss", moment: "Practice plan", readiness: [18, 14, 14, 15], note: "Nets today. Tick off each drill as you finish it." },
  night: { name: "Night", clock: "Fri 9:50 PM", headline: "21h 10m", label: "to toss", moment: "Wind down", readiness: [22, 18, 18, 20], note: "Read your 5 cues once, then sleep. Nothing new tonight." },
  bus: { name: "Bus", clock: "Sat", headline: "0h 38m", label: "to phone hand in", moment: "Last look, about 10 min", readiness: null },
  after: { name: "After", clock: "Sat night", headline: "Won by 4 wkts", label: "You 27 (16), 1/32", moment: "Match done", readiness: null },
};

export const readinessRules = { yorkerDrill: 6, drillDone: 3, coachSignOff: 2 };

export const drills = [
  { id: "yorker", name: "Yorker drill", session: "Thursday nets", detail: "Dig out and run, vs left arm throwdowns", needsAdding: true },
  { id: "spin", name: "Googly reads", session: "Friday nets", detail: "Pick it from the hand, play with the spin", needsAdding: false },
  { id: "wide", name: "Wide yorker targets", session: "Friday nets", detail: "Bowl with a wet ball, cone on the wide line", needsAdding: false },
];
export const yorkerDrillToast = `${drills[0].name} added to ${drills[0].session}`;

export function getReadiness(
  state: HomeState,
  progress: { yorkerDrillAdded: boolean; drillsDone: string[]; coachSignOff: boolean },
): Readiness | null {
  const base = homeStates[state].readiness;
  if (!base) return null;
  const [study, rehearse, practice, recovery] = base;
  const extra =
    (progress.yorkerDrillAdded ? readinessRules.yorkerDrill : 0) +
    progress.drillsDone.length * readinessRules.drillDone +
    (progress.coachSignOff ? readinessRules.coachSignOff : 0);
  return [study, rehearse, Math.min(practice + extra, 100 - study - rehearse - recovery), recovery];
}

export const getScore = (parts: Readiness) => parts.reduce((sum, points) => sum + points, 0);

/* Mumbai players */

export interface Player {
  id: string;
  name: string;
  role: string;
  threat: Threat;
  /** Whether Raju faces them with the bat or bowls to them. */
  matchup: "Faces" | "Bowls to";
  /** 0 to 1, for the threat scatter. */
  likelihood: number;
  threatScore: number;
  /** One line for lists. */
  summary: string;
  plan: string;
  similar: string;
  href?: string;
}

export const players: Player[] = [
  { id: "mehta", name: "R Mehta", role: "Left arm pace, death", threat: "high", matchup: "Faces", likelihood: 0.86, threatScore: 0.88, summary: "Left arm pace · death · yorker got you 6 times", plan: "Deep in the crease. Dig out the yorker and run.", similar: "No head to head yet, it is your debut season. Numbers use similar left arm pace bowlers.", href: "/matchups/mehta" },
  { id: "rao", name: "A Rao", role: "Finisher", threat: "high", matchup: "Bowls to", likelihood: 0.58, threatScore: 0.78, summary: "Finisher · wide yorker at the death", plan: "Wide yorker at the death. Keep it away from his leg side.", similar: "No head to head yet. Uses similar right hand finishers." },
  { id: "joshi", name: "K Joshi", role: "Leg spin", threat: "medium", matchup: "Faces", likelihood: 0.66, threatScore: 0.5, summary: "Leg spin · play with the spin, no early sweep", plan: "Play the googly with the spin. No sweep early.", similar: "No head to head yet. Uses similar leg spinners." },
  { id: "nair", name: "V Nair", role: "Right arm pace, powerplay", threat: "medium", matchup: "Faces", likelihood: 0.32, threatScore: 0.43, summary: "Right arm pace · powerplay · leave wide early", plan: "Leave the ball that swings away. Score straight.", similar: "No head to head yet. Uses similar new ball bowlers." },
  { id: "patil", name: "S Patil", role: "Opener", threat: "medium", matchup: "Bowls to", likelihood: 0.15, threatScore: 0.62, summary: "Opener · hard length, cramp him for room", plan: "Hit a hard length and cramp him for room.", similar: "No head to head yet. Uses similar attacking openers." },
  { id: "khan", name: "D Khan", role: "Off spin", threat: "low", matchup: "Faces", likelihood: 0.46, threatScore: 0.17, summary: "Off spin · use the feet, take the single", plan: "Use the feet and take the single down the ground.", similar: "No head to head yet. Uses similar off spinners." },
  { id: "iyer", name: "P Iyer", role: "Medium pace", threat: "low", matchup: "Faces", likelihood: 0.8, threatScore: 0.22, summary: "Medium pace · wait for the slower ball", plan: "Wait for the slower ball and hit through the line.", similar: "No head to head yet. Uses similar medium pacers." },
];

export const threatLabels: Record<Threat, string> = { high: "High threat", medium: "Medium threat", low: "Low threat" };
export const getPhoto = (id: string) => `/players/${id}.svg`;
export const getPlayer = (id: string) => players.find((player) => player.id === id)!;
export const mehta = getPlayer("mehta");
export const topMatchups = ["mehta", "joshi", "nair"].map(getPlayer);

/* Ground */

export const ground = {
  ends: { kumble: "Anil Kumble End", dravid: "Rahul Dravid End" } satisfies Record<End, string>,
  shortEnds: { kumble: "Kumble End", dravid: "Dravid End" } satisfies Record<End, string>,
  boundaries: { west: 58, east: 72, dravid: 68, kumble: 70 },
  strip: { number: 4, metresWest: 6 },
  status: "Set by analyst · Pending until final",
  wind: "Wind light, west to east",
  outfield: "Outfield fast",
};

/** First innings average, also used as par in Face the over. */
const PAR = 180;
const phases = [
  { id: "powerplay", label: "Powerplay", value: 52 },
  { id: "middle", label: "Middle", value: 72 },
  { id: "death", label: "Death", value: 56 },
];
export const venueStats = {
  basis: "Based on the last 25 T20s here",
  averages: [
    { label: "1st innings", value: PAR },
    { label: "2nd innings", value: 168 },
  ],
  records: [
    { label: "Won by the chasing side", value: "14 of 25" },
    { label: "Highest total", value: "226/4" },
    { label: "Highest chase", value: "214/6" },
    { label: "Lowest defended", value: "157/8" },
    { label: "Sixes per match", value: "17" },
  ],
  phases: phases.map((phase) => ({ ...phase, display: String(phase.value) })),
};

/** Leg and off for a right hand batter, given the end the bowler runs in from. */
export function getGroundView(end: End) {
  const westIsLeg = end === "kumble";
  const { west, east } = ground.boundaries;
  return {
    endName: ground.shortEnds[end],
    west: westIsLeg ? "leg" : "off",
    east: westIsLeg ? "off" : "leg",
    short: westIsLeg ? "leg" : "off",
    shortMetres: west,
    longMetres: east,
    legMetres: westIsLeg ? west : east,
  } as const;
}

/* Raju vs R Mehta */

export const LEFT_ARM_SAMPLE = "Based on 142 balls vs left arm pace";
export const LEFT_ARM_NOTE = `${LEFT_ARM_SAMPLE} (domestic included)`;

export const mehtaStats = [
  { label: "Strike rate", value: "118" },
  { label: "Out every", value: "14 balls" },
  { label: "Dot ball", value: "38%" },
];

export interface PitchCell { balls: number; outs: number }
export interface PitchData {
  lengths: string[];
  lines: string[];
  /** One row per length, one cell per line. */
  cells: PitchCell[][];
  basis: string;
}

const lengths = ["Yorker", "Full", "Good", "Short", "Bouncer"];
const lines = ["Wide off", "Off", "Off stump", "Middle", "Leg stump", "Leg"];
const grid = (balls: number[][], outs: number[][] = []): PitchCell[][] =>
  balls.map((row, r) => row.map((count, c) => ({ balls: count, outs: outs[r]?.[c] ?? 0 })));

/** 142 balls, 10 dismissals, 6 of them to the yorker. */
export const rajuVsLeftArm: PitchData = {
  lengths,
  lines,
  cells: grid(
    [[4, 6, 8, 9, 5, 2], [3, 6, 7, 5, 3, 1], [4, 9, 11, 6, 3, 1], [2, 6, 8, 7, 4, 1], [1, 4, 6, 6, 3, 1]],
    [[0, 1, 2, 3, 0, 0], [0, 0, 1, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0]],
  ),
  basis: LEFT_ARM_SAMPLE,
};
export const yorkerOuts = rajuVsLeftArm.cells[0].reduce((sum, cell) => sum + cell.outs, 0);

/** 120 balls in the same mix as likelyDeliveries below. */
export const mehtaAtDeath: PitchData = {
  lengths,
  lines,
  cells: grid([[18, 12, 14, 22, 14, 4], [0, 0, 0, 0, 0, 0], [0, 2, 5, 4, 1, 0], [0, 0, 0, 0, 0, 0], [1, 4, 7, 8, 3, 1]]),
  basis: "Based on 120 death balls by R Mehta",
};

export function getSwot(end: End) {
  const view = getGroundView(end);
  return [
    { key: "S", title: "Strength", text: "Strong vs the short ball" },
    { key: "W", title: "Weakness", text: `Yorker, ${yorkerOuts} outs` },
    { key: "O", title: "Opportunity", text: `Short ${view.short} side boundary, ${view.shortMetres}m` },
    { key: "T", title: "Threat", text: "Death overs pressure" },
  ];
}

export function getMehtaPlan(end: End) {
  const view = getGroundView(end);
  return [
    "Stay deep in the crease, bat raised early.",
    view.short === "leg"
      ? "Look for the short ball and pull to the short leg side."
      : `Look for the short ball. The leg side is ${view.legMetres}m, so pull along the ground.`,
    "Vs the yorker, dig out and run, do not swing.",
  ];
}

export const clips = [
  { title: "The yorker at your toes", detail: "Yorker · Over the wicket", length: "0:18", image: "/clips/yorker.svg" },
  { title: "Short ball into the hip", detail: "Short · Your scoring ball", length: "0:12", image: "/clips/short.svg" },
  { title: "Slow bouncer at the death", detail: "Slower · Change of pace", length: "0:15", image: "/clips/slow.svg" },
];

/* Match day card */

export interface Cue { id: string; tag: Tag; text: string }

export const sideLabels: Record<Side, string> = { first: "If we bat first", chase: "If we chase" };

export function getCues(side: Side, end: End): Cue[] {
  const view = getGroundView(end);
  const shortSide =
    view.short === "leg"
      ? `Pull short balls to the short leg side (${view.shortMetres}m, ${view.endName}).`
      : `Short side is off (${view.shortMetres}m, ${view.endName}). Cut the short ball there.`;
  const shared: Cue[] = [
    { id: "mehta", tag: "Bat", text: "Vs Mehta: deep in crease, dig out yorkers." },
    { id: "short-side", tag: "Bat", text: shortSide },
  ];
  return side === "first"
    ? [
        ...shared,
        { id: "joshi", tag: "Bat", text: "Vs Joshi googly: play with the spin, no sweep early." },
        { id: "rao", tag: "Bowl", text: "Bowl wide yorker to Rao at the death." },
        { id: "slower", tag: "Bowl", text: "Slower balls grip early on a dry ball." },
      ]
    : [
        ...shared,
        { id: "rate", tag: "Bat", text: "Check the required rate before every over. Run hard first." },
        { id: "dew", tag: "Bowl", text: "Dew, wet ball: wide yorker is safer to Rao." },
        { id: "dry", tag: "Bowl", text: "Towel the ball before every delivery." },
      ];
}

export const routine = [
  "Two slow breaths at the rope.",
  "Take guard, find the short side.",
  "Say the first ball plan out loud.",
];
export const captain = {
  name: "Captain: F Shah",
  note: "Back your plan. Take it deep and we will be in the game.",
};
export const printNote = "Prints for the dressing room. Phones are handed in on arrival.";
export const handInWarning =
  "Phones and watches are handed to the security officer on arrival. This is your last look.";

/* Face the over */

export type Mode = "bat" | "bowl";
export type Innings = "first" | "chase";
export type ScenarioKey = `${Mode}-${Innings}`;

export interface Option {
  id: string;
  name: string;
  runs: number;
  /** Chance of losing (bat) or taking (bowl) a wicket, in percent. */
  wicket: number;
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
  start: () => "Deep in the crease, bat raised early.",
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
    situation: "MUM 186, BLR 169/5 after 19 overs",
    opponent: "R Mehta, left arm pace",
    conditions: "Dew, wet ball",
    sample: LEFT_ARM_SAMPLE,
    options: [
      { id: "defend", name: "Defend", runs: 0, wicket: 4 },
      { id: "rotate", name: "Rotate", runs: 0.9, wicket: 6 },
      { id: "boundary", name: "Boundary", runs: 2.1, wicket: 22 },
      { id: "digOut", name: "Dig out", runs: 1.1, wicket: 5 },
    ],
    kinds: deliveryNames,
    outcomes: batOutcomes,
    script: [
      { kind: "yorker", hint: batHints.start },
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
      { id: "defend", name: "Defend", runs: 0, wicket: 4 },
      { id: "rotate", name: "Rotate", runs: 1, wicket: 6 },
      { id: "boundary", name: "Boundary", runs: 2.3, wicket: 20 },
      { id: "digOut", name: "Dig out", runs: 1.1, wicket: 5 },
    ],
    kinds: deliveryNames,
    outcomes: batOutcomes,
    script: [
      { kind: "length", hint: () => "First ball of the over. He often starts with a length ball." },
      { kind: "yorker", hint: batHints.start },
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
      { id: "yorker", name: "Yorker", runs: 1.7, wicket: 7 },
      { id: "wideYorker", name: "Wide yorker", runs: 1.3, wicket: 5 },
      { id: "slower", name: "Slower", runs: 1, wicket: 12 },
      { id: "bouncer", name: "Bouncer", runs: 1.5, wicket: 8 },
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
      { id: "yorker", name: "Yorker", runs: 1.6, wicket: 8 },
      { id: "wideYorker", name: "Wide yorker", runs: 0.9, wicket: 6 },
      { id: "slower", name: "Slower", runs: 1.8, wicket: 10 },
      { id: "bouncer", name: "Bouncer", runs: 1.4, wicket: 7 },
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

/** One line on where the over stands now. */
export function getStatus(key: ScenarioKey, { runs, balls }: OverResult) {
  const left = OVER_BALLS - balls.length;
  switch (key) {
    case "bat-chase": return `Need ${Math.max(0, CHASE_NEED - runs)} off ${left}`;
    case "bat-first": return `BLR ${FIRST_START + runs}, ${left} ${left === 1 ? "ball" : "balls"} left`;
    case "bowl-first": return `${runs} conceded, ${left} ${left === 1 ? "ball" : "balls"} left`;
    case "bowl-chase": return `Defend ${Math.max(0, DEFEND - runs)} off ${left}`;
  }
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export function getSummary(key: ScenarioKey, result: OverResult) {
  const { runs, balls } = result;
  let verdict: string;
  switch (key) {
    case "bat-chase":
      verdict = runs >= CHASE_NEED ? "BLR win off the last ball" : runs === CHASE_NEED - 1 ? "Scores level, super over" : `BLR lose by ${plural(CHASE_NEED - 1 - runs, "run")}`;
      break;
    case "bat-first":
      verdict = `BLR finish on ${FIRST_START + runs}. ${FIRST_START + runs >= FIRST_TARGET ? "Target met" : `${plural(FIRST_TARGET - FIRST_START - runs, "run")} short of ${FIRST_TARGET}`}`;
      break;
    case "bowl-first":
      verdict = `MUM finish on ${BOWL_FIRST_START + runs}. ${runs < BOWL_FIRST_LIMIT ? "Job done" : `Limit was ${BOWL_FIRST_LIMIT - 1}`}`;
      break;
    case "bowl-chase":
      verdict = runs >= DEFEND ? "MUM win" : runs === DEFEND - 1 ? "Scores level, super over" : `BLR win by ${plural(DEFEND - 1 - runs, "run")}`;
  }

  const batting = key.startsWith("bat");
  const risky = balls.flatMap((ball, i) => {
    const costly = batting ? ball.option.wicket >= 20 : ball.outcome.runs >= 4;
    return costly ? [{ ball: i + 1, text: `${ball.option.name} vs ${ball.revealed.toLowerCase()}`, result: ball.outcome.out ? "Out" : plural(ball.outcome.runs, "run") }] : [];
  });

  let weakness: string;
  if (batting) {
    const yorkers = balls.filter((ball) => ball.kind === "yorker");
    const wasted = yorkers.filter((ball) => ball.outcome.out || ball.outcome.runs === 0).length;
    weakness = wasted
      ? `The yorker. ${result.wickets ? "It got you out, and " : ""}${wasted} of ${yorkers.length} brought no run.`
      : `You handled all ${yorkers.length} yorkers. It is still how you get out most, ${yorkerOuts} times vs left arm pace.`;
  } else {
    const worst = balls.reduce((a, b) => (b.outcome.runs > a.outcome.runs ? b : a));
    weakness = `${worst.option.name} when the ${worst.revealed.toLowerCase()} cost ${plural(worst.outcome.runs, "run")}, your most expensive ball.`;
  }
  return { verdict, risky, weakness };
}
