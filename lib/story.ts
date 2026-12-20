import type { ProtoState } from "./proto-store.tsx";
import { drills, getShareText, type HomeState } from "./raju-data.ts";

/** The story around the prototype: the five chapter notes from the Figma file. It sits outside the phone, never in Raju's app. */
export interface Chapter {
  state: HomeState;
  /** One word for the step, and when and where it happens. */
  step: string;
  when: string;
  moment: string;
  title: string;
  why: string;
  /** The reason in two short lines, for the slim panel beside the phone. */
  short: string;
  job: string;
  app: string;
  movesOn: string;
  /** What a visitor can tap in this step. */
  tryThis: string;
}

export const storyTitle = "Match prep, as a journey";
export const storyIdea = "The closer the match, the less Raju should read. Each day has one job, and the app shows only what helps with that job.";

export const chapters: Chapter[] = [
  {
    state: "hotel", step: "Study", when: "Thu, hotel", moment: "Thursday 3:00 PM, hotel", title: "Study day",
    short: "Two days away, so there is time to go deep. He studies the biggest threat first and saves what matters.",
    why: "The match is two days away, so there is time to go deep. This is the only day we show full stats, charts and clips. He starts with the biggest threat and works down, so even a short session is time well spent. Everything useful can be saved, so he never has to study it twice.",
    job: "Learn who can hurt him, and where the ground helps him.",
    app: "Ranks players by threat, then turns each page into a 3 step plan.",
    movesOn: "His cues and one drill are saved for later.",
    tryThis: "Open R Mehta and add the yorker drill. Go back to Home and watch the score rise.",
  },
  {
    state: "nets", step: "Train", when: "Fri, nets", moment: "Friday 1:00 PM, nets", title: "Training day",
    short: "Reading is over, so the app becomes a short checklist. Every drill comes from a threat he studied.",
    why: "Reading is over. Raju is on his feet with a bat in hand, so the app becomes a short checklist. Every drill comes from a threat he studied the day before, so nets have a clear purpose. The score moves with each tick, and the coach has the final say.",
    job: "Turn yesterday’s plan into practice.",
    app: "Shows only the drills that fix the threats he studied.",
    movesOn: "The drills are ticked and the coach has signed off.",
    tryThis: "Tick the drills left, then Coach sign off. The score moves each time.",
  },
  {
    state: "night", step: "Recall", when: "Fri night, hotel", moment: "Friday 9:50 PM, hotel", title: "Night before",
    short: "Nothing new tonight. Two days of study become 5 cues and a short quiz, so he remembers them.",
    why: "Nothing new tonight. New facts before sleep add doubt, so two days of study become 5 cues and a short quiz. The quiz puts him in real match moments, because answering helps him remember more than rereading does. If he gets one wrong, he sees only that cue again.",
    job: "Recall the plan, then switch off.",
    app: "Asks about tactics and tells, so he has to remember, not just read.",
    movesOn: "He has shared his cues and can answer without looking. Then he sleeps.",
    tryThis: "Open the match day card, tap Quiz me, then Share with analyst.",
  },
  {
    state: "bus", step: "Play", when: "Sat, bus", moment: "Saturday 4:52 PM, team bus", title: "Match day",
    short: "Phones are handed in at the stadium, so this is the last look. The whole plan is on one screen.",
    why: "Phones are handed in at the stadium, so the bus is the last look. He should not have to search or tap through pages. The cues use the same words he saw the night before, so nothing feels new. Both innings are ready, because the toss can change the plan.",
    job: "Read the plan once and stay calm.",
    app: "Puts the whole card on Home, with a countdown.",
    movesOn: "The phone is handed in. The analyst has his plan on paper.",
    tryThis: "Switch to If we chase, then scroll down to see that his analyst has the plan.",
  },
  {
    state: "after", step: "Review", when: "Sat night", moment: "Saturday night", title: "After the match",
    short: "The match is fresh in his mind. He rates each cue, and what did not work starts the next plan.",
    why: "The match is fresh in his mind, so this is the best time to learn. We ask if the plan worked, not only how many he scored. He rates each cue in one tap while the details are still clear. What did not work becomes the starting point for the next match.",
    job: "Say what worked and what did not.",
    app: "Puts the result next to each cue he prepared.",
    movesOn: "His notes are saved for the next match.",
    tryThis: "Rate the cues, then tap Save for next match.",
  },
];

export const chapterHref = (index: number) => `/home?state=${chapters[index].state}`;
export const storyHref = (index: number) => `/story/${chapters[index].step.toLowerCase()}`;

/** The chapter Home is in. Detours such as a player page stay in the same chapter. */
export function getChapterIndex(homeHref: string) {
  const state = new URLSearchParams(homeHref.split("?")[1]).get("state");
  return Math.max(0, chapters.findIndex((chapter) => chapter.state === state));
}

/**
 * What Raju has already done when a chapter opens, so a visitor can jump to any step.
 * Going forward keeps the visitor's own taps. Going back starts that chapter fresh.
 */
export function enterChapter(index: number, now: ProtoState, initial: ProtoState): Partial<ProtoState> {
  const from = index > getChapterIndex(now.homeHref) ? now : { ...initial, overRun: now.overRun + 1 };
  // Home itself records where it is, once it is on screen.
  const next = { ...from, homeHref: now.homeHref };
  const tick = (ids: string[]) => [...new Set([...next.drillsDone, ...ids])];
  if (index >= 1) {
    Object.assign(next, { drillsAdded: drills.filter(({ from }) => from).map(({ id }) => id), justAdded: [], drillsDone: tick([drills[0].id]) });
    if (!next.watchForAdded.includes("mehta")) next.watchForAdded = [...next.watchForAdded, "mehta"];
  }
  if (index >= 2) Object.assign(next, { drillsDone: tick(drills.map(({ id }) => id)), coachSignOff: true });
  if (index >= 3) Object.assign(next, { quizDone: true, shared: { text: getShareText(next.end, next.watchForAdded), at: "Fri 9:55 PM" } });
  return next;
}
