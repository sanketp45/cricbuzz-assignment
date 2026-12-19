import { variants, type BarsVariant } from "./variants";
import { ConfidenceBadge } from "./Small";

export interface Bar { id: string; label: string; value: number; display: string }

export function ProbabilityBars({ label, bars, basis, variant = variants.probabilityBars }: {
  label: string;
  bars: Bar[];
  basis: string;
  variant?: BarsVariant;
}) {
  const max = Math.max(...bars.map((bar) => bar.value));
  const thick = variant === "thick";
  return (
    <div>
      <ul aria-label={label} className={thick ? "space-y-3" : "space-y-4"}>
        {bars.map((bar) => {
          const top = bar.value === max;
          const name = <span className={`text-primary ${top ? "text-body-semibold" : "text-body"}`}>{bar.label}</span>;
          const value = <span className={`text-right text-primary ${top ? "text-body-bold" : "text-body"}`}>{bar.display}</span>;
          const fill = <div className={`h-full rounded-r-sm ${top ? "bg-brand" : "bg-data-muted"}`} style={{ width: `${(bar.value / max) * 100}%` }} />;
          return thick ? (
            <li key={bar.id} className="grid grid-cols-[6rem_1fr_3rem] items-center gap-2">
              {name}
              <div className="h-5">{fill}</div>
              {value}
            </li>
          ) : (
            <li key={bar.id}>
              <div className="mb-1 flex justify-between gap-2">{name}{value}</div>
              <div className="h-1.5">{fill}</div>
            </li>
          );
        })}
      </ul>
      <div className="mt-4"><ConfidenceBadge>{basis}</ConfidenceBadge></div>
    </div>
  );
}
