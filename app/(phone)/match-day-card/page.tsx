import type { Metadata } from "next";
import { Suspense } from "react";
import { MatchDayCard } from "./MatchDayCard";

export const metadata: Metadata = { title: "Match day card" };

export default function MatchDayCardPage() {
  return (
    <Suspense>
      <MatchDayCard />
    </Suspense>
  );
}
