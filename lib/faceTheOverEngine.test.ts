import assert from "node:assert/strict";
import { test } from "node:test";
import { raoZones, SCENARIO_KEYS, scenarios, zoneShares, type ScenarioKey } from "./faceTheOver.ts";
import { bestCall, expected, goalLine, reduceOver, resolve, risk, scoreLine, startOver, summarise } from "./faceTheOverEngine.ts";

const chase = scenarios["bat-chase"];
const first = chase.balls[0];
const pickOf = (key: ScenarioKey, ball: number, id: string) => scenarios[key].balls[ball].book.intents.find((i) => i.id === id)!;
const bat = (id: string) => pickOf("bat-chase", 0, id);
const total = (list: number[]) => list.reduce((a, b) => a + b, 0);
function play(key: ScenarioKey, ids: string[]) {
  let state = startOver(key);
  for (const intent of ids) {
    state = reduceOver(state, { type: "pick", intent });
    if (state.over) break;
    state = reduceOver(state, { type: "next" });
  }
  return state;
}

test("expected: p x runs x (1 minus out), to 1 decimal", () => {
  assert.equal(expected(first, bat("defend")), 0);
  assert.equal(expected(first, bat("rotate")), 0.9); // .4275 + .24 + .184 + .097
  assert.equal(expected(first, bat("boundary")), 3.4); // 1.08 + .85 + .96 + .54
  assert.equal(expected(first, bat("digOut")), 1.2); // .864 + .235 + 0 + .095
});

test("risk: p x out, as a whole percentage", () => {
  assert.equal(risk(first, bat("defend")), 3);
  assert.equal(risk(first, bat("rotate")), 5);
  assert.equal(risk(first, bat("boundary")), 27);
  assert.equal(risk(first, bat("digOut")), 6);
});

test("bestCall: highest expected minus risk x 6", () => {
  assert.equal(bestCall(first).id, "boundary"); // 3.43 - 1.61 beats 1.19 - .35
  // Against a certain yorker the wicket is too dear.
  assert.equal(bestCall({ ...first, probs: [100, 0, 0, 0] }).id, "digOut");
});

test("bestCall: the bowler gets the safest ball for the conditions", () => {
  assert.equal(bestCall(scenarios["bowl-chase"].balls[0]).id, "wideYorker");
  assert.equal(bestCall(scenarios["bowl-first"].balls[0]).id, "slower");
});

test("resolve: only Boundary to a yorker is out, everything else scores", () => {
  assert.deepEqual(resolve(first, bat("boundary")), { delivery: 0, runs: 0, out: true });
  for (const ball of chase.balls) {
    for (const intent of ball.book.intents) {
      const out = intent.id === "boundary" && ball.actual === 0;
      assert.deepEqual(resolve(ball, intent), { delivery: ball.actual, runs: out ? 0 : intent.runs[ball.actual], out });
    }
  }
});

test("Boundary on ball 1 gives OUT and ends the over", () => {
  const picked = reduceOver(startOver("bat-chase"), { type: "pick", intent: "boundary" });
  assert.equal(picked.calls[0].out, true);
  assert.equal(picked.over, true);
  assert.equal(picked.phase, "result");
  assert.equal(reduceOver(picked, { type: "next" }).phase, "summary");
  assert.equal(goalLine(chase, picked.calls), "Short by 18");
  assert.equal(summarise(chase, picked.calls).result, "Out on ball 1");
});

test("pick locks the ball, next moves on, again starts over", () => {
  const picked = reduceOver(startOver("bat-chase"), { type: "pick", intent: "digOut" });
  assert.equal(reduceOver(picked, { type: "pick", intent: "boundary" }), picked);
  const second = reduceOver(picked, { type: "next" });
  assert.deepEqual([second.index, second.phase, second.calls.length], [1, "pick", 1]);
  assert.equal(reduceOver(second, { type: "next" }), second);
  assert.equal(reduceOver(second, { type: "pick", intent: "nope" }), second);
  assert.deepEqual(reduceOver(second, { type: "again" }), startOver("bat-chase"));
});

test("Dig out on all 6 balls gives 8 runs", () => {
  const state = play("bat-chase", Array(6).fill("digOut"));
  assert.equal(state.over, true);
  assert.equal(summarise(chase, state.calls).result, "8 runs of 18"); // 2 1 0 2 1 2
  assert.equal(goalLine(chase, state.calls), "Short by 10");
});

test("reaching the target ends the over early", () => {
  const state = play("bat-chase", ["digOut", "boundary", "boundary", "digOut", "boundary", "digOut"]);
  assert.equal(state.calls.length, 5);
  assert.equal(goalLine(chase, state.calls), "Won");
  assert.equal(scoreLine(chase, state.calls), "MUM 186 · BLR 189/5 after 19.5 overs");
  assert.equal(summarise(chase, state.calls).result, "Chase complete");
});

test("batting first shows par and a projected total", () => {
  const scenario = scenarios["bat-first"];
  assert.equal(goalLine(scenario, []), "Par 180");
  assert.match(scoreLine(scenario, []), /Projected 172$/);
  const state = play("bat-first", Array(6).fill("digOut"));
  assert.match(scoreLine(scenario, state.calls), /BLR 165\/5 after 20 overs · Projected 165$/);
});

test("bowling options match the context file for his usual mix", () => {
  const table = (key: ScenarioKey) => scenarios[key].balls[0].book.intents.map((i) => [expected(scenarios[key].balls[0], i), risk(scenarios[key].balls[0], i)]);
  assert.deepEqual(table("bowl-chase"), [[1.6, 8], [0.9, 6], [1.8, 10], [1.4, 7]]);
  assert.deepEqual(table("bowl-first")[2], [1, 12]);
});

test("bowling: a wicket ends it, a full over defends 12", () => {
  const scenario = scenarios["bowl-chase"];
  const wicket = play("bowl-chase", ["wideYorker", "slower"]);
  assert.equal(summarise(scenario, wicket.calls).result, "Rao out on ball 2");
  const full = play("bowl-chase", Array(6).fill("wideYorker"));
  assert.equal(full.calls.length, 6);
  assert.equal(goalLine(scenario, full.calls), "Won");
});

test("data adds up", () => {
  for (const key of SCENARIO_KEYS) {
    assert.equal(scenarios[key].balls.length, 6);
    for (const ball of scenarios[key].balls) assert.equal(total(ball.probs), 100);
  }
  assert.equal(total(zoneShares.flat()), 100);
  assert.equal(total(raoZones.zones.map((zone) => zone.share)), 100);
});
