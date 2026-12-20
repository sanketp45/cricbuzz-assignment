"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { focusOnDark } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { chapters, getChapterIndex, storyHref } from "@/lib/story";

/** Phone only: one line above Raju's app. It scrolls away with the page, and the notes open on their own page. */
export function StoryBar() {
  const { homeHref } = useProto();
  const path = usePathname();
  if (path === "/" || path.startsWith("/story")) return null;
  const current = getChapterIndex(homeHref);
  const next = current + 1;
  const link = `flex min-h-11 items-center rounded-lg px-2 ${focusOnDark}`;
  return (
    <nav aria-label="Story" className="flex w-full shrink-0 items-center justify-between bg-story-card px-2 text-inverse md:mb-4 md:w-[391px] md:rounded-xl lg:hidden">
      <Link href={storyHref(current)} className={`text-body ${link}`}>Step {current + 1} of {chapters.length} · {chapters[current].title}</Link>
      {next < chapters.length
        ? <Link href={storyHref(next)} className={`text-body-bold ${link}`}>Next step</Link>
        : <Link href="/" className={`text-body-bold ${link}`}>The story</Link>}
    </nav>
  );
}
