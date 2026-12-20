import assert from "node:assert/strict";
import { test } from "node:test";
import type { ProtoState } from "./proto-store.tsx";
import { getReadiness, getShareText } from "./raju-data.ts";
import { chapterHref, chapters, enterChapter, getChapterIndex } from "./story.ts";

const initial: ProtoState = {
  drillsAdded: [], justAdded: [], scenariosDone: [], drillsDone: [], watchForAdded: [], coachSignOff: false, quizDone: false,
  shared: null, cueFeedback: {}, matchNote: "", reviewSaved: false, end: "kumble", side: "first", overRun: 0, homeHref: chapterHref(0),
};
const jump = (index: number, now = initial) => ({ ...now, ...enterChapter(index, now, initial) });

test("each step opens with the readiness shown in the Figma file", () => {
  const scores = [0, 1, 2].map((i) => getReadiness(chapters[i].state, jump(i))!.reduce((a, b) => a + b, 0));
  assert.deepEqual(scores, [25, 57, 85]);
});

test("jumping to the bus shows the cues as shared, with every cue he saved", () => {
  const bus = jump(3, { ...initial, watchForAdded: ["rao"] });
  assert.deepEqual(bus.watchForAdded, ["rao", "mehta"]);
  assert.equal(bus.shared?.text, getShareText(bus.end, bus.watchForAdded));
});

test("going forward keeps the visitor's taps, going back starts that step fresh", () => {
  const night = { ...jump(2), homeHref: chapterHref(2), matchNote: "mine" };
  assert.equal(jump(3, night).matchNote, "mine");
  const back = jump(1, night);
  assert.deepEqual([back.matchNote, back.coachSignOff, back.drillsDone], ["", false, ["yorker"]]);
});

test("every stage of Home has a chapter", () => {
  chapters.forEach((_, i) => assert.equal(getChapterIndex(chapterHref(i)), i));
});
