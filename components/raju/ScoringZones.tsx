import type { raoZones } from "@/lib/faceTheOver";
import { ConfidenceBadge } from "./Small";
import { heatColor, HeatLegend } from "./heat";

const CENTER = 130;
const point = (radius: number, turn: number) => {
  const angle = turn * 2 * Math.PI - Math.PI / 2;
  return [CENTER + radius * Math.cos(angle), CENTER + radius * Math.sin(angle)].map((n) => n.toFixed(1));
};

/** Wagon view: share of runs by zone, batter in the middle, bowler at the bottom. */
export function ScoringZones({ title, data, mini = false }: { title: string; data: typeof raoZones; mini?: boolean }) {
  const { zones, basis } = data;
  const max = Math.max(...zones.map((zone) => zone.share));
  if (mini) {
    return (
      <svg viewBox="42 42 176 176" aria-hidden="true" className="block w-24">
        {zones.map((zone, i) => (
          <path key={zone.name} d={`M${CENTER} ${CENTER}L${point(84, i / zones.length)}A84 84 0 0 1 ${point(84, (i + 1) / zones.length)}Z`} fill={heatColor(zone.share, max)} stroke="var(--color-bg-subtle)" strokeWidth="3" />
        ))}
      </svg>
    );
  }
  return (
    <figure>
      <svg role="img" aria-label={`${title}. ${zones.map((z) => `${z.name} ${z.share}%`).join(", ")}`} viewBox="-40 0 340 260" className="mx-auto block w-full">
        {zones.map((zone, i) => {
          const from = point(84, i / zones.length);
          const to = point(84, (i + 1) / zones.length);
          const turn = (i + 0.5) / zones.length;
          const [x, y] = point(94, turn);
          return (
            <g key={zone.name}>
              <path d={`M${CENTER} ${CENTER}L${from}A84 84 0 0 1 ${to}Z`} fill={heatColor(zone.share, max)} stroke="var(--color-bg-page)" strokeWidth="2" />
              <text x={x} y={turn > 0.25 && turn < 0.75 ? Number(y) + 6 : Number(y) - 10} textAnchor={turn < 0.5 ? "start" : "end"} className="fill-(--color-text-primary) text-caption">
                <tspan x={x}>{zone.name}</tspan>
                <tspan x={x} dy="14" fontWeight="600">{zone.share}%</tspan>
              </text>
            </g>
          );
        })}
        <rect x={CENTER - 5} y={CENTER - 3} width="10" height="30" rx="2" fill="var(--color-bg-page)" />
      </svg>
      <figcaption className="space-y-2">
        <HeatLegend low="Fewer runs" high="More" />
        <ConfidenceBadge>{basis}</ConfidenceBadge>
      </figcaption>
    </figure>
  );
}
