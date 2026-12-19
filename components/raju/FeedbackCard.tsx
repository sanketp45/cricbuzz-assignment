import type { OverResult, Scenario } from "@/lib/raju-data";
import { ConfidenceBadge } from "./Small";
import { variants, type FeedbackVariant } from "./variants";

const format = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1));

function OverChart({ scenario, series, height }: { scenario: Scenario; series: number[]; height: number }) {
  const { title, reference, referenceLabel } = scenario.chart;
  const low = Math.min(...series, reference);
  const high = Math.max(...series, reference);
  const span = high - low || 1;
  const x = (i: number) => 8 + (i / 6) * 250;
  const y = (value: number) => 10 + (1 - (value - low) / span) * (height - 20);
  const last = series.length - 1;
  return (
    <figure>
      <figcaption className="mb-1 flex justify-between gap-2 text-caption text-secondary">
        <span>{title} by ball</span>
        <span>Dashed line: {referenceLabel.toLowerCase()} {format(reference)}</span>
      </figcaption>
      <svg role="img" aria-label={`${title}: ${series.map((v, i) => `${i ? `ball ${i}` : "start"} ${format(v)}`).join(", ")}`} viewBox={`0 0 300 ${height}`} className="block w-full">
        <line x1="8" x2="258" y1={y(reference)} y2={y(reference)} stroke="var(--color-text-secondary)" strokeDasharray="3 4" />
        <polyline points={series.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke="var(--color-bg-brand)" strokeWidth="2" strokeLinejoin="round" />
        {series.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={i === last ? 5 : 3} fill="var(--color-bg-brand)" stroke="var(--color-bg-subtle)" strokeWidth="2">
            <title>{`${i ? `Ball ${i}` : "Start"}: ${format(v)}`}</title>
          </circle>
        ))}
        <text x={x(last) + 9} y={y(series[last]) + 4} className="fill-(--color-text-primary) text-caption-bold">{format(series[last])}</text>
      </svg>
    </figure>
  );
}

/** Feedback for the last ball played in `result`. */
export function FeedbackCard({ scenario, result, variant = variants.feedbackCard }: {
  scenario: Scenario;
  result: OverResult;
  variant?: FeedbackVariant;
}) {
  const ball = result.balls[result.balls.length - 1];
  if (!ball) return null;
  const { option, outcome, revealed } = ball;
  const batting = scenario.key.startsWith("bat");
  const wicketWord = batting ? "out" : "wicket";
  const badge = (
    <span className={`flex shrink-0 items-center justify-center rounded-xl text-display-score ${outcome.out ? "bg-status-live text-inverse" : "bg-muted text-primary"} ${variant === "compact" ? "size-12" : "size-16"}`}>
      <span aria-hidden="true">{outcome.out ? "W" : outcome.runs}</span>
      <span className="sr-only">{outcome.out ? "Wicket." : `${outcome.runs} runs.`}</span>
    </span>
  );
  const heading = (
    <div className="min-w-0 flex-1">
      <p className="text-caption text-secondary">Ball {result.balls.length} · You chose {option.name}</p>
      <p className="text-h2 text-heading">{revealed}</p>
      <p className="text-body text-primary">{outcome.text}</p>
    </div>
  );

  if (variant === "compact") {
    return (
      <div className="rounded-2xl border border-default bg-subtle p-3">
        <div className="flex items-start gap-3">{badge}{heading}</div>
        <p className="mt-2 text-caption text-secondary">Expected {option.runs} runs · {option.wicket}% {wicketWord}</p>
        <div className="my-2"><OverChart scenario={scenario} series={result.series} height={44} /></div>
        <ConfidenceBadge>{scenario.sample}</ConfidenceBadge>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-default bg-subtle p-4">
      <div className="flex items-start gap-3">{badge}{heading}</div>
      <dl className="my-4 grid grid-cols-3 gap-2 border-y border-divider py-3">
        {[["Expected", `${option.runs} runs`], [batting ? "Out risk" : "Wicket chance", `${option.wicket}%`], ["This ball", outcome.out ? "Wicket" : `${outcome.runs} runs`]].map(([name, value]) => (
          <div key={name}>
            <dt className="text-caption text-secondary">{name}</dt>
            <dd className="text-body-bold text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      <OverChart scenario={scenario} series={result.series} height={84} />
      <div className="mt-3"><ConfidenceBadge>{scenario.sample}</ConfidenceBadge></div>
    </div>
  );
}
