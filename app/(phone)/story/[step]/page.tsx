import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { chapters, storyTitle } from "@/lib/story";
import { ChapterCard } from "./ChapterCard";

type Props = { params: Promise<{ step: string }> };

const toSlug = (step: string) => step.toLowerCase();

export const metadata: Metadata = { title: storyTitle };
export const generateStaticParams = () => chapters.map(({ step }) => ({ step: toSlug(step) }));

/** Phone only: the full chapter note before the app moves to that moment. */
export default function StoryPage({ params }: Props) {
  return (
    <Suspense fallback={<main aria-busy="true" className="flex-1 bg-story-card" />}>
      <Step params={params} />
    </Suspense>
  );
}

async function Step({ params }: Props) {
  const { step } = await params;
  const index = chapters.findIndex((chapter) => toSlug(chapter.step) === step);
  if (index < 0) notFound();
  return <ChapterCard index={index} />;
}
