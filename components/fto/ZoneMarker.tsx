import type { ZoneId } from "@/lib/faceTheOver";
import type { Point } from "./BallDot";
import type { PitchZone } from "./PitchView";

/** One landing zone. Dark text stays readable because the fill never goes past 75%. */
export function ZoneMarker({ zone, at, strength, selected, pressable, onPress }: {
  zone: PitchZone;
  at: Point;
  /** 0 to 1 */
  strength: number;
  selected: boolean;
  /** True when a tap selects, false when it opens the drawer. */
  pressable: boolean;
  onPress: (id: ZoneId, from: SVGGElement) => void;
}) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={zone.label}
      aria-pressed={pressable ? selected : undefined}
      aria-haspopup={pressable ? undefined : "dialog"}
      className="group cursor-pointer outline-none"
      onClick={(event) => onPress(zone.id, event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onPress(zone.id, event.currentTarget);
      }}
    >
      <ellipse cx={at.x} cy={at.y} rx="56" ry="32" fill="none" strokeWidth="3" className="stroke-transparent group-focus-visible:stroke-(--color-focus-ring)" />
      {/* Hides the pitch lines behind the label. */}
      <ellipse cx={at.x} cy={at.y} rx="50" ry="26" fill="var(--color-field-pitch)" />
      <ellipse
        cx={at.x}
        cy={at.y}
        rx="50"
        ry="26"
        fill="var(--color-bg-brand)"
        fillOpacity={(0.12 + Math.min(1, strength) * 0.6).toFixed(2)}
        stroke={selected ? "var(--color-text-primary)" : "var(--color-bg-brand-strong)"}
        strokeWidth={selected ? 4 : 1.5}
        className="transition-[fill-opacity] duration-300 motion-reduce:transition-none"
      />
      <text x={at.x} y={at.y - 4} textAnchor="middle" className="fill-(--color-text-on-light) text-caption-semibold">
        {zone.name}
        <tspan x={at.x} dy="16" fontWeight="700">{zone.detail}</tspan>
      </text>
    </g>
  );
}
