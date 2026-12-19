import type { Metadata } from "next";
import { MatchDayCard } from "./MatchDayCard";

export const metadata: Metadata = { title: "Match day card" };

export default function MatchDayCardPage() {
  return <MatchDayCard />;
}
