import { OVER_BALLS, type PlayedBall } from "@/lib/faceTheOver";
import { ILLUSTRATIVE, threatLabels, type Threat } from "@/lib/raju-data";
import { focusRing } from "./styles";

export function IllustrativeLabel() {
  return (
    <span className="inline-block shrink-0 rounded-full border border-strong px-2 py-0.5 text-caption text-muted">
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
  high: "bg-danger-subtle text-danger",
  medium: "bg-warning-subtle text-warning",
  low: "bg-muted text-muted",
};

const threatShort: Record<Threat, string> = { high: "HIGH", medium: "MED", low: "LOW" };

export function ThreatPill({ threat }: { threat: Threat }) {
  return (
    <span className={`inline-flex shrink-0 rounded-md px-1.5 py-0.5 text-caption-bold ${threatClasses[threat]}`}>
      <span aria-hidden="true">{threatShort[threat]}</span>
      <span className="sr-only">{threatLabels[threat]}</span>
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
            className={`min-h-11 min-w-0 flex-1 rounded-lg px-2 transition-colors ${focusRing} ${selected ? "bg-page text-body-semibold text-primary shadow-sm in-data-[theme=broadcast]:bg-brand-strong" : "text-body text-muted"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Full width tabs with an underline, for switching the whole page. */
export function UnderlineTabs<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex bg-page shadow-xs">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`h-12 flex-1 border-b-3 transition-colors ${focusRing} ${selected ? "border-(--color-bg-brand-strong) text-body-bold text-brand-strong" : "border-transparent text-body-medium text-secondary"}`}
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
    <ol aria-label="Balls in this over" className="flex justify-between">
      {Array.from({ length: OVER_BALLS }, (_, i) => {
        const ball = balls[i];
        const current = i === balls.length && !finished;
        const text = ball ? (ball.outcome.out ? "W" : String(ball.outcome.runs)) : "";
        const look = ball?.outcome.out
          ? "bg-status-live text-inverse"
          : ball
            ? "bg-muted text-primary"
            : current
              ? "border-3 border-(--color-bg-brand)"
              : "border border-strong";
        return (
          <li key={i} className={`flex size-11 items-center justify-center rounded-full text-body-bold ${look}`}>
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
