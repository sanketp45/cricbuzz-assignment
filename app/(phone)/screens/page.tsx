import { Avatar } from "@/components/raju/Avatar";
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/raju/Icons";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { SectionHeader } from "@/components/raju/Small";
import { focusRing, primaryButton, whiteCard } from "@/components/raju/styles";
import { photoCredits } from "@/lib/photo-credits";
import { getReadiness, readinessRules } from "@/lib/raju-data";

export const metadata: Metadata = { title: "All screens" };

const score = getReadiness("hotel", { drillsAdded: [], drillsDone: [], coachSignOff: false, quizDone: false })!.reduce((a, b) => a + b, 0);

const flow = [
  `Home, two days out. Readiness is ${score}.`,
  "Tap R Mehta in Top threats.",
  "Tap Add to match card, under Watch for.",
  "Tap Add yorker drill to practice plan.",
  `Back to Home. Readiness rises to ${score + readinessRules.studyToDrill}.`,
];

const screens = [
  { href: "/home?state=hotel", title: "Home, hotel", detail: "Two days out, deep study" },
  { href: "/home?state=bus", title: "Home, bus", detail: "Last look before phone hand in" },
  { href: "/matchups", title: "Matchups", detail: "Threat chart and every player" },
  { href: "/ground", title: "Ground", detail: "Boundaries by end, average scores" },
  { href: "/practice", title: "Practice", detail: "Drills that raise readiness" },
  { href: "/matchups/mehta", title: "Matchup detail, bowler", detail: "You vs R Mehta" },
  { href: "/matchups/rao", title: "Matchup detail, batter", detail: "You vs A Rao, wagon wheel and spike graph" },
  { href: "/clips", title: "Clips", detail: "Every player, pick one to see his clips" },
  { href: "/match-day-card", title: "Match day card", detail: "5 cues a side, quiz and share with analyst" },
  { href: "/home?state=nets", title: "Home, nets", detail: "Practice plan and what is left" },
  { href: "/home?state=night", title: "Home, night", detail: "Open the match day card, then sleep" },
  { href: "/home?state=after", title: "Home, after", detail: "How he played and which cues worked" },
  { href: "/lab", title: "Lab", detail: "Shared parts, versions, reset demo" },
];

export default function IndexPage() {
  return (
    <Screen grey>
    <ScreenHeader title="All screens" />
    <main className="flex-1 space-y-3 p-3">
      <header className={whiteCard}>
        <h2 className="text-h1 text-heading">Match prep</h2>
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
      <section id="photos" className={whiteCard}>
        <SectionHeader title="Photo credits" />
        <p className="text-body text-secondary">This is a concept, not an official Cricbuzz product. The names, stats and quotes are made up. The photos show real cricketers who are not part of it, and are only cropped.</p>
        <ul className="my-3 space-y-2">
          {photoCredits.map((photo) => (
            <li key={photo.id} className="flex items-center gap-3 text-caption text-secondary">
              <Avatar id={photo.id} className="size-8" />
              <span className="min-w-0 flex-1">
                <a href={photo.page} className={`rounded-sm text-link ${focusRing}`}>{photo.by}, Wikimedia Commons</a>
                {" · "}
                {photo.licenseHref ? <a href={photo.licenseHref} className={`rounded-sm text-link ${focusRing}`}>{photo.license}</a> : photo.license}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
    </Screen>
  );
}
