import { getGroundView, ground, type End } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { SegmentedToggle } from "./Small";

const C = 170;
const ROPE = 138;
const { boundaries, strip } = ground;
/** Pixels per metre, so the strip sits off centre to scale. */
const METRE = (ROPE * 2) / (boundaries.west + boundaries.east);
const STRIP_X = C - strip.metresWest * METRE;
const HALF_PITCH = 34;

const arc = (radius: number, fromDeg: number, toDeg: number) => {
  const at = (deg: number) => {
    const angle = (deg * Math.PI) / 180;
    return `${(C + radius * Math.cos(angle)).toFixed(1)} ${(C + radius * Math.sin(angle)).toFixed(1)}`;
  };
  return `M${at(fromDeg)}A${radius} ${radius} 0 0 1 ${at(toDeg)}`;
};
/** Stands around the ground, clockwise from the right. The gaps are the two ends. */
const stands = [
  [-28, 28, "seat"], [30, 60, "sand"], [62, 82, "seat"], [98, 118, "seat"], [120, 150, "sand"],
  [152, 208, "seat"], [210, 240, "sand"], [242, 262, "seat"], [278, 298, "seat"], [300, 330, "sand"],
] as const;

const endOptions = (["kumble", "dravid"] as const).map((value) => ({ value, label: ground.shortEnds[value] }));
const sideName = { leg: "Leg side", off: "Off side" };

/** Top down ground. The red dot is the batter, facing the chosen end. */
export function GroundMap({ end, onEndChange }: { end: End; onEndChange: (end: End) => void }) {
  const view = getGroundView(end);
  const batterY = end === "kumble" ? C + HALF_PITCH : C - HALF_PITCH;
  const straightY = end === "kumble" ? C - ROPE : C + ROPE;
  // Where the batter's square line meets the rope.
  const reach = Math.sqrt(ROPE ** 2 - HALF_PITCH ** 2);
  const labelY = end === "kumble" ? batterY - 34 : batterY + 24;
  return (
    <div>
      <p className="mb-1.5 text-body-semibold text-heading">End</p>
      <SegmentedToggle label="End" options={endOptions} value={end} onChange={onEndChange} />
      <svg
        role="img"
        aria-label={`Ground, bowling from ${view.endName}. ${sideName[view.west]} ${boundaries.west} metres, the short side. ${sideName[view.east]} ${boundaries.east} metres. Kumble End ${boundaries.kumble} metres, Dravid End ${boundaries.dravid} metres.`}
        viewBox="0 0 340 340"
        className="mt-4 block w-full"
      >
        {stands.map(([from, to, kind]) => (
          <path key={from} d={arc(163, from, to)} fill="none" strokeWidth="8" stroke={kind === "sand" ? "var(--color-field-pitch)" : "var(--color-field-stand)"} />
        ))}
        <circle cx={C} cy={C} r="152" fill="var(--color-field-outer)" />
        <circle cx={C} cy={C} r={ROPE} fill="none" stroke="var(--color-field-line)" strokeWidth="3" />
        {/* The short side gets a heavier rope. */}
        <path d={arc(ROPE, 110, 250)} fill="none" stroke="var(--color-field-line)" strokeWidth="8" strokeLinecap="round" />
        <rect x={STRIP_X - 56} y={C - 84} width="112" height="168" rx="56" fill="var(--color-field-inner)" stroke="var(--color-field-line)" strokeWidth="3" />
        <rect x={STRIP_X - 10} y={C - HALF_PITCH} width="20" height={HALF_PITCH * 2} fill="var(--color-field-pitch)" />
        <path
          d={`M${STRIP_X} ${batterY}V${straightY}M${STRIP_X} ${batterY}H${C - reach}M${STRIP_X} ${batterY}H${C + reach}`}
          fill="none" stroke="var(--color-field-line)" strokeWidth="3" strokeDasharray="4 4"
        />
        <circle cx={STRIP_X} cy={batterY} r="7" fill="var(--color-field-batter)" stroke="var(--color-field-line)" strokeWidth="2" />
        <g textAnchor="middle" className="fill-(--color-field-line) text-caption-semibold">
          <text x={67} y={labelY}>{sideName[view.west]}</text>
          <text x={67} y={labelY + 20} className="text-h2">{boundaries.west}m</text>
          <text x={258} y={labelY}>{sideName[view.east]}</text>
          <text x={258} y={labelY + 20} className="text-h2">{boundaries.east}m</text>
          <text x={C + 24} y={62}>Kumble End</text>
          <text x={C + 24} y={80} className="text-h2">{boundaries.kumble}m</text>
          <text x={C + 24} y={274}>Dravid End</text>
          <text x={C + 24} y={292} className="text-h2">{boundaries.dravid}m</text>
        </g>
      </svg>
      <p className="mt-3 text-body-semibold text-primary">
        Short side is {view.short}, {view.shortMetres}m <span className="font-normal text-secondary">· thick rope</span>
      </p>
      <p className="mt-2 flex items-center gap-2 text-body text-primary">
        <Icon name="wind" className="size-4" />
        {ground.wind} · {ground.outfield}
      </p>
      <p className="mt-2 text-caption text-secondary">
        Strip {strip.number}, {strip.metresWest}m west of centre. {ground.status}. The red dot is Raju, right hand bat, facing {view.endName}.
      </p>
    </div>
  );
}
