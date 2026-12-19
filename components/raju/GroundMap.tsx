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

const endOptions = (["kumble", "dravid"] as const).map((value) => ({ value, label: ground.shortEnds[value] }));
const sideName = { leg: "Leg side", off: "Off side" };

/** Top down ground. The red dot is the batter, facing the chosen end. */
export function GroundMap({ end, onEndChange }: { end: End; onEndChange: (end: End) => void }) {
  const view = getGroundView(end);
  const batterY = end === "kumble" ? C + HALF_PITCH : C - HALF_PITCH;
  const bowlerY = end === "kumble" ? C - HALF_PITCH : C + HALF_PITCH;
  const labelY = C - 6;
  return (
    <div>
      <p className="text-body-semibold text-heading">End</p>
      <p className="mb-2 text-body text-secondary">Where the bowler runs in from.</p>
      <SegmentedToggle label="End" options={endOptions} value={end} onChange={onEndChange} />
      <svg
        role="img"
        aria-label={`Ground, bowling from ${view.endName}. ${sideName[view.west]} ${boundaries.west} metres, the short side. ${sideName[view.east]} ${boundaries.east} metres. Kumble End ${boundaries.kumble} metres, Dravid End ${boundaries.dravid} metres.`}
        viewBox="20 20 300 300"
        className="mt-4 block w-full"
      >
        <circle cx={C} cy={C} r="148" fill="var(--color-field-outer)" />
        <circle cx={C} cy={C} r={ROPE} fill="none" stroke="var(--color-field-line)" strokeWidth="3" />
        <rect x={STRIP_X - 56} y={C - 84} width="112" height="168" rx="56" fill="var(--color-field-inner)" stroke="var(--color-field-line)" strokeWidth="3" />
        {[C - HALF_PITCH + 8, C + HALF_PITCH - 8].map((y) => (
          <circle key={y} cx={STRIP_X} cy={y} r="27" fill="none" stroke="var(--color-field-line)" strokeDasharray="4 4" />
        ))}
        <rect x={STRIP_X - 10} y={C - HALF_PITCH} width="20" height={HALF_PITCH * 2} fill="var(--color-field-pitch)" />
        <circle cx={STRIP_X} cy={batterY} r="7" fill="var(--color-field-batter)" stroke="var(--color-field-line)" strokeWidth="2" />
        <circle cx={STRIP_X} cy={bowlerY} r="7" fill="var(--color-text-heading)" stroke="var(--color-field-line)" strokeWidth="2" />
        {[{ name: "Raju", y: batterY, width: 32 }, { name: "Bowler", y: bowlerY, width: 42 }].map((tag) => (
          <g key={tag.name}>
            <rect x={STRIP_X + 9} y={tag.y - 9} width={tag.width} height="18" rx="9" fill="var(--color-field-line)" />
            <text x={STRIP_X + 9 + tag.width / 2} y={tag.y + 4} textAnchor="middle" className="fill-(--color-text-on-light) text-caption-semibold">{tag.name}</text>
          </g>
        ))}
        <g textAnchor="middle" className="fill-(--color-field-line) text-caption-semibold">
          <text x={67} y={labelY}>{sideName[view.west]}</text>
          <text x={67} y={labelY + 20} className="text-h2">{boundaries.west}m</text>
          <text x={258} y={labelY}>{sideName[view.east]}</text>
          <text x={258} y={labelY + 20} className="text-h2">{boundaries.east}m</text>
          <text x={STRIP_X} y={58}>Kumble End</text>
          <text x={STRIP_X} y={76} className="text-h2">{boundaries.kumble}m</text>
          <text x={STRIP_X} y={276}>Dravid End</text>
          <text x={STRIP_X} y={294} className="text-h2">{boundaries.dravid}m</text>
        </g>
      </svg>
      <p className="mt-3 text-body-semibold text-primary">
        Short side is {view.short}, {view.shortMetres}m
      </p>
      <p className="mt-2 flex items-center gap-2 text-body-md-medium text-primary">
        <Icon name="wind" className="size-5" />
        {ground.wind} · {ground.outfield}
      </p>
      <p className="mt-2 text-note text-secondary">
        Strip {strip.number}, {strip.metresWest}m west of centre. {ground.status}. Sides are for a right hand bat.
      </p>
    </div>
  );
}
