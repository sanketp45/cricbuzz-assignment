import { getCues, getWatchCues, ground, getGroundView, type End, type Side } from "./raju-data.ts";

/** Tactic: what you would do in a match moment. Remember: something to spot or do every time. */
export type QuizKind = "Tactic" | "Remember";
export interface QuizQuestion { id: string; kind: QuizKind; question: string; options: string[]; answer: number; /** The cue it tests. */ cue: string }

type Item = Pick<QuizQuestion, "kind" | "question" | "options" | "answer">;

const items: Record<string, Item> = {
  joshi: { kind: "Tactic", question: "Joshi bowls a googly early in your innings. What do you do?", options: ["Sweep it", "Play with the spin", "Charge and swing"], answer: 1 },
  rao: { kind: "Tactic", question: "You are bowling first and Rao is on strike at the death. Which ball do you bowl?", options: ["Length on the stumps", "Bouncer", "Wide yorker"], answer: 2 },
  slower: { kind: "Tactic", question: "You are bowling first with a dry ball. Which ball grips?", options: ["Slower ball", "Yorker", "Bouncer"], answer: 0 },
  rate: { kind: "Remember", question: "You are chasing. What do you check before every over?", options: ["Your own strike rate", "The required rate", "Who bowls the last over"], answer: 1 },
  dew: { kind: "Tactic", question: "You are defending your total. The ball is wet and Rao is on strike. Which ball is safer?", options: ["Slower ball", "Bouncer", "Wide yorker"], answer: 2 },
  dry: { kind: "Remember", question: "Dew is down while you defend. What do you do before every delivery?", options: ["Towel the ball", "Shorten your run up", "Change your grip"], answer: 0 },
};

/** The cues that are on the card for both innings. Each innings asks about them in its own match moment. */
const moments: Record<Side, { mehta: Item; short: (endName: string) => string; tell: string }> = {
  first: {
    mehta: { kind: "Tactic", question: "You are batting first. Mehta has the last over. What is your plan?", options: ["Stay deep, dig out the yorker", "Walk down the pitch at him", "Swing hard at the first ball"], answer: 0 },
    short: (endName) => `You are setting a total. Mehta drops short from the ${endName}. Where is your boundary?`,
    tell: "You want to push the total up. What gives away Mehta’s slower ball?",
  },
  chase: {
    mehta: { kind: "Tactic", question: "You need 18 off the last over and Mehta has the ball. What is your plan?", options: ["Swing hard at the first ball", "Stay deep, dig out the yorker", "Walk down the pitch at him"], answer: 1 },
    short: (endName) => `The required rate is climbing. Mehta drops short from the ${endName}. Where is your boundary?`,
    tell: "You need a four to stay in the chase. What gives away Mehta’s slower ball?",
  },
};

/** One question for each cue on the card, in the same order, then one on Mehta's slower ball. */
export function getQuiz(side: Side, end: End): QuizQuestion[] {
  const view = getGroundView(end);
  const { west, east } = ground.boundaries;
  const [leg, off] = view.west === "leg" ? [west, east] : [east, west];
  const shortSide: Item = {
    kind: "Tactic",
    question: moments[side].short(view.endName),
    options: [`Off side, ${off}m`, `Leg side, ${leg}m`, `Straight, ${ground.boundaries[end]}m`],
    answer: view.short === "off" ? 0 : 1,
  };
  const tell: QuizQuestion = {
    id: "tell",
    kind: "Remember",
    question: moments[side].tell,
    options: ["His shoulder drops early", "Split fingers, ball held deep", "A longer last stride"],
    answer: 1,
    cue: getWatchCues(["mehta"])[0].cues[0].text,
  };
  const asked: Record<string, Item> = { ...items, mehta: moments[side].mehta, "short-side": shortSide };
  return [...getCues(side, end).map((cue) => ({ id: cue.id, cue: cue.text, ...asked[cue.id] })), tell];
}
