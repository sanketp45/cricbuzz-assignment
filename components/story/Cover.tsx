"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/raju/Icons";
import { focusOnDark, storyButton } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { chapterHref, chapters, storyHref, storyIdea, storyTitle } from "@/lib/story";

/** The journey in five steps. On a phone a step opens its note first. On a laptop the note is beside the app, so the app opens right away. */
export function Cover() {
  const { actions } = useProto();
  const router = useRouter();

  function open(event: React.MouseEvent, index: number) {
    if (event.metaKey || event.ctrlKey || !matchMedia("(min-width: 1024px)").matches) return;
    event.preventDefault();
    actions.enterChapter(index);
    router.push(chapterHref(index));
  }

  return (
    <main className="flex min-h-dvh flex-col bg-story-card p-5 text-inverse lg:items-center lg:justify-center lg:bg-story lg:p-12">
      <div className="lg:w-full lg:max-w-5xl">
        <h1 className="mt-6 text-display-score lg:mt-0 lg:text-display-story">{storyTitle}</h1>
        <p className="mt-3 max-w-2xl text-body-md lg:text-body-lg">{storyIdea}</p>
        <ol className="mt-6 divide-y divide-(--color-border-story) border-y border-story lg:mt-10 lg:grid lg:grid-cols-5 lg:gap-4 lg:divide-y-0 lg:border-0">
          {chapters.map((chapter, i) => (
            <li key={chapter.state}>
              <Link href={storyHref(i)} onClick={(event) => open(event, i)} className={`group flex min-h-16 items-center gap-3 rounded-lg lg:block lg:pb-2 ${focusOnDark}`}>
                {/* The bar gets shorter as the match gets closer: less to read. */}
                <span aria-hidden="true" className="hidden h-32 items-end lg:flex">
                  <span style={{ height: `${100 - i * 20}%` }} className="w-full rounded-lg bg-data-muted transition-colors group-hover:bg-page" />
                </span>
                <span aria-hidden="true" className="w-5 text-h2 lg:hidden">{i + 1}</span>
                <span className="flex-1 lg:mt-4 lg:block">
                  <span className="block text-body-md-medium lg:text-h2"><span aria-hidden="true" className="hidden lg:inline">{i + 1} </span>{chapter.title}</span>
                  <span className="block text-body">{chapter.moment}</span>
                </span>
                <Icon name="chevron" className="size-4 lg:hidden" />
              </Link>
            </li>
          ))}
        </ol>
        {/* Starts clean, whatever an earlier visit left behind. */}
        <Link href={storyHref(0)} onClick={(event) => { actions.resetDemo(); open(event, 0); }} className={`mt-6 w-full lg:mt-10 lg:w-fit ${storyButton}`}>Start with study day</Link>
        <p className="mt-6 text-caption">A concept with made up players and stats. <Link href="/screens#photos" className={`rounded-sm underline underline-offset-4 ${focusOnDark}`}>Photo credits</Link></p>
      </div>
    </main>
  );
}
