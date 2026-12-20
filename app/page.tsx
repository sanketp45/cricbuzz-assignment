import type { Metadata } from "next";
import { Cover } from "@/components/story/Cover";
import { storyTitle } from "@/lib/story";

export const metadata: Metadata = { title: storyTitle };

/** The link always opens here: the journey first, then the app. It has no phone frame. */
export default function StartPage() {
  return <Cover />;
}
