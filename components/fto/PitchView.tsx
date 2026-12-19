import { getGroundView, type End } from "@/lib/raju-data";
import type { Mode, ZoneId } from "@/lib/faceTheOver";
import { BallDot, type Point } from "./BallDot";
import { ZoneMarker } from "./ZoneMarker";

export interface PitchZone {
  id: ZoneId;
  name: string;
  /** Percent shown on the marker. It also sets how solid the marker is. */
  value: number;
  detail: string;
  label: string;
}

/** The pitch narrows from the near end to the far end. Far x values mirror, off side swaps with the view. */
const FAR_Y = 62;
const NEAR_Y = 380;
const spots: Record<Mode, Partial<Record<ZoneId, Point>>> = {
  // From the striker: bowler far away, off side on the right.
  bat: { yorker: { x: 136, y: 318 }, wideYorker: { x: 268, y: 318 }, length: { x: 172, y: 238 }, slowBouncer: { x: 172, y: 162 } },
  // From the bowler: batter far away, off side on the left.
  bowl: { yorker: { x: 196, y: 132 }, wideYorker: { x: 74, y: 132 }, slower: { x: 172, y: 212 }, bouncer: { x: 172, y: 294 } },
};
const halfWidths: Record<Mode, { far: number; near: number }> = { bat: { far: 34, near: 160 }, bowl: { far: 52, near: 150 } };
const C = 172;

interface Props {
  view: Mode;
  end: End;
  zones: PitchZone[];
  /** Value that gives the most solid marker. */
  max: number;
  selected?: ZoneId | null;
  onZone: (id: ZoneId, from: SVGGElement) => void;
  /** Holding a zone. Leave it out when a tap already does the job. */
  onHold?: (id: ZoneId, from: SVGGElement) => void;
  /** Where the ball goes. Changing the key sends a new ball. */
  ball?: { key: string; zone: ZoneId; landed: boolean; onLand: () => void } | null;
}

export function PitchView({ view, end, zones, max, selected, onZone, onHold, ball }: Props) {
  const { far, near } = halfWidths[view];
  const at = (y: number) => far + ((y - FAR_Y) / (NEAR_Y - FAR_Y)) * (near - far);
  const ground = getGroundView(end);
  const batting = view === "bat";
  const crease = batting ? 352 : 100;
  const landing = ball && spots[view][ball.zone];
  const sides = [batting ? "leg" : "off", batting ? "off" : "leg"] as const;

  return (
    <svg viewBox="0 0 344 380" role="group" aria-label={batting ? "Pitch from your end, Mehta bowling" : "Pitch from your run up, Rao batting"} className="block w-full touch-manipulation select-none [-webkit-touch-callout:none]">
      <rect width="344" height="380" fill="var(--color-bg-brand-subtle)" />
      <path d={`M${C - far} ${FAR_Y}H${C + far}L${C + near} ${NEAR_Y}H${C - near}Z`} fill="var(--color-field-pitch)" />
      <path d={`M${C - at(crease)} ${crease}H${C + at(crease)}`} stroke="var(--color-field-line)" strokeWidth={batting ? 5 : 3} />
      <path d={`M${C - far} ${FAR_Y + 6}H${C + far}`} stroke="var(--color-field-line)" strokeWidth="2" />
      <path d={`M${C - 9} ${FAR_Y + 4}V24M${C} ${FAR_Y + 4}V24M${C + 9} ${FAR_Y + 4}V24M${C - 11} 23H${C + 11}`} fill="none" stroke="var(--color-text-primary)" strokeWidth="4" strokeLinecap="round" />

      {sides.map((side, i) => {
        const short = side === ground.short;
        const x = i ? 332 : 12;
        return (
          <text key={side} x={x} y="28" textAnchor={i ? "end" : "start"} className="fill-(--color-text-primary) text-caption">
            <tspan x={x}>{side === "leg" ? "Leg side" : "Off side"}</tspan>
            <tspan x={x} dy="17" fontWeight={short ? 700 : 400}>{short ? `${ground.shortMetres}m, short` : `${ground.longMetres}m`}</tspan>
          </text>
        );
      })}

      {zones.map((zone) => (
        <ZoneMarker key={zone.id} zone={zone} at={spots[view][zone.id]!} strength={zone.value / max} selected={selected === zone.id} pressable={!batting} onPress={onZone} onHold={onHold} />
      ))}
      {ball && landing && (
        <BallDot key={ball.key} from={batting ? { x: C, y: 40 } : { x: C, y: 372 }} to={{ x: landing.x, y: landing.y + 26 }} landed={ball.landed} onLand={ball.onLand} />
      )}
    </svg>
  );
}
