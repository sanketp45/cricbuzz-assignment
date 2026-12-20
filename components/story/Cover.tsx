"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { focusOnDark, storyButton } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { chapterHref, storyHref } from "@/lib/story";
import { ConceptNote } from "./ConceptNote";
import { StepList } from "./StepList";

/** The dark overlay the prototype starts on, above the first screen. Start is the one thing to tap. */
export function Cover({ children }: { children: React.ReactNode }) {
  const { actions } = useProto();
  const router = useRouter();
  const [steps, setSteps] = useState(false);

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
      <main className="relative z-30 flex flex-1 flex-col bg-(--color-bg-start-scrim) p-8 text-center text-inverse backdrop-blur-[2px]">
        <div className="my-auto">
          <h1 className="text-display-story">Match prep</h1>
          <p className="mt-3 text-body-md">Raju plays Mumbai in two days. Help him get ready.</p>
          <Link href={storyHref(0)} onClick={start} className={`mt-8 w-full ${storyButton}`}>Start</Link>
          {/* On a laptop the steps are beside the phone. */}
          <div className="lg:hidden">
            <button type="button" aria-expanded={steps} onClick={() => setSteps(!steps)} className={`mt-2 min-h-11 rounded-lg px-3 text-body-medium underline underline-offset-4 ${focusOnDark}`}>{steps ? "Hide the 5 steps" : "See the 5 steps"}</button>
            {steps && <div className="mt-3 text-left"><StepList href={storyHref} /></div>}
          </div>
        </div>
        <div className="lg:hidden"><ConceptNote /></div>
      </main>
    </div>
  );
}
