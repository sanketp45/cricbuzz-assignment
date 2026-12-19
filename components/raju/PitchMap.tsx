import type { PitchData } from "@/lib/raju-data";
import { ConfidenceBadge } from "./Small";
import { heatColor, HeatLegend } from "./heat";

/** Strip seen from the bowler's end, batter at the top, right hand batter. */
export function PitchMap({ title, data }: { title: string; data: PitchData }) {
  const max = Math.max(...data.cells.flat().map((cell) => cell.balls));
  const hasOuts = data.cells.flat().some((cell) => cell.outs > 0);
  return (
    // Clips the hidden table headings, which would otherwise widen the page.
    <figure className="relative overflow-hidden">
      <table className="w-full table-fixed border-separate border-spacing-0.5">
        <caption className="sr-only">{title}. Balls by length and line.</caption>
        <thead>
          <tr>
            <td className="w-16" />
            <td colSpan={data.lines.length} aria-hidden="true">
              <div className="mx-auto flex w-10 justify-between">
                {[0, 1, 2].map((stump) => <span key={stump} className="h-4 w-1 rounded-t-sm bg-(--color-text-secondary)" />)}
              </div>
            </td>
          </tr>
          <tr className="sr-only">
            <th scope="col">Length</th>
            {data.lines.map((line) => <th key={line} scope="col">{line}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.cells.map((row, r) => (
            <tr key={data.lengths[r]}>
              <th scope="row" className="pr-1 text-left text-caption text-secondary">{data.lengths[r]}</th>
              {row.map((cell, c) => {
                const text = `${cell.balls} balls${cell.outs ? `, ${cell.outs} out` : ""}`;
                return (
                  <td key={data.lines[c]} title={`${data.lengths[r]}, ${data.lines[c]}: ${text}`} className="h-9 rounded-sm bg-muted p-0" style={{ backgroundColor: heatColor(cell.balls, max) }}>
                    <span className="sr-only">{text}</span>
                    <span aria-hidden="true" className="flex items-center justify-center gap-0.5">
                      {Array.from({ length: cell.outs }, (_, i) => (
                        <span key={i} className="size-2.5 rounded-full border border-(--color-text-inverse) bg-status-live" />
                      ))}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-hidden="true" className="mt-1 ml-17 flex justify-between text-caption text-secondary">
        <span>Off side</span>
        <span>Leg side</span>
      </div>
      <figcaption className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <HeatLegend low="Fewer balls" high="More" />
          {hasOuts && (
            <span className="flex items-center gap-1.5 text-caption text-secondary">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-status-live" /> Dismissal
            </span>
          )}
        </div>
        <ConfidenceBadge>{data.basis}</ConfidenceBadge>
      </figcaption>
    </figure>
  );
}
