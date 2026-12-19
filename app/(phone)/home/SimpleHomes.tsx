import Link from "next/link";
import { PracticePlan } from "@/components/raju/PracticePlan";
import { ReadinessRing } from "@/components/raju/ReadinessRing";
import { primaryButton, secondaryButton, whiteCard } from "@/components/raju/styles";
import type { Readiness } from "@/lib/raju-data";

export function NetsHome({ readiness, note }: { readiness: Readiness; note: string }) {
  return (
    <>
      <section aria-label="Readiness" className={whiteCard}>
        <ReadinessRing parts={readiness} note={note} />
      </section>
      <section className={whiteCard}>
        <h2 className="text-h2 text-heading">Practice plan</h2>
        <PracticePlan />
      </section>
    </>
  );
}

export function NightHome({ readiness, note }: { readiness: Readiness; note: string }) {
  return (
    <>
      <section aria-label="Readiness" className={whiteCard}>
        <ReadinessRing parts={readiness} note={note} />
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
      <Link href="/matchups/mehta" className={secondaryButton}>You vs R Mehta</Link>
    </section>
  );
}
