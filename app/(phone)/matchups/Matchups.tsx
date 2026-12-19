import { AppHeader } from "@/components/raju/AppHeader";
import { BottomNav } from "@/components/raju/BottomNav";
import { PlayerList } from "@/components/raju/PlayerList";
import { Screen } from "@/components/raju/Screen";
import { IllustrativeLabel, SectionHeader } from "@/components/raju/Small";
import { whiteCard } from "@/components/raju/styles";
import { ThreatScatter } from "@/components/raju/ThreatScatter";
import { players } from "@/lib/raju-data";

export function Matchups() {
  return (
    <Screen grey>
      <AppHeader title="Matchups" />
      <main className="space-y-3 p-3">
        <section className={whiteCard}>
          <SectionHeader title="Who to prepare for" />
          <ThreatScatter />
        </section>
        <section className={whiteCard}>
          <h2 className="text-h2 text-heading">When you bat</h2>
          <PlayerList players={players.filter((p) => p.matchup === "Faces")} />
        </section>
        <section className={whiteCard}>
          <h2 className="text-h2 text-heading">When you bowl</h2>
          <PlayerList players={players.filter((p) => p.matchup === "Bowls to")} />
        </section>
        <IllustrativeLabel />
      </main>
      <BottomNav current="Matchups" />
    </Screen>
  );
}
