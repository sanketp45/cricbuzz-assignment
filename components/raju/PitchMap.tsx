import { ZONE_LENGTHS, ZONE_LINES } from "@/lib/faceTheOver";
import { heatColor } from "./heat";
import { focusRing } from "./styles";

export interface Zone { row: number; col: number }

interface Props {
  /** Percent of balls per zone. Rows are lengths, columns are lines, batter at the top. */
  cells: number[][];
  /** mini: 96x132 picture with heat dots. large: full width grid with numbers to tap. */
  size: "mini" | "large";
  selected?: Zone | null;
  onSelect?: (zone: Zone) => void;
}

function Stumps({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 22" aria-hidden="true" className={`fill-none stroke-(--color-text-secondary) stroke-2 ${className}`}>
      <path d="M3 22V2H17V22M10 2V22" />
    </svg>
  );
}

export function PitchMap({ cells, size, selected, onSelect }: Props) {
  const max = Math.max(...cells.flat());

  if (size === "mini") {
    return (
      <div aria-hidden="true" className="relative h-33 w-24 rounded-lg bg-muted px-1 pt-4 pb-1">
        {/* The third of four columns is the stumps line. */}
        <Stumps className="absolute top-1 left-[62%] h-3 -translate-x-1/2" />
        <div className="grid h-full grid-cols-4 grid-rows-4">
          {cells.flatMap((row, r) =>
            row.map((share, c) => (
              <span key={`${r}-${c}`} className="flex items-center justify-center">
                {share > 0 && (
                  <span className="rounded-full" style={{ width: 6 + (share / max) * 14, height: 6 + (share / max) * 14, backgroundColor: heatColor(share, max) }} />
                )}
              </span>
            )),
          )}
        </div>
      </div>
    );
  }

  return (
    <div role="group" aria-label="Pitch map, length by line, right hand batter" className="grid grid-cols-[3.25rem_repeat(4,1fr)] gap-1">
      <span />
      {ZONE_LINES.map((line) => (
        <span key={line} aria-hidden="true" className="flex flex-col items-center justify-end gap-1 pb-1 text-caption text-secondary">
          {line === "Stumps" && <Stumps className="h-4" />}
          {line}
        </span>
      ))}
      {cells.map((row, r) => [
        <span key={ZONE_LENGTHS[r]} aria-hidden="true" className="flex items-center text-caption text-secondary">{ZONE_LENGTHS[r]}</span>,
        ...row.map((share, c) => {
          const active = selected?.row === r && selected.col === c;
          const fill = heatColor(share, max);
          // Dark numbers up to the middle of the ramp, white on the deep greens.
          const dark = share > 0 && Math.ceil((share / max) * 8) <= 5;
          return (
            <button
              key={`${r}-${c}`}
              type="button"
              aria-pressed={active}
              aria-label={`${ZONE_LENGTHS[r]}, ${ZONE_LINES[c]}: ${share}%`}
              onClick={() => onSelect?.({ row: r, col: c })}
              className={`relative h-12 rounded-md bg-muted text-h1 ${dark ? "text-on-light" : "text-inverse"} ${focusRing} ${active ? "z-1 shadow-[0_0_0_2px_var(--color-bg-page),0_0_0_5px_var(--color-bg-brand)]" : ""}`}
              style={{ backgroundColor: fill }}
            >
              {share}%
            </button>
          );
        }),
      ])}
    </div>
  );
}
