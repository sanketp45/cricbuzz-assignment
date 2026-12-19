import type { Metadata } from "next";
import { Suspense } from "react";
import { Play } from "./Play";

export const metadata: Metadata = { title: "Face the over, play" };

export default function PlayPage() {
  return (
    <Suspense>
      <Play />
    </Suspense>
  );
}
