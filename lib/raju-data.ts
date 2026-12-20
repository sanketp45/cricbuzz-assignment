/**
 * Every number, player and cue in the prototype. All of it is made up.
 * Components and screens read from here and never hard code a figure.
 */

export type Threat = "high" | "medium" | "low";
export type End = "kumble" | "dravid";
export type Side = "first" | "chase";
export type Tag = "Bat" | "Bowl";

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
export const readinessDetails = ["matchups", "cues", "nets", "rest"];
/** Every part is worth the same, so the four add up to 100. */
export const PART_MAX = 25;
/** Points per part, in the order of readinessParts. They add up to the score. */
export type Readiness = [number, number, number, number];

export interface HomeStateData {
  name: string;
  /** Fixed demo clock. */
  clock: string;
  headline: string;
  label: string;
  /** Where the parts stand before anything is ticked. Practice starts at 0: only ticks fill it. */
  readiness: Readiness | null;
}

export const homeStates: Record<HomeState, HomeStateData> = {
  hotel: { name: "Hotel", clock: "Thu 3:00 PM", headline: "2d 04h", label: "to match start", readiness: [10, 5, 0, 10] },
  nets: { name: "Nets", clock: "Fri 1:00 PM", headline: "1d 06h", label: "to match start", readiness: [20, 10, 0, 15] },
  night: { name: "Night", clock: "Fri 9:50 PM", headline: "21h 40m", label: "to match start", readiness: [20, 10, 0, 25] },
  bus: { name: "Bus", clock: "Sat 4:52 PM", headline: "2h 38m", label: "to match start", readiness: null },
  after: { name: "After", clock: "Sat night", headline: "Won by 4 wkts", label: "You 27 (16), 1/32", readiness: null },
};

/**
 * Points come only from things Raju has done. The drills and the sign off add up to all of Practice.
 * Turning the Mehta study into a drill finishes Study, and the cue quiz finishes Rehearse.
 */
export const readinessRules = { studyToDrill: 5, quiz: 15, coachSignOff: 6 };

/** `from`: the player page that adds it. Without one it is always in the plan. */
export const drills: { id: string; name: string; short: string; session: string; detail: string; points: number; from?: string }[] = [
  { id: "yorker", name: "Yorker drill", short: "yorker drill", session: "Thursday nets", detail: "Dig out and run, vs left arm throwdowns", points: 7, from: "mehta" },
  { id: "spin", name: "Googly reads", short: "googly reads", session: "Friday nets", detail: "Pick it from the hand, play with the spin", points: 6 },
  { id: "wide", name: "Wide yorker targets", short: "wide yorker drill", session: "Friday nets", detail: "Bowl with a wet ball, cone on the wide line", points: 6, from: "rao" },
];
export const inPlan = (added: string[]) => drills.filter((drill) => !drill.from || added.includes(drill.id));
export const notInPlan = (added: string[]) => drills.filter((drill) => drill.from && !added.includes(drill.id));
export function getDrillToast(ids: string[]) {
  const added = drills.filter((drill) => ids.includes(drill.id));
  return added.length === 1 ? `${added[0].name} added to ${added[0].session}` : `${added.length} drills added to your practice plan`;
}

export interface Progress { drillsAdded: string[]; drillsDone: string[]; coachSignOff: boolean; quizDone: boolean }

export function getReadiness(state: HomeState, { drillsAdded, drillsDone, coachSignOff, quizDone }: Progress): Readiness | null {
  const base = homeStates[state].readiness;
  if (!base) return null;
  const [study, rehearse, practice, rest] = base;
  const ticked = drills.reduce((sum, drill) => sum + (drillsDone.includes(drill.id) ? drill.points : 0), 0);
  return [
    study + (drillsAdded.includes("yorker") ? readinessRules.studyToDrill : 0),
    rehearse + (quizDone ? readinessRules.quiz : 0),
    practice + ticked + (coachSignOff ? readinessRules.coachSignOff : 0),
    rest,
  ];
}

/** What to do next, from the time to the match and what is already done. It always names what the score is missing. */
export function getReadinessNote(state: HomeState, { drillsAdded, drillsDone, coachSignOff, quizDone }: Progress) {
  const open = inPlan(drillsAdded).filter((drill) => !drillsDone.includes(drill.id));
  const missing = notInPlan(drillsAdded);
  if (state === "hotel") {
    if (!missing.length) return `${drillsAdded.length} drills are set for nets. Next, check the ground.`;
    return drillsAdded.includes("yorker") ? "Yorker drill is set for Thursday nets. Next, check the ground." : "45 min deep study today. Start with Mehta, your biggest threat.";
  }
  if (state === "nets") {
    if (open.length) return `${open.length} ${open.length === 1 ? "drill" : "drills"} left at nets. Next up, ${open[0].name.toLowerCase()}.`;
    if (missing.length) return `${missing.length === 1 ? "One drill is" : `${missing.length} drills are`} missing. Add the ${missing[0].short} for ${getPlayer(missing[0].from!).name.split(" ")[1]}.`;
    if (!coachSignOff) return "All drills done. Ask your coach to sign off.";
    return quizDone ? "Practice is complete. Only rest is left." : "Practice is complete. The cue quiz and rest are left.";
  }
  if (drillsDone.length < drills.length || !coachSignOff) return `Practice is not finished. Tick what you did at nets${quizDone ? "" : ", then take the cue quiz"}.`;
  return quizDone ? "You are match ready. Read your 5 cues once, then sleep." : "One thing left. Take the cue quiz, then sleep.";
}

/** A name for how far along the score is. */
export const getReadinessStage = (score: number) =>
  score >= 100 ? "Match ready" : score >= 85 ? "Nearly there" : score >= 50 ? "On track" : "Getting started";

export const getScore = (parts: Readiness) => parts.reduce((sum, points) => sum + points, 0);

/** The score at any stage. The ring stops after the night before, so the bus and after the match keep that night's score. */
export const getScoreAt = (state: HomeState, progress: Progress) =>
  getScore(getReadiness(state, progress) ?? getReadiness("night", progress)!);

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
export const getPhoto = (id: string) => `/players/${id}.jpg`;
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
  { label: "Economy", value: "7.1" },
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

/** Dew comes in the evening, so the side that bowls second gets the wet ball. Batting first means bowling second. */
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
        { id: "dew", tag: "Bowl", text: "Dew, wet ball: wide yorker is safer to Rao." },
        { id: "dry", tag: "Bowl", text: "Towel the ball before every delivery." },
      ]
    : [
        ...shared,
        { id: "rate", tag: "Bat", text: "Check the required rate before every over. Run hard first." },
        { id: "rao", tag: "Bowl", text: "Bowl wide yorker to Rao at the death." },
        { id: "slower", tag: "Bowl", text: "Slower balls grip early on a dry ball." },
      ];
}

/** Bowler cues added from a matchup. They follow the five cues on the card, in print and when shared. */
export function getWatchCues(added: string[]): { player: Player; cues: (Cue & WatchCue)[] }[] {
  return players.filter((player) => added.includes(player.id)).map((player) => ({
    player,
    cues: player.watchFor.map((watch) => ({ ...watch, id: `watch-${player.id}-${watch.delivery}`, tag: player.matchup === "Faces" ? "Bat" : "Bowl", text: `${watch.delivery}: ${watch.cue}.` })),
  }));
}

/** What the analyst gets: the cues for both sides, then Watch for. The same content as the two printed sheets. */
export function getShareLines(end: End, added: string[]) {
  const sides = (["first", "chase"] satisfies Side[]).flatMap((side) => ["", sideLabels[side], ...getCues(side, end).map((cue, i) => `${i + 1}. ${cue.text}`)]);
  const watch = getWatchCues(added).map(({ player, cues }) => `${player.name}. ${cues.map((cue) => cue.text).join(" ")}`);
  return watch.length ? [...sides, "", "Watch for", ...watch] : sides;
}

export const getShareText = (end: End, added: string[]) =>
  [`${match.home} vs ${match.away} · ${match.start}`, ...getShareLines(end, added)].join("\n");

/** Demo clock for a share: just after the quiz on Friday night, or the clock of the stage he is in. */
export const getShareTime = (state: HomeState) => (state === "night" || state === "after" ? "Fri 9:55 PM" : homeStates[state].clock);

export const routine = [
  "Two slow breaths at the rope.",
  "Take guard, find the short side.",
  "Say the first ball plan out loud.",
];
export const captain = {
  name: "F Shah",
  role: "Captain",
  image: "/players/shah.jpg",
  note: "Back your plan. Take it deep and we will be in the game.",
};
/** 5:30 PM on arrival, counted from the bus clock. */
export const handIn = {
  title: "38 min to phone hand in",
  detail: "Phones and watches go to the security officer on arrival. This is your last look.",
};
