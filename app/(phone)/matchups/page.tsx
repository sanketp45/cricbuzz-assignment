import type { Metadata } from "next";
import { Matchups } from "./Matchups";

export const metadata: Metadata = { title: "Matchups" };

export default function MatchupsPage() {
  return <Matchups />;
}
