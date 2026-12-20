import type { Metadata } from "next";
import { Cover } from "@/components/story/Cover";
import { storyTitle } from "@/lib/story";

export const metadata: Metadata = { title: storyTitle };

/** The link always opens here: a black phone with one button, and on a laptop the journey beside it. */
export default function StartPage() {
  return <Cover />;
}
