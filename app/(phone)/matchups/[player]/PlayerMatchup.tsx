"use client";

import Link from "next/link";
import { useRef } from "react";
import { playHref } from "@/components/fto/ScenarioPicker";
import { Avatar } from "@/components/raju/Avatar";
import { ClipRow } from "@/components/raju/ClipRow";
import { DismissalGrid } from "@/components/raju/DismissalGrid";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { ShotMap } from "@/components/raju/ShotMap";
import { SectionHeader, SourceNote, ThreatPill } from "@/components/raju/Small";
import { primaryButton, secondaryButtonSmall, whiteCard } from "@/components/raju/styles";
import { Toast, useToast } from "@/components/raju/Toast";
import { WatchFor } from "@/components/raju/WatchFor";
import { matchups } from "@/lib/matchups";
import { useProto } from "@/lib/proto-store";
import { getDrillToast, getPlayer, notInPlan, PHOTO_CREDIT } from "@/lib/raju-data";

/** Players with a Face the over scenario, a small extra in his top card. */
const practice: Record<string, { mode: "bat" | "bowl"; label: string }> = {
  mehta: { mode: "bat", label: "Face the over vs Mehta" },
  rao: { mode: "bowl", label: "Bowl the over to Rao" },
};

export function PlayerMatchup({ id }: { id: string }) {
  const { end, drillsAdded, actions } = useProto();
  const player = getPlayer(id);
  const matchup = matchups[id];
  const over = practice[id];
  /** The drill this page can still add. Once added, the button goes and a toast says so. */
  const open = notInPlan(drillsAdded).find(({ from }) => from === id);
  const [toast, setToast] = useToast();
  const page = useRef<HTMLElement>(null);

  function addDrill() {
    if (!open) return;
    actions.addDrill(open.id);
    setToast(getDrillToast([open.id]));
    // The button is about to go, so keyboard focus moves to the page.
    page.current?.focus({ preventScroll: true });
  }

  return (
    <Screen grey>
      <ScreenHeader title={`You vs ${player.name}`} parent="/matchups" />
      <main ref={page} tabIndex={-1} className="space-y-3 p-3 outline-none">
        <SourceNote className="text-right text-muted">{matchup.note}</SourceNote>
        <section className={whiteCard}>
          <div className="flex items-center gap-3">
            <Avatar id={id} className="size-12" />
            <div className="min-w-0 flex-1">
              <h2 className="text-h2 text-heading">{player.name}</h2>
              <p className="text-body text-secondary">{player.role}</p>
            </div>
            <ThreatPill threat={player.threat} />
          </div>
          <dl className="mt-4 grid grid-cols-3 divide-x divide-(--color-border-default) border-t border-default pt-4">
            {matchup.stats.map((stat) => (
              <div key={stat.label} className="px-3 first:pl-0">
                <dt className="text-caption text-secondary">{stat.label}</dt>
                <dd className="text-h1 text-heading">{stat.value}</dd>
              </div>
            ))}
          </dl>
          {over && (
            <Link href={playHref(over.mode, "chase", end)} onClick={actions.newOver} className={`mt-4 ${secondaryButtonSmall}`}>{over.label}</Link>
          )}
        </section>

        {matchup.kind === "bowler" ? (
          <section className={whiteCard}>
            <SectionHeader title="Where he can get you out" />
            <DismissalGrid title={`You vs bowlers like ${player.name}`} data={matchup.grid} showBasis={false} />
          </section>
        ) : (
          <section aria-label="Where he scores" className={whiteCard}>
            <h2 className="text-h2 text-heading">Where he scores</h2>
            <ShotMap name={player.name} data={matchup.shots} />
          </section>
        )}

        <section className={whiteCard}>
          <SectionHeader title="SWOT" />
          <dl className="grid grid-cols-2 gap-2">
            {matchup.swot(end).map((item) => (
              <div key={item.key} className={`rounded-xl p-3 ${item.key === "W" ? "border-2 border-status-live bg-page" : "border border-default bg-subtle"}`}>
                <dt className={`text-caption-semibold ${item.key === "W" ? "text-status-live" : "text-secondary"}`}>{item.title}</dt>
                <dd className="mt-1 text-body-semibold text-primary">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <WatchFor player={player} onAdded={setToast} />

        <section className={whiteCard}>
          <SectionHeader title="3 step plan" />
          <ol className="divide-y divide-(--color-border-divider)">
            {matchup.plan(end).map((step, i) => (
              <li key={step} className="flex gap-3 py-3 first:pt-0">
                <span className="w-4 text-body-bold text-heading">{i + 1}</span>
                <span className="flex-1 text-body text-body-color">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className={whiteCard}>
          <SectionHeader title="Clips" aside={PHOTO_CREDIT} />
          <ClipRow ids={matchup.clipIds} />
        </section>
      </main>
      {open && (
        <div className="sticky bottom-0 z-10 mt-auto border-t border-default bg-page p-4">
          <button type="button" onClick={addDrill} className={primaryButton}>Add {open.short} to practice plan</button>
        </div>
      )}
      {toast && <Toast key={toast} above={open ? "actionBar" : "nothing"} message={toast} onDone={() => setToast(null)} />}
    </Screen>
  );
}
