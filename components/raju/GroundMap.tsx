import { getGroundView, ground, type End } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { SegmentedToggle } from "./Small";

const METRE = 1.7;
const CX = 160;
const CY = 138;
const { boundaries, strip } = ground;
const RX = ((boundaries.west + boundaries.east) / 2) * METRE;
const RY = ((boundaries.kumble + boundaries.dravid) / 2) * METRE;
const STRIP_X = CX - strip.metresWest * METRE;

const endOptions = (["kumble", "dravid"] as const).map((value) => ({ value, label: ground.shortEnds[value] }));

export function EndToggle({ end, onChange }: { end: End; onChange: (end: End) => void }) {
  return <SegmentedToggle label="Bowling from" options={endOptions} value={end} onChange={onChange} />;
}

export function GroundMap({ end, onEndChange }: { end: End; onEndChange: (end: End) => void }) {
  const view = getGroundView(end);
  const sideName = { leg: "Leg side", off: "Off side" };
  const top = CY - RY;
  const bottom = CY + RY;
  const fromTop = end === "kumble";
  return (
    <div>
      <p className="mb-2 text-caption text-secondary">Bowling from</p>
      <EndToggle end={end} onChange={onEndChange} />
      <svg
        role="img"
        aria-label={`Ground map, bowling from ${view.endName}. West boundary ${boundaries.west} metres, short, ${sideName[view.west]}. East boundary ${boundaries.east} metres, ${sideName[view.east]}.`}
        viewBox="0 0 320 276"
        className="mt-3 block w-full fill-(--color-text-primary)"
      >
        <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="var(--color-bg-section)" stroke="var(--color-border-strong)" strokeWidth="2" />
        {/* Short side: the western half of the rope. */}
        <path d={`M${CX} ${top}A${RX} ${RY} 0 0 0 ${CX} ${bottom}`} fill="none" stroke="var(--color-text-heading)" strokeWidth="6" strokeLinecap="round" />
        <g stroke="var(--color-text-secondary)" strokeDasharray="3 4">
          <line x1={CX - RX + 6} x2={STRIP_X - 8} y1={CY} y2={CY} />
          <line x1={STRIP_X + 8} x2={CX + RX} y1={CY} y2={CY} />
        </g>
        <rect x={STRIP_X - 6} y={CY - 28} width="12" height="56" rx="2" fill="var(--color-bg-page)" stroke="var(--color-text-heading)" />
        <path
          d={fromTop ? `M${STRIP_X} ${CY - 58}v20m-5-6l5 6 5-6` : `M${STRIP_X} ${CY + 58}v-20m-5 6l5-6 5 6`}
          fill="none" stroke="var(--color-text-heading)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        />
        <g textAnchor="middle" className="text-caption">
          <text x={CX} y={top + 30}>{ground.ends.kumble}</text>
          <text x={CX} y={top + 45} fontWeight="700">{boundaries.kumble}m</text>
          <text x={CX} y={bottom - 36}>{ground.ends.dravid}</text>
          <text x={CX} y={bottom - 21} fontWeight="700">{boundaries.dravid}m</text>
          <text x={97} y={CY - 24} fontWeight="700">{sideName[view.west]}</text>
          <text x={97} y={CY - 10} fontWeight="700">{boundaries.west}m short</text>
          <text x={222} y={CY - 26}>{sideName[view.east]}</text>
          <text x={222} y={CY - 10} fontWeight="700">{boundaries.east}m</text>
          <text x={20} y={CY + 4}>West</text>
          <text x={302} y={CY + 4}>East</text>
        </g>
      </svg>
      <p className="mt-2 flex items-center gap-2 text-body text-primary">
        <Icon name="wind" className="size-4" />
        {ground.wind} · {ground.outfield}
      </p>
      <p className="mt-1 text-caption text-secondary">
        Strip {strip.number}, {strip.metresWest}m west of centre. {ground.status}. Sides are for a right hand batter.
      </p>
    </div>
  );
}
