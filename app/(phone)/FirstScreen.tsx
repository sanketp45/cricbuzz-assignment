import { AppHeader } from "@/components/raju/AppHeader";
import { BottomNav } from "@/components/raju/BottomNav";
import { MatchCard } from "@/components/raju/MatchCard";
import { getReadiness, getReadinessNote, type Progress } from "@/lib/raju-data";
import { HotelHome } from "./home/HotelHome";

const fresh: Progress = { drillsAdded: [], drillsDone: [], coachSignOff: false, quizDone: false };

/** Home on study day, as it looks after Start. Only a picture here: nothing in it can be tapped or read out. */
export function FirstScreen() {
  return (
    <div inert aria-hidden="true" className="absolute inset-0 flex flex-col overflow-hidden bg-section text-primary">
      <AppHeader title="Match prep" />
      <div className="min-h-0 flex-1 space-y-3 overflow-hidden p-3">
        <MatchCard state="hotel" />
        <HotelHome readiness={getReadiness("hotel", fresh)!} note={getReadinessNote("hotel", fresh)} />
      </div>
      <BottomNav current="Home" />
    </div>
  );
}
