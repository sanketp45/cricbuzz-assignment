import Link from "next/link";
import { PracticePlan } from "@/components/raju/PracticePlan";
import { ReadinessRing } from "@/components/raju/ReadinessRing";
import { focusRing, primaryButton, whiteCard } from "@/components/raju/styles";
import type { Readiness } from "@/lib/raju-data";

export function NetsHome({ readiness, note }: { readiness: Readiness; note: string }) {
  return (
    <>
      <section aria-label="Readiness" className={whiteCard}>
        <ReadinessRing parts={readiness} note={note} />
      </section>
      <section className={`${whiteCard} pt-1`}>
        <div className="flex items-center justify-between">
          <h2 className="text-h2 text-heading">Practice plan</h2>
          <Link href="/practice" className={`-mr-2 flex min-h-11 items-center rounded-lg px-2 text-body-medium text-link ${focusRing}`}>View all<span className="sr-only"> practice</span></Link>
        </div>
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
