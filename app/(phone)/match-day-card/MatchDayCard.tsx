import { MatchDaySections } from "@/components/raju/MatchDaySections";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { match } from "@/lib/raju-data";

export function MatchDayCard() {
  return (
    <Screen grey>
      <ScreenHeader title="Match day card" caption={`${match.home} vs ${match.away} · ${match.start}`} />
      <main className="space-y-3 p-3 pb-6"><MatchDaySections /></main>
    </Screen>
  );
}
