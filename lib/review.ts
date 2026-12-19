/** After the match. Made up, like the rest, and it adds up to 27 (16) and 1/32 on the match card. */
export type CueRating = "worked" | "failed" | "unused";
export const cueRatings: { value: CueRating; label: string }[] = [
  { value: "worked", label: "Worked" },
  { value: "failed", label: "Did not work" },
  { value: "unused", label: "Not used" },
];

export interface MatchupResult { id: string; runs: number; balls: number; out: boolean; note: string }

/** Runs you scored off each bowler. */
export const batting: MatchupResult[] = [
  { id: "mehta", runs: 9, balls: 6, out: false, note: "Dug out 2 yorkers, pulled 1 four" },
  { id: "joshi", runs: 11, balls: 6, out: true, note: "Swept the googly early" },
  { id: "nair", runs: 7, balls: 4, out: false, note: "Drove straight once the swing stopped" },
];
/** Runs each batter took off you. */
export const bowling: MatchupResult[] = [
  { id: "rao", runs: 17, balls: 10, out: true, note: "Wide yorker got him, 1 slower ball went for six" },
  { id: "patil", runs: 15, balls: 14, out: false, note: "Hard length kept him quiet" },
];

export function getTotals(rows: MatchupResult[]) {
  const runs = rows.reduce((sum, row) => sum + row.runs, 0);
  const balls = rows.reduce((sum, row) => sum + row.balls, 0);
  return { runs, balls, outs: rows.filter((row) => row.out).length, strikeRate: Math.round((runs / balls) * 100), economy: (runs / (balls / 6)).toFixed(1) };
}

export const feedback = [
  { name: "F Shah", role: "Captain", image: "/players/shah.svg", note: "You held your nerve against Mehta. That over won us the game." },
  { name: "A Menon", role: "Coach", image: "/players/menon.svg", note: "Good plan to Rao. Next week, wait for the googly and play it late." },
];
