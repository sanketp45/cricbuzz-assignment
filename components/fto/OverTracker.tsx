import { whiteCard } from "@/components/raju/styles";
import { BALLS, type Scenario } from "@/lib/faceTheOver";
import { goalLine, scoreLine, type Call } from "@/lib/faceTheOverEngine";

/** Goal, live score and one dot per ball. A number is always runs, so the ball being played only gets an outline. */
export function OverTracker({ scenario, calls, over }: { scenario: Scenario; calls: Call[]; over: boolean }) {
  return (
    <section aria-label="Over so far" className={whiteCard}>
      <p aria-live="polite" className="text-display-score text-heading">{goalLine(scenario, calls)}</p>
      <div className="mt-1 text-caption text-secondary">{scoreLine(scenario, calls)}</div>
      <ol aria-label="Balls in this over" className="mt-3 flex gap-2">
        {Array.from({ length: BALLS }, (_, i) => {
          const call = calls[i];
          const current = i === calls.length && !over;
          const look = call?.out
            ? "bg-status-live text-inverse"
            : call
              ? "bg-muted text-primary"
              : current
                ? "border-2 border-(--color-bg-brand-strong)"
                : "border border-strong text-secondary";
          return (
            <li key={i} aria-current={current ? "step" : undefined} className={`flex size-8 items-center justify-center rounded-full text-body-bold ${look}`}>
              <span aria-hidden="true">{call ? (call.out ? "W" : call.runs) : ""}</span>
              <span className="sr-only">Ball {i + 1}: {call ? (call.out ? "wicket" : `${call.runs} runs`) : current ? "now" : "to come"}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
