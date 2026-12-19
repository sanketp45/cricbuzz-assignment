import { getCues, getGroundView, type End, type Side } from "./raju-data.ts";

export interface QuizQuestion { id: string; question: string; options: string[]; answer: number; /** The cue it tests. */ cue: string }

type Item = Pick<QuizQuestion, "question" | "options" | "answer">;

const items: Record<string, Item> = {
  mehta: { question: "Mehta bowls at the death. Where do you stand?", options: ["Deep in the crease", "Down the pitch", "Outside leg stump"], answer: 0 },
  joshi: { question: "Joshi bowls the googly. What do you do?", options: ["Sweep it early", "Step out and swing", "Play with the spin"], answer: 2 },
  rao: { question: "What do you bowl to Rao at the death?", options: ["Short ball", "Wide yorker", "Full on leg stump"], answer: 1 },
  slower: { question: "The ball is dry. Which ball grips early?", options: ["Slower ball", "Bouncer", "Yorker"], answer: 0 },
  rate: { question: "What do you check before every over?", options: ["The dew", "The crowd", "The required rate"], answer: 2 },
  dew: { question: "The ball is wet. What is safer to Rao?", options: ["Slower ball", "Wide yorker", "Bouncer"], answer: 1 },
  dry: { question: "What do you do before every delivery?", options: ["Towel the ball", "Change your grip", "Move the field"], answer: 0 },
};

/** One question for each cue on the card, in the same order. */
export function getQuiz(side: Side, end: End): QuizQuestion[] {
  const view = getGroundView(end);
  const shortSide: Item = {
    question: `Bowling is from ${view.endName}. Which side is short?`,
    options: ["Off side", "Leg side", "Both are the same"],
    answer: view.short === "off" ? 0 : 1,
  };
  return getCues(side, end).map((cue) => ({ id: cue.id, cue: cue.text, ...(cue.id === "short-side" ? shortSide : items[cue.id]) }));
}
