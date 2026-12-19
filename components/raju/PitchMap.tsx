import type { PitchData } from "@/lib/raju-data";
import { ConfidenceBadge } from "./Small";
import { heatColor, HeatLegend } from "./heat";

const head = "pb-2 text-center text-caption-semibold text-secondary";

/**
 * Length by line grid for a right hand batter, seen from the bowler's end.
 * With dismissals in the data it colors only the cells that got you out.
 * Without them it shades every cell by how often the ball lands there.
 */
export function PitchMap({ title, data, showBasis = true }: { title: string; data: PitchData; showBasis?: boolean }) {
  const cells = data.cells.flat();
  const max = Math.max(...cells.map((cell) => cell.balls));
  const showOuts = cells.some((cell) => cell.outs > 0);
  return (
    // Clips the hidden table headings, which would otherwise widen the page.
    <figure className="relative overflow-hidden">
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">{title}. Balls by length and line, right hand batter.</caption>
        <colgroup><col className="w-17" /></colgroup>
        <thead>
          {/* Columns run wide off to leg. The three stump lines sit under the stumps. */}
          <tr aria-hidden="true">
            <td />
            <td colSpan={2} className={head}>OFF</td>
            <td colSpan={3} className="pb-2">
              <svg viewBox="0 0 20 22" className="mx-auto h-5 fill-none stroke-(--color-text-secondary) stroke-2">
                <path d="M3 22V2H17V22M10 2V22" />
              </svg>
            </td>
            <td className={head}>LEG</td>
          </tr>
          <tr aria-hidden="true">
            <td />
            <td colSpan={data.lines.length} className="bg-muted py-1.5 text-center text-caption-semibold text-primary">RHB</td>
          </tr>
          <tr className="sr-only">
            <th scope="col">Length</th>
            {data.lines.map((line) => <th key={line} scope="col">{line}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.cells.map((row, r) => (
            <tr key={data.lengths[r]}>
              <th scope="row" className="border-b border-default text-left text-body font-normal text-secondary">{data.lengths[r]}</th>
              {row.map((cell, c) => {
                const text = `${cell.balls} balls${cell.outs ? `, ${cell.outs} out` : ""}`;
                const tone = !showOuts || !cell.outs ? "" : cell.outs > 1 ? "bg-status-live text-inverse" : "bg-status-warning text-on-light";
                return (
                  <td
                    key={data.lines[c]}
                    title={`${data.lengths[r]}, ${data.lines[c]}: ${text}`}
                    className={`h-10 border border-default p-0 text-center text-body-bold ${tone}`}
                    style={showOuts ? undefined : { backgroundColor: heatColor(cell.balls, max) }}
                  >
                    <span className="sr-only">{text}</span>
                    {showOuts && cell.outs > 0 && <span aria-hidden="true">{cell.outs}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="mt-4 space-y-2">
        {showOuts ? (
          <div className="flex gap-4 text-caption text-secondary">
            <span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-sm bg-status-live" />Out 2 or more times</span>
            <span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-sm bg-status-warning" />Out once</span>
          </div>
        ) : (
          <HeatLegend low="Fewer balls" high="More" />
        )}
        {showBasis && <ConfidenceBadge>{data.basis}</ConfidenceBadge>}
      </figcaption>
    </figure>
  );
}
