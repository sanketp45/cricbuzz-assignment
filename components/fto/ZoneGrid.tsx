import { heatColor } from "@/components/raju/heat";
import { focusRing } from "@/components/raju/styles";
import { ZONE_LENGTHS, ZONE_LINES, zoneShares } from "@/lib/faceTheOver";

export interface Cell { row: number; col: number }

const max = Math.max(...zoneShares.flat());

/** Length by line, right hand batter. The dashed row is the zone you came from. */
export function ZoneGrid({ row: opened, selected, onSelect }: { row?: number; selected: Cell | null; onSelect: (cell: Cell) => void }) {
  return (
    <div role="group" aria-label="Where he lands it, length by line">
      <div aria-hidden="true" className="grid grid-cols-[3.25rem_repeat(4,1fr)] gap-1 px-1 text-center text-caption text-secondary">
        <span />
        {ZONE_LINES.map((line) => <span key={line}>{line}</span>)}
      </div>
      {zoneShares.map((shares, row) => (
        <div key={row} data-opened={row === opened || undefined} className={`grid grid-cols-[3.25rem_repeat(4,1fr)] gap-1 rounded-lg border-2 border-dashed p-0.5 ${row === opened ? "border-(--color-text-primary)" : "border-transparent"}`}>
          <span aria-hidden="true" className="flex items-center text-caption text-secondary">{ZONE_LENGTHS[row]}</span>
          {shares.map((share, col) => {
            const active = selected?.row === row && selected.col === col;
            // White numbers only on the deep greens. At 20px bold they pass AA as large text.
            const dark = Math.ceil((share / max) * 8) <= 5;
            return (
              <button
                key={col}
                type="button"
                aria-pressed={active}
                aria-label={`${ZONE_LENGTHS[row]}, ${ZONE_LINES[col].toLowerCase()}: ${share}%`}
                onClick={() => onSelect({ row, col })}
                style={{ backgroundColor: heatColor(share, max) }}
                className={`h-11 rounded-md text-h1 ${dark ? "text-on-light" : "text-inverse"} ${focusRing} ${active ? "border-4 border-(--color-text-primary)" : ""}`}
              >
                {share}%
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
