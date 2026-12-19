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

export function SegmentedToggle<T extends string>({ label, showLabel = false, options, value, onChange }: {
  label: string;
  showLabel?: boolean;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div>
      {showLabel && <p aria-hidden="true" className="mb-1 text-caption-semibold text-secondary">{label}</p>}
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
    </div>
  );
}
