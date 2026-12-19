const STEPS = 8;

/** Fill for a value on the green ramp, or undefined for none. */
export function heatColor(value: number, max: number) {
  if (value <= 0) return undefined;
  return `var(--color-heat-${Math.max(1, Math.ceil((value / max) * STEPS))})`;
}

export function HeatLegend({ low, high }: { low: string; high: string }) {
  return (
    <span className="flex items-center gap-1.5 text-caption text-secondary">
      {low}
      <span aria-hidden="true" className="flex">
        {Array.from({ length: STEPS }, (_, i) => (
          <span key={i} className="h-2.5 w-2.5" style={{ backgroundColor: `var(--color-heat-${i + 1})` }} />
        ))}
      </span>
      {high}
    </span>
  );
}
