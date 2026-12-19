import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/raju/Icons";
import { IllustrativeLabel, SectionHeader } from "@/components/raju/Small";
import { focusRing, primaryButton, whiteCard } from "@/components/raju/styles";
import { getReadiness, readinessRules } from "@/lib/raju-data";

export const metadata: Metadata = { title: "Match prep prototype" };

const score = getReadiness("hotel", { drillAdded: false, drillsDone: [], coachSignOff: false })!.reduce((a, b) => a + b, 0);

const flow = [
  `Home, two days out. Readiness is ${score}.`,
  "Tap R Mehta in Top threats.",
  "Tap Face the over vs Mehta.",
  "Pick an intent, then Next ball, until the over ends.",
  "Tap Add yorker drill.",
  `Back to Home. Readiness rises to ${score + readinessRules.yorkerDrill}.`,
];

const screens = [
  { href: "/home?state=hotel", title: "Home, hotel", detail: "Two days out, deep study" },
  { href: "/home?state=bus", title: "Home, bus", detail: "Last look before phone hand in" },
  { href: "/matchups", title: "Matchups", detail: "Threat chart and every player" },
  { href: "/ground", title: "Ground", detail: "Boundaries by end, average scores" },
  { href: "/practice", title: "Practice", detail: "Drills that raise readiness" },
  { href: "/matchups/mehta", title: "Matchup detail, bowler", detail: "You vs R Mehta" },
  { href: "/matchups/rao", title: "Matchup detail, batter", detail: "You vs A Rao, wagon wheel and spike graph" },
  { href: "/face-the-over", title: "Face the over", detail: "Pick a scenario, then play 6 balls" },
  { href: "/clips", title: "Clips", detail: "Placeholder" },
  { href: "/match-day-card", title: "Match day card", detail: "5 cues a side, quiz and print" },
  { href: "/home?state=nets", title: "Home, nets", detail: "Placeholder with practice plan" },
  { href: "/home?state=night", title: "Home, night", detail: "Placeholder" },
  { href: "/home?state=after", title: "Home, after", detail: "Placeholder" },
  { href: "/lab", title: "Lab", detail: "Shared parts, versions, reset demo" },
];

export default function IndexPage() {
  return (
    <main className="flex-1 space-y-3 bg-section p-3">
      <header className={whiteCard}>
        <div className="mb-3 flex"><IllustrativeLabel /></div>
        <h1 className="text-h1 text-heading">Match prep</h1>
        <p className="mt-1 text-body text-secondary">
          A prototype built around the moments before a match. Phones are handed in at the stadium, so the team bus is the last look.
        </p>
      </header>
      <section className={whiteCard}>
        <SectionHeader title="Demo flow" />
        <ol className="mb-4 space-y-2">
          {flow.map((step, i) => (
            <li key={step} className="flex gap-3 text-body text-body-color"><span className="w-4 font-bold">{i + 1}</span><span className="flex-1">{step}</span></li>
          ))}
        </ol>
        <Link href="/home?state=hotel" className={primaryButton}>Start the demo</Link>
      </section>
      <section className={whiteCard}>
        <SectionHeader title="All screens" />
        <ul className="divide-y divide-(--color-border-divider) border-y border-divider">
          {screens.map((screen) => (
            <li key={screen.href}>
              <Link href={screen.href} className={`flex min-h-14 items-center gap-3 rounded-lg py-2 ${focusRing}`}>
                <span className="flex-1">
                  <span className="block text-body-semibold text-primary">{screen.title}</span>
                  <span className="block text-caption text-secondary">{screen.detail}</span>
                </span>
                <Icon name="chevron" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
