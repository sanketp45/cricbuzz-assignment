import { raoShare, type Ball } from "@/lib/faceTheOver";
import { expected, risk, type Call } from "@/lib/faceTheOverEngine";

/** What came, what it cost, and whether the call was right. */
export function ResultStrip({ ball, call }: { ball: Ball; call: Call }) {
  const { mode, intents, deliveries } = ball.book;
  const batting = mode === "bat";
  const find = (id: string) => intents.find((intent) => intent.id === id)!;
  const chosen = find(call.intent);
  const right = call.intent === call.best;
  const name = deliveries[call.delivery].name;
  return (
    <section aria-label="Result" aria-live="polite" className={"flex min-h-20 items-center gap-4 rounded-xl bg-page px-4 py-2 shadow-xs motion-safe:animate-rise"}>
      <div className="w-16 shrink-0 text-center">
        <p className={`text-display-score ${call.out ? "text-status-live" : "text-heading"}`}>{call.out ? "OUT" : call.runs}</p>
        {!call.out && <p className="text-caption text-secondary">{call.runs === 1 ? "run" : "runs"}</p>}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-body-bold text-heading">{batting ? name : `Rao went ${name}, ${raoShare(call.delivery)}% of his runs`}</p>
        <p className="text-caption text-secondary">
          {chosen.name}: {expected(ball, chosen)} expected, {risk(ball, chosen)}% {batting ? "out risk" : "wicket"}
        </p>
        <p className="mt-1 text-body-semibold text-primary">
          {right ? batting && call.runs === 2 ? "Best call. You keep the strike." : "Best call." : `Better: ${find(call.best).name.toLowerCase()}.`}
        </p>
      </div>
    </section>
  );
}
