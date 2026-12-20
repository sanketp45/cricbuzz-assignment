"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { focusOnDark, storyButton, storyButtonQuiet } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { chapterHref, chapters, getChapterIndex, storyIdea, storyTitle } from "@/lib/story";
import { ConceptNote } from "./ConceptNote";
import { StepList } from "./StepList";

const panel = "hidden w-full max-w-80 lg:h-[min(812px,calc(100dvh-64px))] lg:min-h-[560px] justify-self-end text-inverse lg:col-start-1 lg:row-start-1";
const textButton = `flex min-h-11 shrink-0 items-center rounded-lg px-2 text-body-medium underline underline-offset-4 ${focusOnDark}`;

/** Laptop only: a slim guide left of the phone. Hiding it leaves just the prototype, and the phone does not move. */
export function StoryPanel() {
  const { homeHref, actions } = useProto();
  const [open, setOpen] = useState(true);
  if (usePathname() === "/") {
    return (
      <aside aria-label="The story" className={`${panel} lg:flex lg:flex-col lg:justify-center`}>
        <h1 className="text-display-score">{storyTitle}</h1>
        <p className="mt-3 text-body-md">{storyIdea}</p>
        <div className="my-5"><StepList href={chapterHref} onOpen={actions.enterChapter} /></div>
        <ConceptNote />
      </aside>
    );
  }
  const current = getChapterIndex(homeHref);
  const chapter = chapters[current];
  const last = current === chapters.length - 1;
  const next = last ? 0 : current + 1;
  return (
    <aside aria-label="The story" className={`${panel} lg:block`}>
      <div className="flex items-center justify-between gap-2">
        {open && <h1 className="text-h1">Raju’s match prep</h1>}
        {/* Stays in the same place, so one spot both hides and shows. */}
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`-mr-2 ml-auto ${textButton}`}>{open ? "Hide" : "Show story"}</button>
      </div>

      {open && (
        <>
          <nav aria-label="Steps" className="mt-3">
            <ol className="grid grid-cols-5 gap-2">
              {chapters.map(({ state, step, title }, i) => (
                <li key={state}>
                  <Link href={chapterHref(i)} onClick={() => actions.enterChapter(i)} aria-label={`Step ${i + 1}, ${title}`} aria-current={i === current ? "step" : undefined} className={`group block rounded-lg pb-1 ${focusOnDark}`}>
                    {/* The bar gets shorter as the match gets closer: less to read. */}
                    <span aria-hidden="true" className="flex h-8 items-end">
                      <span style={{ height: `${100 - i * 20}%` }} className={`w-full rounded-sm transition-colors ${i === current ? "bg-page" : "bg-story-bar group-hover:bg-data-muted"}`} />
                    </span>
                    <span className={`mt-1.5 block ${i === current ? "text-caption-bold" : "text-caption"}`}>{step}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>

          <section aria-live="polite" className="mt-4 rounded-xl bg-story-card p-4">
            <p className="text-caption">Step {current + 1} of {chapters.length} · {chapter.moment}</p>
            <h2 className="mt-1 text-h1">{chapter.title}</h2>
            <p className="mt-2 text-body">{chapter.short}</p>
            <p className="mt-3 border-t border-story pt-3 text-body"><strong className="font-bold">Try it:</strong> {chapter.tryThis}</p>
          </section>

          <div className="mt-3 flex gap-2">
            {current > 0 && <Link href={chapterHref(current - 1)} onClick={() => actions.enterChapter(current - 1)} className={storyButtonQuiet}>Back</Link>}
            <Link href={chapterHref(next)} onClick={() => actions.enterChapter(next)} className={`flex-1 ${storyButton}`}>{last ? "Start again" : "Next step"}</Link>
          </div>
          <div className="mt-1 -mx-2 flex justify-between">
            <Link href="/" className={textButton}>All steps</Link>
            <Link href="/screens" className={textButton}>All screens</Link>
          </div>
        </>
      )}
    </aside>
  );
}
