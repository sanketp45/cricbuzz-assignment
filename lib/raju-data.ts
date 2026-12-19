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
}

export const homeStates: Record<HomeState, HomeStateData> = {
  hotel: { name: "Hotel", clock: "Thu 3:00 PM", headline: "2d 04h", label: "to toss", moment: "45 min deep study", readiness: [14, 8, 12, 14] },
  nets: { name: "Nets", clock: "Fri 1:00 PM", headline: "1d 06h", label: "to toss", moment: "Practice plan", readiness: [18, 14, 14, 15] },
  night: { name: "Night", clock: "Fri 9:50 PM", headline: "21h 10m", label: "to toss", moment: "Wind down", readiness: [23, 20, 19, 21] },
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
  progress: { drillAdded: boolean; drillsDone: string[]; coachSignOff: boolean },
): Readiness | null {
  const base = homeStates[state].readiness;
  if (!base) return null;
  const [study, rehearse, practice, recovery] = base;
  const extra =
    (progress.drillAdded ? readinessRules.yorkerDrill : 0) +
    progress.drillsDone.length * readinessRules.drillDone +
    (progress.coachSignOff ? readinessRules.coachSignOff : 0);
  return [study, rehearse, Math.min(practice + extra, 100 - study - rehearse - recovery), recovery];
}

/** What to do next, from the time to the match and what is already done. */
export function getReadinessNote(
  state: HomeState,
  { drillAdded, drillsDone, coachSignOff, scenariosDone }: { drillAdded: boolean; drillsDone: string[]; coachSignOff: boolean; scenariosDone: string[] },
) {
  const overs = 4 - scenariosDone.length;
  const open = drills.filter((drill) => (!drill.needsAdding || drillAdded) && !drillsDone.includes(drill.id));
  if (state === "hotel") {
    if (!drillAdded) return "45 min deep study today. Start with Mehta, your biggest threat.";
    if (overs) return `Yorker drill is set for Thursday nets. Next, rehearse ${overs === 4 ? "an over" : `${overs} more ${overs === 1 ? "over" : "overs"}`}.`;
    return "Study and overs are done for today. Rest before nets.";
  }
  if (state === "nets") {
    if (open.length) return `${open.length} ${open.length === 1 ? "drill" : "drills"} left at nets. Next up, ${open[0].name.toLowerCase()}.`;
    return coachSignOff ? "Nets are done and signed off. Eat, stretch, recover." : "All drills done. Ask your coach to sign off.";
  }
  return overs
    ? `Nets are over. Rehearse ${overs === 4 ? "one over" : `${overs} more ${overs === 1 ? "over" : "overs"}`} if you want, read your 5 cues, then sleep.`
    : "All 4 overs rehearsed. Read your 5 cues once, then sleep.";
}

/** A name for how far along the score is. */
export const getReadinessStage = (score: number) =>
  score >= 100 ? "Match ready" : score >= 85 ? "Nearly there" : score >= 60 ? "On track" : "Getting started";

export const getScore = (parts: Readiness) => parts.reduce((sum, points) => sum + points, 0);

/* Mumbai players */

/** A sign that gives away the bowler's delivery, or the batter's shot. Illustrative. */
export interface WatchCue {
  delivery: string;
  cue: string;
  clipId: string;
}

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
  watchFor: WatchCue[];
}

export const players: Player[] = [
  { id: "mehta", name: "R Mehta", role: "Left arm pace, death", threat: "high", matchup: "Faces", likelihood: 0.86, threatScore: 0.88, summary: "Left arm pace · death · yorker got you 6 times", watchFor: [
    { delivery: "Slower ball", cue: "split fingers, ball held deep", clipId: "slow" },
    { delivery: "Yorker", cue: "longer last stride, low arm", clipId: "yorker" },
    { delivery: "Bouncer", cue: "shoulder drops early", clipId: "short" },
  ] },
  { id: "rao", name: "A Rao", role: "Finisher", threat: "high", matchup: "Bowls to", likelihood: 0.58, threatScore: 0.78, summary: "Finisher · wide yorker at the death", watchFor: [
    { delivery: "Leg side hit", cue: "front leg clears, hands drop low", clipId: "straight" },
    { delivery: "Ramp", cue: "shuffles across early", clipId: "sweep" },
  ] },
  { id: "joshi", name: "K Joshi", role: "Leg spin", threat: "medium", matchup: "Faces", likelihood: 0.66, threatScore: 0.5, summary: "Leg spin · play with the spin, no early sweep", watchFor: [
    { delivery: "Googly", cue: "wrist faces you at release", clipId: "spin" },
    { delivery: "Flipper", cue: "flatter arm, quicker pace", clipId: "beaten" },
  ] },
  { id: "nair", name: "V Nair", role: "Right arm pace, powerplay", threat: "medium", matchup: "Faces", likelihood: 0.32, threatScore: 0.43, summary: "Right arm pace · powerplay · leave wide early", watchFor: [
    { delivery: "Inswinger", cue: "wide of the crease, angles in", clipId: "pace" },
    { delivery: "Bouncer", cue: "shorter run up", clipId: "short" },
  ] },
  { id: "patil", name: "S Patil", role: "Opener", threat: "medium", matchup: "Bowls to", likelihood: 0.15, threatScore: 0.62, summary: "Opener · hard length, cramp him for room", watchFor: [
    { delivery: "Cut shot", cue: "stays back on leg stump", clipId: "wide-yorker" },
    { delivery: "Cover drive", cue: "front foot stretches early", clipId: "drive" },
  ] },
  { id: "khan", name: "D Khan", role: "Off spin", threat: "low", matchup: "Faces", likelihood: 0.46, threatScore: 0.17, summary: "Off spin · use the feet, take the single", watchFor: [
    { delivery: "Arm ball", cue: "seam upright, wrist stays firm", clipId: "spin" },
    { delivery: "Flighted ball", cue: "slower run in, higher arm", clipId: "straight" },
  ] },
  { id: "iyer", name: "P Iyer", role: "Medium pace", threat: "low", matchup: "Faces", likelihood: 0.8, threatScore: 0.22, summary: "Medium pace · wait for the slower ball", watchFor: [
    { delivery: "Cutter", cue: "fingers roll over the ball, arm slows", clipId: "slow" },
    { delivery: "Bouncer", cue: "longer run up", clipId: "short" },
  ] },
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
export const PAR = 180;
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
export const pitchGrid = (basis: string, balls: number[][], outs: number[][]): PitchData => ({ lengths, lines, cells: grid(balls, outs), basis });
export const yorkerOuts = rajuVsLeftArm.cells[0].reduce((sum, cell) => sum + cell.outs, 0);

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

/** Real match photos from cricbuzz.com. Get permission before this goes public. */
export const PHOTO_CREDIT = "Photos: Cricbuzz";
export const clips = [
  { id: "yorker", title: "The yorker at your toes", detail: "Yorker · Over the wicket", length: "0:18" },
  { id: "short", title: "Short ball into the hip", detail: "Short · Your scoring ball", length: "0:12" },
  { id: "slow", title: "Slow bouncer at the death", detail: "Slower · Change of pace", length: "0:15" },
  { id: "wide-yorker", title: "Wide yorker past off stump", detail: "Wide yorker · Out of reach", length: "0:14" },
  { id: "pace", title: "Wide of the crease", detail: "Pace · Powerplay", length: "0:16" },
  { id: "spin", title: "Beaten by the turn", detail: "Spin · Middle overs", length: "0:13" },
  { id: "straight", title: "Straight down the ground", detail: "Big shot · Front leg clear", length: "0:11" },
  { id: "drive", title: "Drive through cover", detail: "Off side · On the up", length: "0:10" },
  { id: "sweep", title: "Down on one knee", detail: "Big shot · Leg side", length: "0:12" },
  { id: "beaten", title: "Beaten by pace off the pitch", detail: "Quicker ball · Middle overs", length: "0:09" },
].map((clip) => ({ ...clip, image: `/clips/${clip.id}.jpg` }));
export const getClips = (ids: string[]) => ids.flatMap((id) => clips.filter((clip) => clip.id === id));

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

/** Bowler cues added from a matchup. They follow the five cues on the card, in print and when shared. */
export function getWatchCues(added: string[]): { player: Player; cues: Cue[] }[] {
  return players.filter((player) => added.includes(player.id)).map((player) => ({
    player,
    cues: player.watchFor.map(({ delivery, cue }) => ({ id: `watch-${player.id}-${delivery}`, tag: player.matchup === "Faces" ? "Bat" : "Bowl", text: `${delivery}: ${cue}.` })),
  }));
}

export const routine = [
  "Two slow breaths at the rope.",
  "Take guard, find the short side.",
  "Say the first ball plan out loud.",
];
export const captain = {
  name: "F Shah",
  role: "Captain",
  image: "/players/shah.svg",
  note: "Back your plan. Take it deep and we will be in the game.",
};
export const printNote = "Prints for the dressing room. Phones are handed in on arrival.";
export const handInWarning =
  "Phones and watches are handed to the security officer on arrival. This is your last look.";
