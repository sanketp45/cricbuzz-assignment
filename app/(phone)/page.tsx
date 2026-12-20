import type { Metadata } from "next";
import { Cover } from "@/components/story/Cover";
import { storyTitle } from "@/lib/story";
import { FirstScreen } from "./FirstScreen";

export const metadata: Metadata = { title: storyTitle };

/** The link always opens here: the first screen under a dark overlay with one button, and on a laptop the journey beside it. */
export default function StartPage() {
  return <Cover><FirstScreen /></Cover>;
}
