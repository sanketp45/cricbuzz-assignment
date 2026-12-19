"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/raju/Avatar";
import { CueList } from "@/components/raju/CueList";
import { Icon } from "@/components/raju/Icons";
import { Message } from "@/components/raju/Message";
import { FilterChips, SectionHeader, UnderlineTabs } from "@/components/raju/Small";
import { focusRing, primaryButton, whiteCard } from "@/components/raju/styles";
import { Toast } from "@/components/raju/Toast";
import { useShare } from "@/components/raju/useShare";
import { useProto } from "@/lib/proto-store";
import { getCues, getPlayer, match, season } from "@/lib/raju-data";
import { batting, bowling, cueRatings, feedback, getTotals } from "@/lib/review";

const bat = getTotals(batting);
const bowl = getTotals(bowling);
const views = [{ value: "bat", label: "Batting" }, { value: "bowl", label: "Bowling" }] as const;
const details = {
  bat: { rows: batting, stats: [["Runs", `${bat.runs} (${bat.balls})`], ["Strike rate", bat.strikeRate], ["Season", season.strikeRate]], out: "you got out" },
  bowl: { rows: bowling, stats: [["Figures", `${bowl.outs}/${bowl.runs}`], ["Economy", bowl.economy], ["Season", season.economy]], out: "you got the wicket" },
};

/** What happened, what the team said, and what you made of it. */
export function AfterHome() {
  const { end, cueFeedback, matchNote, actions } = useProto();
  const { share, message, setMessage } = useShare("Feedback copied. Paste it to your coach.");
  const [view, setView] = useState<"bat" | "bowl">("bat");
  const { rows, stats, out } = details[view];
  // Won by wickets, so this was the chase.
  const cues = getCues("chase", end);
  const rated = cues.filter((cue) => cueFeedback[cue.id]).length;
  const labelFor = (id: string) => cueRatings.find((item) => item.value === cueFeedback[id])?.label ?? "Not rated";

  function shareAll() {
    const lines = cues.map((cue, i) => `${i + 1}. ${cue.text} ${labelFor(cue.id)}.`);
    const note = matchNote.trim();
    share(`${match.home} vs ${match.away} · My feedback`, note ? [...lines, `Note: ${note}`] : lines);
  }

  return (
    <>
      <section aria-label="Your match" className={`${whiteCard} pb-1`}>
        <h2 className="text-h2 text-heading">Your match</h2>
        <UnderlineTabs label="Your match" options={views} value={view} onChange={setView} />
        <dl className="mt-4 grid grid-cols-3 divide-x divide-(--color-border-divider)">
          {stats.map(([label, value]) => (
            <div key={label} className="px-3 first:pl-0">
              <dt className="text-caption text-secondary">{label}</dt>
              <dd className="text-h1 text-heading">{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-3 divide-y divide-(--color-border-divider) border-t border-divider">
          {rows.map((row) => (
            <li key={row.id}>
              <Link href={`/matchups/${row.id}`} className={`flex items-center gap-3 rounded-lg py-3 ${focusRing}`}>
                <Avatar id={row.id} className="size-10" />
                <span className="min-w-0 flex-1">
                  <span className="block text-body-semibold text-primary">{getPlayer(row.id).name}</span>
                  <span className="block text-body text-secondary">{row.note}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-body-semibold text-primary">{row.runs} off {row.balls}</span>
                  {row.out && <span className="block text-caption text-secondary"><span aria-hidden="true">{view === "bat" ? "Out" : "Wicket"}</span><span className="sr-only">, {out}</span></span>}
                </span>
                <Icon name="chevron" className="size-4 text-secondary" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Team feedback" className={whiteCard}>
        <SectionHeader title="Team feedback" />
        <div className="space-y-4">{feedback.map((from) => <Message key={from.name} from={from} />)}</div>
      </section>

      <section aria-label="Your feedback" className={whiteCard}>
        <SectionHeader title="Did your cues work?" aside={`${rated} of ${cues.length} rated`} />
        <CueList cues={cues}>
          {(cue) => (
            <div className="mt-1">
              <FilterChips label={`How it went: ${cue.text}`} options={cueRatings} value={cueFeedback[cue.id]} onChange={(value) => actions.update({ cueFeedback: { ...cueFeedback, [cue.id]: value } })} />
            </div>
          )}
        </CueList>
        <label htmlFor="match-note" className="mt-3 block text-body-semibold text-primary">Anything to remember?</label>
        <textarea
          id="match-note"
          rows={3}
          maxLength={300}
          value={matchNote}
          onChange={(event) => actions.update({ matchNote: event.target.value })}
          placeholder="What you would do again, or change"
          className={`mt-2 mb-3 block w-full resize-none rounded-xl border border-strong bg-page px-3 py-2.5 text-body-md text-primary placeholder:text-secondary ${focusRing}`}
        />
        <button type="button" onClick={shareAll} disabled={!rated && !matchNote.trim()} className={`${primaryButton} disabled:bg-muted disabled:text-muted`}>Share with coach</button>
      </section>
      {message && <Toast message={message} onDone={() => setMessage(null)} />}
    </>
  );
}
