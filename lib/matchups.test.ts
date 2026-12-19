import assert from "node:assert/strict";
import { test } from "node:test";
import { raoShare } from "./faceTheOver.ts";
import { countShots, getSpikes, getZoneRuns, matchups, raoShots, type ShotFilter } from "./matchups.ts";
import { getQuiz } from "./quiz.ts";
import { batting, bowling, getTotals } from "./review.ts";
import { clips, drills, getCues, getReadiness, getReadinessNote, getReadinessStage, getScore, homeStates, match, players, readinessRules } from "./raju-data.ts";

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

test("readiness text follows the stage and the progress", () => {
  const start = { drillAdded: false, drillsDone: [] as string[], coachSignOff: false, scenariosDone: [] as string[] };
  const all = ["bat-first", "bat-chase", "bowl-first", "bowl-chase"];
  assert.match(getReadinessNote("hotel", start), /Start with Mehta/);
  assert.match(getReadinessNote("hotel", { ...start, drillAdded: true }), /rehearse an over/);
  assert.match(getReadinessNote("hotel", { ...start, drillAdded: true, scenariosDone: all.slice(1) }), /1 more over\./);
  assert.match(getReadinessNote("nets", start), /^2 drills left.*googly reads/);
  assert.match(getReadinessNote("nets", { ...start, drillAdded: true }), /^3 drills left.*yorker drill/);
  assert.match(getReadinessNote("nets", { ...start, drillsDone: ["spin", "wide"] }), /sign off/);
  assert.match(getReadinessNote("nets", { ...start, drillsDone: ["spin", "wide"], coachSignOff: true }), /recover/);
  assert.match(getReadinessNote("night", { ...start, scenariosDone: all }), /All 4 overs/);
  assert.deepEqual([48, 61, 89, 100].map(getReadinessStage), ["Getting started", "On track", "Nearly there", "Match ready"]);
});

test("readiness parts add up to the score, and every tick adds its points", () => {
  for (const state of ["hotel", "nets", "night"] as const) {
    const base = getScore(homeStates[state].readiness!);
    for (const drillAdded of [false, true]) {
      const open = drills.filter((drill) => !drill.needsAdding || drillAdded).map((drill) => drill.id);
      for (let mask = 0; mask < 2 ** open.length; mask++) {
        for (const coachSignOff of [false, true]) {
          const drillsDone = open.filter((_, i) => mask & (1 << i));
          const parts = getReadiness(state, { drillAdded, drillsDone, coachSignOff })!;
          const expected = base + (drillAdded ? readinessRules.yorkerDrill : 0) + drillsDone.length * readinessRules.drillDone + (coachSignOff ? readinessRules.coachSignOff : 0);
          assert.equal(parts[0] + parts[1] + parts[2] + parts[3], expected);
          assert.ok(expected <= 100 && parts.every(Number.isInteger));
        }
      }
    }
  }
});

test("the quiz has one fair question for each cue", () => {
  for (const side of ["first", "chase"] as const) {
    for (const end of ["kumble", "dravid"] as const) {
      const quiz = getQuiz(side, end);
      assert.deepEqual(quiz.map((item) => item.cue), getCues(side, end).map((cue) => cue.text));
      for (const { question, options, answer, id, cue } of quiz) {
        assert.ok(question && options.length === 3 && new Set(options).size === 3 && options[answer], id);
        // The last word of the right answer is in the cue.
        const key = id === "short-side" ? options[answer].split(" ")[0] : options[answer].split(" ").at(-1)!;
        assert.ok(cue.toLowerCase().includes(key.toLowerCase()), `${id}: ${key}`);
      }
    }
  }
});

test("a fully ticked Night reaches match ready", () => {
  const parts = getReadiness("night", { drillAdded: true, drillsDone: drills.map((drill) => drill.id), coachSignOff: true })!;
  assert.equal(getScore(parts), 100);
  assert.equal(getReadinessStage(100), "Match ready");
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
