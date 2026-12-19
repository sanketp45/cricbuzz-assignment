"use client";

import { useState } from "react";
import { countShots, getSpikes, getZoneRuns, type ShotData, type ShotFilter } from "@/lib/matchups";
import { heatColor, HeatLegend } from "./heat";
import { FilterChips, UnderlineTabs } from "./Small";

const C = 150;
const ROPE = 104;
const point = (reach: number, turn: number) => {
  const angle = turn * 2 * Math.PI - Math.PI / 2;
  return [C + ROPE * reach * Math.cos(angle), C + ROPE * reach * Math.sin(angle)].map((n) => Number(n.toFixed(1)));
};
const views = [{ value: "wheel", label: "Wagon wheel" }, { value: "spikes", label: "Spike graph" }] as const;
const filters: { value: ShotFilter; label: string }[] = [
  { value: "all", label: "All" }, { value: "few", label: "1s, 2s" }, { value: "four", label: "4s" }, { value: "six", label: "6s" },
];
const lineStyles = [
  { label: "1s, 2s", color: "var(--color-runs-few)", width: 1.5, match: (runs: number) => runs < 4 },
  { label: "4s", color: "var(--color-runs-four)", width: 2, match: (runs: number) => runs === 4 },
  { label: "6s", color: "var(--color-runs-six)", width: 2.5, match: (runs: number) => runs === 6 },
];

/** Where a batter scores. Both views are drawn from the same shots. */
export function ShotMap({ name, data }: { name: string; data: ShotData }) {
  const [view, setView] = useState<"wheel" | "spikes">("wheel");
  const [filter, setFilter] = useState<ShotFilter>("all");
  const { total, zones } = getZoneRuns(data, filter);
  const max = Math.max(...zones.map((zone) => zone.runs));
  const best = zones.find((zone) => zone.runs === max)!;
  const wheel = view === "wheel";

  return (
    <div>
      <div className="-mx-4 border-b border-default px-2"><UnderlineTabs label="Chart" options={views} value={view} onChange={setView} /></div>
      <div className="mt-1"><FilterChips label="Shots" options={filters} value={filter} onChange={setFilter} /></div>
      <svg
        role="img"
        aria-label={`${wheel ? "Wagon wheel" : "Spike graph"}, ${name}. ${zones.map((zone) => `${zone.name} ${zone.runs} runs`).join(", ")}.`}
        viewBox="0 20 300 260"
        className="my-3 block w-full"
      >
        <circle cx={C} cy={C} r={ROPE} fill="var(--color-bg-brand-subtle)" />
        {zones.map((zone, i) => {
          const [x1, y1] = point(1, i / zones.length);
          const [x2, y2] = point(1, (i + 1) / zones.length);
          return (
            <path
              key={zone.name}
              d={`M${C} ${C}L${x1} ${y1}A${ROPE} ${ROPE} 0 0 1 ${x2} ${y2}Z`}
              fill={wheel ? (heatColor(zone.runs, max) ?? "var(--color-bg-muted)") : "none"}
              stroke="var(--color-bg-page)"
              strokeWidth="2"
            />
          );
        })}
        <circle cx={C} cy={C} r={ROPE} fill="none" stroke="var(--color-bg-brand)" strokeWidth="2" />

        {!wheel && getSpikes(data, filter).map((shot, i) => {
          const [x, y] = point(shot.reach, shot.turn);
          const style = lineStyles.find((item) => item.match(shot.runs))!;
          return (
            <g key={i} data-spike={shot.runs}>
              <path d={`M${C} ${C}L${x} ${y}`} stroke={style.color} strokeWidth={style.width} strokeLinecap="round" />
              {shot.runs >= 4 && <circle cx={x} cy={y} r={shot.runs === 6 ? 4 : 3} fill={style.color} />}
            </g>
          );
        })}

        {wheel && zones.map((zone, i) => {
          const turn = (i + 0.5) / zones.length;
          const [inX, inY] = point(0.68, turn);
          const dark = Math.ceil((zone.runs / max) * 8) <= 5;
          return (
            <text key={zone.name} x={inX} y={inY + 7} textAnchor="middle" className={`text-h1 ${dark ? "fill-(--color-text-on-light)" : "fill-(--color-text-inverse)"}`}>{zone.runs}</text>
          );
        })}
        <rect x={C - 4} y={C - 4} width="8" height="24" rx="2" fill="var(--color-field-pitch)" stroke="var(--color-bg-page)" />
      </svg>
      <div className="space-y-3">
        <p aria-live="polite" className="text-body-md text-primary">
          <strong className="font-semibold">{best.name}</strong> is his best area: {best.runs} of {total} runs from {countShots(data, filter)} shots.
        </p>
        {wheel ? (
          <HeatLegend low="Fewer runs" high="More" />
        ) : (
          <ul aria-label="Line colors" className="flex gap-4 text-body text-secondary">
            {lineStyles.map((item) => (
              <li key={item.label} className="flex items-center gap-1.5"><span aria-hidden="true" className="h-1 w-4 rounded-full" style={{ backgroundColor: item.color }} />{item.label}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
