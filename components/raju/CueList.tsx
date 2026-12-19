import type { Cue } from "@/lib/raju-data";

const groups = [{ tag: "Bat", title: "When you bat" }, { tag: "Bowl", title: "When you bowl" }] as const;

/** Cues split by batting and bowling. The numbers carry on from one group to the next. */
export function CueList({ cues, children }: { cues: Cue[]; /** Shown under each cue. */ children?: (cue: Cue) => React.ReactNode }) {
  return groups.map(({ tag, title }) => (
    <div key={tag}>
      <h3 className="mt-4 text-caption-semibold text-secondary">{title}</h3>
      <ol className="divide-y divide-(--color-border-divider)">
        {cues.map((cue, i) => cue.tag === tag && (
          <li key={cue.id} value={i + 1} className="flex gap-2 py-3">
            <span className="w-5 shrink-0 text-body-bold text-heading">{i + 1}</span>
            <div className="min-w-0 flex-1 text-body text-primary">{cue.text}{children?.(cue)}</div>
          </li>
        ))}
      </ol>
    </div>
  ));
}
