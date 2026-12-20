"use client";

import Link from "next/link";
import { useEffect } from "react";
import { scrollToTop } from "@/components/raju/Screen";
import { storyButton, storyButtonQuiet } from "@/components/raju/styles";
import { ChapterNote } from "@/components/story/ChapterNote";
import { useProto } from "@/lib/proto-store";
import { chapterHref, chapters, getChapterIndex } from "@/lib/story";

export function ChapterCard({ index }: { index: number }) {
  const { homeHref, actions } = useProto();
  useEffect(scrollToTop, []);
  return (
    <main className="flex flex-1 flex-col bg-story-card p-5 text-inverse">
      <div className="my-auto py-4"><ChapterNote chapter={chapters[index]} index={index} total={chapters.length} /></div>
      <div className="space-y-2">
        {/* Reading the note again must not undo what the visitor has tapped in this step. */}
        <Link href={chapterHref(index)} onClick={() => { if (index !== getChapterIndex(homeHref)) actions.enterChapter(index); }} className={`w-full ${storyButton}`}>Open the app</Link>
        <Link href="/" className={`w-full ${storyButtonQuiet}`}>All steps</Link>
      </div>
    </main>
  );
}
