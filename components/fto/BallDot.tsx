"use client";

import { useEffect, useEffectEvent, useRef } from "react";

export interface Point { x: number; y: number }

const RADIUS = 7;
const START_RADIUS = 3;
const place = ({ x, y }: Point, radius: number) => `translate(${x}px, ${y}px) scale(${radius / RADIUS})`;

/** The ball in flight: 600ms, growing as it comes. With reduced motion it is simply there. */
export function BallDot({ from, to, landed, onLand }: { from: Point; to: Point; landed: boolean; onLand: () => void }) {
  const dot = useRef<SVGGElement>(null);
  const fly = useEffectEvent(() => {
    if (landed) return;
    if (!dot.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return onLand();
    const flight = dot.current.animate(
      [{ transform: place(from, START_RADIUS) }, { transform: place(to, RADIUS) }],
      { duration: 600, easing: "ease-in" },
    );
    flight.onfinish = onLand;
    return () => flight.cancel();
  });
  useEffect(() => fly(), []);

  return (
    <g ref={dot} data-testid="ball" className="pointer-events-none" style={{ transform: place(to, RADIUS) }}>
      <circle r={RADIUS} fill="var(--color-field-line)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
    </g>
  );
}
