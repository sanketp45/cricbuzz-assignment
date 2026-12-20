import assert from "node:assert/strict";
import { test } from "node:test";
import { raoShare } from "./faceTheOver.ts";
import { countShots, getSpikes, getZoneRuns, matchups, raoShots, type ShotFilter } from "./matchups.ts";
import { getQuiz } from "./quiz.ts";
import { batting, bowling, getTotals } from "./review.ts";
import { captain, clips, drills, getCues, getReadiness, getReadinessNote, getReadinessStage, getScore, getShareLines, homeStates, inPlan, match, PART_MAX, players, routine } from "./raju-data.ts";

test("every player has a matchup and real clips", () => {
  assert.deepEqual(Object.keys(matchups).sort(), players.map((p) => p.id).sort());
  for (const player of players) {
    assert.equal(matchups[player.id].kind, player.matchup === "Faces" ? "bowler" : "batter");
    for (const id of [...matchups[player.id].clipIds, ...player.watchFor.map((cue) => cue.clipId)]) assert.ok(clips.some((clip) => clip.id === id), id);
  }
});

test("bowler grids match their sample and dismissal rate", () => {
  for (const [id, m] of Object.entries(matchups)) {
    if (m.kind !== "bowler") continue;
    const cells = m.grid.cells.flat();
    const balls = cells.reduce((sum, cell) => sum + cell.balls, 0);
    const outs = cells.reduce((sum, cell) => sum + cell.outs, 0);
    assert.equal(m.grid.cells.every((row) => row.length === 6), true);
    assert.match(m.note, new RegExp(`Based on ${balls} balls`), id);
    assert.equal(m.stats[1].value, `${Math.round(balls / outs)} balls`, id);
  }
});

test("wagon wheel and spike graph agree for every filter", () => {
  for (const m of Object.values(matchups)) {
    if (m.kind !== "batter") continue;
    for (const filter of ["all", "few", "four", "six"] satisfies ShotFilter[]) {
      const spikes = getSpikes(m.shots, filter);
      assert.equal(spikes.length, countShots(m.shots, filter));
      const { total, zones } = getZoneRuns(m.shots, filter);
      assert.equal(spikes.reduce((sum, shot) => sum + shot.runs, 0), total);
      zones.forEach((zone, i) => assert.equal(spikes.filter((s) => Math.floor(s.turn * 8) === i).reduce((sum, s) => sum + s.runs, 0), zone.runs));
    }
  }
});

test("Rao's zones are the shares used in Face the over", () => {
  const share = getZoneRuns(raoShots).zones.map((zone) => zone.share);
  assert.deepEqual(share, [6, 9, 24, 21, 15, 11, 8, 6]);
  assert.deepEqual([share[1] + share[2], share[3] + share[4], share[5] + share[6], share[7] + share[0]], [0, 1, 2, 3].map(raoShare));
});

const nothing = { drillsAdded: [] as string[], drillsDone: [] as string[], coachSignOff: false, quizDone: false };
const practiced = { drillsAdded: ["yorker", "wide"], drillsDone: drills.map((drill) => drill.id), coachSignOff: true, quizDone: false };

test("readiness text follows the stage and names what is missing", () => {
  assert.match(getReadinessNote("hotel", nothing), /Start with Mehta/);
  assert.match(getReadinessNote("hotel", { ...nothing, drillsAdded: ["yorker"] }), /Yorker drill.*check the ground/);
  assert.match(getReadinessNote("hotel", { ...nothing, drillsAdded: ["wide"] }), /Start with Mehta/);
  assert.match(getReadinessNote("hotel", { ...nothing, drillsAdded: ["yorker", "wide"] }), /^2 drills are set/);
  assert.match(getReadinessNote("nets", nothing), /^1 drill left.*googly reads/);
  assert.match(getReadinessNote("nets", { ...nothing, drillsAdded: ["yorker", "wide"] }), /^3 drills left.*yorker drill/);
  assert.match(getReadinessNote("nets", { ...nothing, drillsDone: ["spin"], coachSignOff: true }), /^2 drills are missing.*yorker drill for Mehta/);
  assert.match(getReadinessNote("nets", { ...nothing, drillsAdded: ["yorker"], drillsDone: ["spin", "yorker"], coachSignOff: true }), /^One drill is missing.*wide yorker drill for Rao/);
  assert.match(getReadinessNote("nets", { ...practiced, coachSignOff: false }), /sign off/);
  assert.match(getReadinessNote("nets", practiced), /complete.*quiz and rest/);
  assert.match(getReadinessNote("night", nothing), /not finished/);
  assert.match(getReadinessNote("night", practiced), /One thing left.*quiz/);
  assert.match(getReadinessNote("night", { ...practiced, quizDone: true }), /match ready/);
  assert.deepEqual([25, 57, 75, 85, 100].map(getReadinessStage), ["Getting started", "On track", "On track", "Nearly there", "Match ready"]);
});

test("every part stays within 25, and only a finished part is full", () => {
  for (const state of ["hotel", "nets", "night"] as const) {
    for (const drillsAdded of [[], ["yorker"], ["wide"], ["yorker", "wide"]]) {
      const open = inPlan(drillsAdded).map((drill) => drill.id);
      for (let mask = 0; mask < 2 ** open.length; mask++) {
        for (const coachSignOff of [false, true]) for (const quizDone of [false, true]) {
          const drillsDone = open.filter((_, i) => mask & (1 << i));
          const progress = { drillsAdded, drillsDone, coachSignOff, quizDone };
          const parts = getReadiness(state, progress)!;
          assert.ok(parts.every((points) => Number.isInteger(points) && points >= 0 && points <= PART_MAX));
          // Practice is full exactly when every drill is ticked and the coach has signed off.
          assert.equal(parts[2] === PART_MAX, drillsDone.length === drills.length && coachSignOff);
          // "Match ready" and 100 always arrive together.
          assert.equal(getScore(parts) === 100, state === "night" && /match ready/.test(getReadinessNote(state, progress)));
        }
      }
    }
  }
});

test("the score tells the same story as the Figma journey", () => {
  const score = (state: "hotel" | "nets" | "night", progress: typeof nothing) => getScore(getReadiness(state, progress)!);
  assert.deepEqual([score("hotel", nothing), score("hotel", { ...nothing, drillsAdded: ["yorker"] })], [25, 30]);
  assert.equal(score("nets", { ...nothing, drillsAdded: ["yorker", "wide"], drillsDone: ["yorker"] }), 57);
  assert.deepEqual(getReadiness("nets", practiced), [25, 10, 25, 15]);
  assert.deepEqual([score("night", practiced), score("night", { ...practiced, quizDone: true })], [85, 100]);
});

test("the quiz asks one fair question for each cue, then Mehta's slower ball", () => {
  for (const side of ["first", "chase"] as const) {
    for (const end of ["kumble", "dravid"] as const) {
      const quiz = getQuiz(side, end);
      assert.deepEqual(quiz.map((item) => item.cue), [...getCues(side, end).map((cue) => cue.text), "Slower ball: split fingers, ball held deep."]);
      for (const { question, options, answer, id, cue } of quiz) {
        assert.ok(question && options.length === 3 && new Set(options).size === 3 && options[answer], id);
        // The last word of the right answer is in the cue.
        const key = id === "short-side" ? options[answer].split(" ")[0] : options[answer].split(" ").at(-1)!;
        assert.ok(cue.toLowerCase().includes(key.toLowerCase()), `${id}: ${key}`);
      }
      const short = quiz.find((item) => item.id === "short-side")!;
      assert.match(short.options[short.answer], end === "kumble" ? /^Leg side, 58m$/ : /^Off side, 58m$/);
      // The right answer is not always in the same place.
      assert.equal(new Set(quiz.map((item) => item.answer)).size > 1, true);
    }
  }
});

test("batting first and chasing never ask the same question", () => {
  const [first, chase] = (["first", "chase"] as const).map((side) => getQuiz(side, "kumble").map((item) => item.question));
  assert.deepEqual(first.filter((question) => chase.includes(question)), []);
});

test("the wet ball comes when they bowl second, the dry one when they bowl first", () => {
  const ids = (side: "first" | "chase") => getCues(side, "kumble").map((cue) => cue.id);
  assert.deepEqual(ids("first").slice(3), ["dew", "dry"]);
  assert.deepEqual(ids("chase").slice(3), ["rao", "slower"]);
});

test("bowlers show economy, batters show strike rate", () => {
  for (const m of Object.values(matchups)) assert.equal(m.stats[0].label, m.kind === "bowler" ? "Economy" : "His strike rate");
});

test("the analyst gets both sides and Watch for, never the routine or the message", () => {
  const text = getShareLines("kumble", ["mehta"]).join("\n");
  for (const side of ["first", "chase"] as const) for (const cue of getCues(side, "kumble")) assert.ok(text.includes(cue.text));
  assert.match(text, /If we bat first[^]*If we chase[^]*Watch for\nR Mehta\. Slower ball: split fingers/);
  for (const line of [...routine, captain.note]) assert.ok(!text.includes(line));
  assert.ok(!getShareLines("kumble", []).includes("Watch for"));
});

test("every countdown runs to the match start", () => {
  const days = ["Thu", "Fri", "Sat"];
  const minutes = (text: string) => {
    const [, day, hour, minute] = text.match(/^(\w+) (\d+):(\d+) PM$/)!;
    return days.indexOf(day) * 1440 + (Number(hour) + 12) * 60 + Number(minute);
  };
  for (const state of ["hotel", "nets", "night", "bus"] as const) {
    const { clock, headline, label } = homeStates[state];
    const left = minutes(match.start) - minutes(clock);
    const days = Math.floor(left / 1440), hours = Math.floor((left % 1440) / 60);
    assert.equal(headline, days ? `${days}d ${String(hours).padStart(2, "0")}h` : `${hours}h ${left % 60}m`, state);
    assert.equal(label, "to match start");
  }
});

test("the review adds up to the match card", () => {
  const bat = getTotals(batting), bowl = getTotals(bowling);
  assert.equal(homeStates.after.label, `You ${bat.runs} (${bat.balls}), ${bowl.outs}/${bowl.runs}`);
  assert.equal(bowl.balls, 24);
  assert.ok(bat.outs <= 1);
});
