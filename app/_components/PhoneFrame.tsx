import { Suspense } from "react";
import { StoryBar } from "@/components/story/StoryBar";
import { StoryPanel } from "@/components/story/StoryPanel";

/**
 * Full-width screen on mobile. From the md breakpoint up, a 375 wide phone, as
 * tall as the window allows up to 812. On a laptop it stays in the centre, with
 * the story on its left; on smaller screens the story is one line above. Contain-layout keeps `fixed` children
 * (bottom bars, sheets) inside the frame.
 */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col print:hidden md:items-center md:justify-center md:bg-story md:p-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-10 lg:px-6">
      {/* The path is only known in the browser on some pages. */}
      <Suspense><StoryPanel /></Suspense>
      <Suspense fallback={<div className="h-11 bg-story-card lg:hidden" />}><StoryBar /></Suspense>
      <div className="flex flex-1 flex-col md:h-[812px] md:w-[375px] md:flex-none md:overflow-hidden md:rounded-3xl md:bg-story-card md:shadow-xl md:ring-8 md:ring-(--color-bg-story-card) md:contain-layout lg:h-[min(812px,calc(100dvh-64px))] lg:col-start-2 lg:row-start-1 lg:min-h-[560px]">
        <div
          data-phone-scroll
          className="flex flex-1 flex-col overflow-x-clip md:min-h-0 md:overflow-x-hidden md:overflow-y-auto"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
