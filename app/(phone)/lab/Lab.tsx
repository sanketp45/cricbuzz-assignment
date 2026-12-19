"use client";

import { useState } from "react";
import { CueList } from "@/components/raju/CueList";
import { DismissalGrid } from "@/components/raju/DismissalGrid";
import { FeedbackCard } from "@/components/raju/FeedbackCard";
import { GroundMap } from "@/components/raju/GroundMap";
import { MatchCard } from "@/components/raju/MatchCard";
import { PitchMap } from "@/components/raju/PitchMap";
import { ProbabilityBars } from "@/components/raju/ProbabilityBars";
import { ReadinessRing } from "@/components/raju/ReadinessRing";
import { ScoringZones } from "@/components/raju/ScoringZones";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { BallTracker, ConfidenceBadge, IllustrativeLabel, SectionHeader, SegmentedToggle, ThreatPill } from "@/components/raju/Small";
import { secondaryButton, whiteCard } from "@/components/raju/styles";
import { variantOptions, variants } from "@/components/raju/variants";
import { useProto } from "@/lib/proto-store";
import { getMehtaZones, likelyDeliveries, playOver, raoZones, scenarios } from "@/lib/faceTheOver";
import { getCues, getReadiness, LEFT_ARM_SAMPLE, rajuVsLeftArm, readinessRules } from "@/lib/raju-data";

const allZones = getMehtaZones({ delivery: "all", over: null, dew: false });
const demoScenario = scenarios["bat-chase"];
const demoResult = playOver("bat-chase", ["digOut", "digOut", "boundary"]);

/** Shows every version, or one at a time, and marks the one screens use. */
function Versions<T extends string>({ name, options, active, columns = false, render }: {
  name: string;
  options: readonly T[];
  active: T;
  columns?: boolean;
  render: (variant: T) => React.ReactNode;
}) {
  const [shown, setShown] = useState<T | "all">("all");
  const list = shown === "all" ? options : [shown];
  const title = (value: string) => value[0].toUpperCase() + value.slice(1);
  return (
    <>
      <SegmentedToggle
        label={`${name} version`}
        options={[{ value: "all" as T | "all", label: "All" }, ...options.map((value) => ({ value, label: title(value) }))]}
        value={shown}
        onChange={setShown}
      />
      {/* Side by side: swipe across to compare. */}
      <div tabIndex={columns ? 0 : undefined} aria-label={columns ? `${name} versions` : undefined} role={columns ? "group" : undefined} className={columns ? "relative -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2" : "mt-4"}>
        {list.map((value) => (
          <div key={value} className={list.length > 1 ? "w-76 shrink-0" : "w-full"}>
            <p className="mb-2 text-caption-semibold text-muted">{title(value)}{value === active && " · used in screens"}</p>
            {render(value)}
          </div>
        ))}
      </div>
    </>
  );
}

export function Lab() {
  const { end, yorkerDrillAdded, drillsDone, coachSignOff, actions } = useProto();
  const [boost, setBoost] = useState(false);
  const parts = getReadiness("hotel", { yorkerDrillAdded: boost, drillsDone: [], coachSignOff: false })!;
  const section = whiteCard;
  return (
    <Screen grey>
      <ScreenHeader title="Lab" backTo={{ href: "/", label: "Back to index" }} />
      <div className="space-y-3 p-3">
      <section className={section}>
        <p className="mb-3 text-body text-secondary">
          Every shared part. Change the version used in screens in components/raju/variants.ts.
        </p>
        <button type="button" onClick={actions.resetDemo} className={secondaryButton}>Reset demo</button>
        <p role="status" className="mt-2 text-caption text-secondary">
          Saved: drill {yorkerDrillAdded ? "added" : "not added"}, {drillsDone.length} drills done, coach {coachSignOff ? "signed off" : "not signed off"}.
        </p>
      </section>
      <section className={section}>
        <SectionHeader title="MatchCard" />
        <div className="-mx-4 space-y-3 bg-section p-4">
          <MatchCard state="hotel" />
          <MatchCard state="bus" />
          <MatchCard state="after" />
        </div>
      </section>
      <section className={section}>
        <SectionHeader title="ReadinessRing" />
        <Versions columns name="ReadinessRing" options={variantOptions.readinessRing} active={variants.readinessRing} render={(variant) => <ReadinessRing parts={parts} variant={variant} />} />
        <button type="button" onClick={() => setBoost(!boost)} className={`mt-4 ${secondaryButton}`}>
          {boost ? "Remove" : "Add"} yorker drill, {boost ? "minus" : "plus"} {readinessRules.yorkerDrill}
        </button>
      </section>
      <section className={section}>
        <SectionHeader title="ProbabilityBars" />
        <Versions columns name="ProbabilityBars" options={variantOptions.probabilityBars} active={variants.probabilityBars} render={(variant) => (
          <div className="space-y-3">
            {[undefined, "broadcast"].map((theme) => (
              <div key={theme ?? "light"} data-theme={theme} className="rounded-2xl border border-default bg-subtle p-4">
                <ProbabilityBars label="Likely deliveries" bars={likelyDeliveries} basis={allZones.subtitle} variant={variant} />
              </div>
            ))}
          </div>
        )} />
      </section>
      <section className={section}>
        <SectionHeader title="FeedbackCard" aside="Earlier versions, with chart" />
        <Versions columns name="FeedbackCard" options={variantOptions.feedbackCard} active={variants.feedbackCard} render={(variant) => (
          <div className="space-y-3">
            <FeedbackCard scenario={demoScenario} result={demoResult} variant={variant} />
            <div data-theme="broadcast"><FeedbackCard scenario={demoScenario} result={demoResult} variant={variant} /></div>
          </div>
        )} />
      </section>
      <section className={section}>
        <SectionHeader title="DismissalGrid" aside="Matchup page" />
        <DismissalGrid title="You vs left arm pace" data={rajuVsLeftArm} />
      </section>
      <section className={section}>
        <SectionHeader title="PitchMap" aside="Mini and large" />
        <div data-theme="broadcast" className="space-y-4 rounded-xl bg-subtle p-4">
          <PitchMap size="mini" cells={allZones.cells} />
          <PitchMap size="large" cells={allZones.cells} />
        </div>
      </section>
      <section className={section}>
        <SectionHeader title="GroundMap" />
        <GroundMap end={end} onEndChange={(next) => actions.update({ end: next })} />
      </section>
      <section className={section}>
        <SectionHeader title="ScoringZones" aside="Bowl mode" />
        <ScoringZones title="Where A Rao scores" data={raoZones} />
      </section>
      <section className={section}>
        <SectionHeader title="Small parts" aside="SectionHeader" />
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2"><ThreatPill threat="high" /><ThreatPill threat="medium" /><ThreatPill threat="low" /></div>
          <ConfidenceBadge>{LEFT_ARM_SAMPLE}</ConfidenceBadge>
          <div><IllustrativeLabel /></div>
          <BallTracker balls={demoResult.balls} />
          <CueList cues={getCues("first", end)} />
        </div>
      </section>
      </div>
    </Screen>
  );
}
