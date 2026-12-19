import Link from "next/link";
import { PracticePlan } from "@/components/raju/PracticePlan";
import { ReadinessRing } from "@/components/raju/ReadinessRing";
import { primaryButton, secondaryButton, whiteCard } from "@/components/raju/styles";
import { homeStates, type Readiness } from "@/lib/raju-data";

export function NetsHome({ readiness }: { readiness: Readiness }) {
  return (
    <>
      <section aria-label="Readiness" className={whiteCard}>
        <ReadinessRing parts={readiness} note={homeStates.nets.note} />
      </section>
      <section className={whiteCard}>
        <h2 className="text-h2 text-heading">Practice plan</h2>
        <PracticePlan />
      </section>
    </>
  );
}

export function NightHome({ readiness }: { readiness: Readiness }) {
  return (
    <>
      <section aria-label="Readiness" className={whiteCard}>
        <ReadinessRing parts={readiness} note={homeStates.night.note} />
      </section>
      <Link href="/match-day-card" className={primaryButton}>Open match day card</Link>
    </>
  );
}

export function AfterHome() {
  return (
    <section className={whiteCard}>
      <h2 className="text-h2 text-heading">Review while it is fresh</h2>
      <p className="mt-1 mb-4 text-body text-secondary">Look back at the matchup you prepared for.</p>
      <Link href="/matchups/mehta" className={secondaryButton}>Raju vs R Mehta</Link>
    </section>
  );
}
