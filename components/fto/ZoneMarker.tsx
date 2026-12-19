"use client";

import { useEffect, useRef } from "react";
import type { ZoneId } from "@/lib/faceTheOver";
import type { Point } from "./BallDot";
import type { PitchZone } from "./PitchView";

const HOLD_MS = 450;

/** One landing zone. Dark text stays readable because the fill never goes past 75%. */
export function ZoneMarker({ zone, at, strength, selected, pressable, onPress, onHold }: {
  zone: PitchZone;
  at: Point;
  /** 0 to 1 */
  strength: number;
  selected: boolean;
  /** True when a tap selects, false when it opens the drawer. */
  pressable: boolean;
  onPress: (id: ZoneId, from: SVGGElement) => void;
  onHold?: (id: ZoneId, from: SVGGElement) => void;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={zone.label}
      aria-pressed={pressable ? selected : undefined}
      aria-haspopup={pressable ? undefined : "dialog"}
      className="group cursor-pointer outline-none"
      onPointerDown={(event) => {
        held.current = false;
        if (!onHold) return;
        const from = event.currentTarget;
        stop();
        timer.current = setTimeout(() => { held.current = true; onHold(zone.id, from); }, HOLD_MS);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
      onClick={(event) => {
        // The click that ends a long press must not also select.
        if (!held.current) onPress(zone.id, event.currentTarget);
        held.current = false;
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onPress(zone.id, event.currentTarget);
      }}
    >
      <ellipse cx={at.x} cy={at.y} rx="62" ry="32" fill="none" strokeWidth="3" className="stroke-transparent group-focus-visible:stroke-(--color-text-link)" />
      <ellipse
        cx={at.x}
        cy={at.y}
        rx="56"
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
