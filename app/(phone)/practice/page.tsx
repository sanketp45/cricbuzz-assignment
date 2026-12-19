import type { Metadata } from "next";
import { AppHeader } from "@/components/raju/AppHeader";
import { BottomNav } from "@/components/raju/BottomNav";
import { PracticePlan, ReadinessNow } from "@/components/raju/PracticePlan";
import { Screen } from "@/components/raju/Screen";
import { IllustrativeLabel, SectionHeader } from "@/components/raju/Small";
import { whiteCard } from "@/components/raju/styles";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <Screen grey>
      <AppHeader title="Practice" />
      <main className="space-y-3 p-3">
        <section className={whiteCard}>
          <SectionHeader title="Practice plan" aside={<ReadinessNow />} />
          <PracticePlan />
        </section>
        <IllustrativeLabel />
      </main>
      <BottomNav current="Practice" />
    </Screen>
  );
}
