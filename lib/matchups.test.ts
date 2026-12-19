import assert from "node:assert/strict";
import { test } from "node:test";
import { raoShare } from "./faceTheOver.ts";
import { countShots, getSpikes, getZoneRuns, matchups, raoShots, type ShotFilter } from "./matchups.ts";
import { clips, players } from "./raju-data.ts";

test("every player has a matchup, one primary cue and real clips", () => {
  assert.deepEqual(Object.keys(matchups).sort(), players.map((p) => p.id).sort());
  for (const player of players) {
    assert.equal(player.watchFor.filter((cue) => cue.primary).length, 1, player.id);
    assert.equal(matchups[player.id].kind, player.matchup === "Faces" ? "bowler" : "batter");
    for (const id of [...matchups[player.id].clipIds, ...player.watchFor.flatMap((cue) => cue.clipId ?? [])]) assert.ok(clips.some((clip) => clip.id === id), id);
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
