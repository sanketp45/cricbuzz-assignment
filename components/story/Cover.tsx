"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { storyButton } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { chapterHref, storyHref, storyIdea, storyTitle } from "@/lib/story";
import { ConceptNote } from "./ConceptNote";
import { StepList } from "./StepList";

/** The dark overlay the prototype starts on, above the first screen. A phone also gets the five steps here. On a laptop they are beside it, so only Start is left. */
export function Cover({ children }: { children: React.ReactNode }) {
  const { actions } = useProto();
  const router = useRouter();

  function start(event: React.MouseEvent) {
    // Starts clean, whatever an earlier visit left behind.
    actions.resetDemo();
    // A phone reads the note for the step first. On a laptop the note is beside the app.
    if (event.metaKey || event.ctrlKey || !matchMedia("(min-width: 1024px)").matches) return;
    event.preventDefault();
    router.push(chapterHref(0));
  }

  return (
    <div className="relative flex flex-1 flex-col">
      {children}
      <main className="relative z-30 flex flex-1 flex-col bg-(--color-bg-start-scrim) p-5 text-inverse backdrop-blur-xs lg:justify-center lg:p-8 lg:text-center lg:backdrop-blur-[2px]">
        <h1 className="mt-6 text-display-score lg:hidden">{storyTitle}</h1>
        <p className="mt-3 text-body-md lg:hidden">{storyIdea}</p>
        <div className="mt-6 lg:hidden"><StepList href={storyHref} /></div>
        <h2 className="hidden text-display-story lg:block">Match prep</h2>
        <p className="mt-3 hidden text-body-md lg:block">Raju plays Mumbai in two days. Help him get ready.</p>
        <Link href={storyHref(0)} onClick={start} className={`mt-6 w-full lg:mt-8 ${storyButton}`}>Start</Link>
        <div className="mt-6 lg:hidden"><ConceptNote /></div>
      </main>
    </div>
  );
}
