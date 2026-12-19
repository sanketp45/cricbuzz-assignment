import Link from "next/link";
import { PracticePlan } from "@/components/raju/PracticePlan";
import { ReadinessRing } from "@/components/raju/ReadinessRing";
import { primaryButton, whiteCard } from "@/components/raju/styles";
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
