import { ILLUSTRATIVE, OVER_BALLS, threatLabels, type PlayedBall, type Threat } from "@/lib/raju-data";
import { focusRing } from "./styles";

export function IllustrativeLabel({ onGreen = false }: { onGreen?: boolean }) {
  return (
    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-caption ${onGreen ? "border-(--color-bg-overlay-white-20) text-inverse" : "border-default text-secondary"}`}>
      {ILLUSTRATIVE}
    </span>
  );
}

export function ConfidenceBadge({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 text-caption text-secondary">
      <span aria-hidden="true" className="flex items-end gap-0.5">
        <span className="h-1.5 w-1 rounded-sm bg-current" />
        <span className="h-2 w-1 rounded-sm bg-current" />
        <span className="h-2.5 w-1 rounded-sm bg-current" />
      </span>
      {children}
    </p>
  );
}

const threatClasses: Record<Threat, string> = {
  high: "bg-threat-high text-inverse",
  medium: "bg-threat-medium text-on-light",
  low: "bg-threat-low text-on-light",
};

export function ThreatPill({ threat }: { threat: Threat }) {
  return (
    <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-caption-semibold ${threatClasses[threat]}`}>
      {threatLabels[threat]}
    </span>
  );
}

export function SectionHeader({ title, aside }: { title: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-h2 text-heading">{title}</h2>
      {aside && <span className="shrink-0 text-caption text-secondary">{aside}</span>}
    </div>
  );
}

export function SegmentedToggle<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-xl bg-muted p-0.5">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`min-h-11 min-w-0 flex-1 rounded-lg px-2 transition-colors ${focusRing} ${selected ? "bg-page text-body-semibold text-primary shadow-sm" : "text-body text-muted"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function BallTracker({ balls, finished = false }: { balls: PlayedBall[]; finished?: boolean }) {
  return (
    <ol aria-label="Balls in this over" className="flex gap-2">
      {Array.from({ length: OVER_BALLS }, (_, i) => {
        const ball = balls[i];
        const current = i === balls.length && !finished;
        const text = ball ? (ball.outcome.out ? "W" : String(ball.outcome.runs)) : "";
        const look = ball?.outcome.out
          ? "bg-status-live text-inverse"
          : ball
            ? "bg-muted text-primary"
            : current
              ? "border-2 border-(--color-text-primary)"
              : "border border-strong";
        return (
          <li key={i} className={`flex size-8 items-center justify-center rounded-full text-body-bold ${look}`}>
            <span aria-hidden="true">{text}</span>
            <span className="sr-only">
              Ball {i + 1}: {ball ? (ball.outcome.out ? "wicket" : `${ball.outcome.runs} runs`) : current ? "next" : "to come"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
