"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/raju/Avatar";
import { GroundSheet } from "@/components/raju/GroundSheet";
import { Icon } from "@/components/raju/Icons";
import { PitchMap } from "@/components/raju/PitchMap";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { ConfidenceBadge, SectionHeader, ThreatPill } from "@/components/raju/Small";
import { primaryButton, secondaryButton } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { clips, getMehtaPlan, getSwot, LEFT_ARM_SAMPLE, mehta, mehtaStats, rajuVsLeftArm, readinessRules } from "@/lib/raju-data";

export function MehtaMatchup() {
  const { end, yorkerDrillAdded, actions } = useProto();
  const [groundOpen, setGroundOpen] = useState(false);
  return (
    <Screen>
      <ScreenHeader title="Raju vs R Mehta" />
      <main className="space-y-8 px-4 py-5">
        <section>
          <div className="flex items-center gap-3">
            <Avatar id={mehta.id} className="size-12" />
            <p className="flex-1 text-body text-secondary">{mehta.role}</p>
            <ThreatPill threat={mehta.threat} />
          </div>
          <dl className="my-4 grid grid-cols-3 divide-x divide-(--color-border-default) border-y border-default py-3">
            {mehtaStats.map((stat) => (
              <div key={stat.label} className="px-3 first:pl-0">
                <dt className="text-caption text-secondary">{stat.label}</dt>
                <dd className="text-h1 text-heading">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <ConfidenceBadge>{LEFT_ARM_SAMPLE}</ConfidenceBadge>
          <p className="mt-2 text-caption text-secondary">{mehta.similar}</p>
        </section>

        <section>
          <SectionHeader title="Where he gets you out" />
          <PitchMap title="Raju vs left arm pace" data={rajuVsLeftArm} />
        </section>

        <section>
          <SectionHeader title="SWOT" />
          <dl className="grid grid-cols-2 gap-2">
            {getSwot(end).map((item) => (
              <div key={item.key} className={`rounded-xl p-3 ${item.key === "W" ? "border-2 border-status-live bg-page" : "border border-default bg-subtle"}`}>
                <dt className={`text-caption-semibold ${item.key === "W" ? "text-status-live" : "text-secondary"}`}>{item.title}</dt>
                <dd className="mt-1 text-body-semibold text-primary">{item.text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3"><ConfidenceBadge>{LEFT_ARM_SAMPLE}</ConfidenceBadge></div>
        </section>

        <section>
          <SectionHeader title="3 step plan" />
          <ol className="divide-y divide-(--color-border-divider)">
            {getMehtaPlan(end).map((step, i) => (
              <li key={step} className="flex gap-3 py-3 first:pt-0">
                <span className="w-4 text-body-bold text-heading">{i + 1}</span>
                <span className="flex-1 text-body text-body-color">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <SectionHeader title="Clips" aside="Placeholders" />
          <ul className="grid grid-cols-3 gap-2">
            {clips.map((clip) => (
              <li key={clip.title}>
                <div className="relative flex aspect-4/3 items-center justify-center rounded-lg bg-inverse text-inverse">
                  <Icon name="play" className="size-6" />
                  <span className="absolute right-1.5 bottom-1 text-caption">{clip.length}</span>
                </div>
                <p className="mt-1 text-caption-semibold text-primary">{clip.tag}</p>
                <p className="text-caption text-secondary">{clip.title}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-2">
          <button type="button" aria-pressed={yorkerDrillAdded} onClick={actions.addYorkerDrill} className={secondaryButton}>
            {yorkerDrillAdded ? <><Icon name="check" /> Added · Practice plan</> : `Add yorker drill to practice plan, +${readinessRules.yorkerDrill}`}
          </button>
          <button type="button" onClick={() => setGroundOpen(true)} className={secondaryButton}>Ground plan</button>
        </div>
      </main>
      <div className="sticky bottom-0 z-10 mt-auto border-t border-default bg-page p-4">
        <Link href="/face-the-over" onClick={actions.startMehtaOver} className={primaryButton}>Face the over vs Mehta</Link>
      </div>
      {groundOpen && <GroundSheet onClose={() => setGroundOpen(false)} />}
    </Screen>
  );
}
