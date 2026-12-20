"use client";

import { useEffect, useRef, useState } from "react";
import { getReadinessStage, PART_MAX, readinessDetails, readinessParts, type Readiness } from "@/lib/raju-data";
import { variants, type ReadinessVariant } from "./variants";

/** Moves to new values over 600ms. Jumps straight there with reduced motion. */
function useAnimated(target: number[]) {
  const [shown, setShown] = useState(target);
  const latest = useRef(target);
  const key = target.join();
  useEffect(() => {
    const to = key.split(",").map(Number);
    const from = latest.current;
    if (from.join() === key) return;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 600;
    let start: number | undefined;
    let frame = 0;
    const tick = (now: number) => {
      start ??= now;
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - (1 - progress) ** 3;
      latest.current = progress === 1 ? to : to.map((value, i) => from[i] + (value - from[i]) * eased);
      setShown(latest.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return shown;
}

const partColors = ["var(--color-heat-6)", "var(--color-heat-4)", "var(--color-heat-3)", "var(--color-heat-1)"];
const starts = (values: number[]) => values.map((_, i) => values.slice(0, i).reduce((a, b) => a + b, 0));

function Arcs({ values, d, width = 14 }: { values: number[]; d: string; width?: number }) {
  const offsets = starts(values);
  return (
    <g fill="none" strokeWidth={width}>
      <path d={d} pathLength="100" stroke="var(--color-bg-muted)" />
      {values.map((value, i) => (
        <path key={i} d={d} pathLength="100" stroke={partColors[i]} strokeDasharray={`${Math.max(0, value - 0.8)} 100`} strokeDashoffset={-offsets[i]} />
      ))}
    </g>
  );
}

export function ReadinessRing({ parts, note, variant = variants.readinessRing }: { parts: Readiness; note?: string; variant?: ReadinessVariant }) {
  const values = useAnimated(parts);
  // Adds up the rounded parts, so the points shown always match the score, even mid animation.
  const score = values.reduce((a, b) => a + Math.round(b), 0);
  const total = parts.reduce((a, b) => a + b, 0);
  const label = `Readiness ${total} out of 100`;

  const number = (
    <>
      <span data-testid="readiness" className="text-display-score text-heading">{score}</span>
      <span className="text-caption text-secondary">out of 100</span>
    </>
  );
  const legend = (
    <dl className={variant === "bar" ? "grid grid-cols-2 gap-x-6 gap-y-1" : "w-full min-w-0 flex-1"}>
      {readinessParts.map((part, i) => (
        <div key={part} className="flex items-center gap-2 py-1">
          <span aria-hidden="true" className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: partColors[i] }} />
          <dt className="flex-1 text-body text-primary">{part}</dt>
          <dd className="text-body-semibold text-primary">{Math.round(values[i])}</dd>
        </div>
      ))}
    </dl>
  );

  if (variant === "donut") {
    return (
      <div>
        <h2 className="text-h2 text-heading">Match readiness</h2>
        {note && <p className="mt-0.5 text-body text-secondary">{note}</p>}
        <div className="mt-5 flex items-center gap-6">
          <svg role="img" aria-label={label} viewBox="0 0 144 144" className="size-28 shrink-0">
            <Arcs values={values} width={22} d="M72 12a60 60 0 1 1 0 120a60 60 0 1 1 0-120" />
          </svg>
          <div>
            <p className="text-caption tracking-widest text-secondary uppercase">Readiness score</p>
            <p className="text-display-score text-heading"><span data-testid="readiness">{score}</span><span className="text-body text-secondary">/100</span></p>
            <p className="text-body-semibold text-primary">{getReadinessStage(total)}</p>
          </div>
        </div>
        <dl className="mt-5 space-y-3">
          {readinessParts.map((part, i) => (
            <div key={part} className="flex items-baseline gap-2">
              <dt className="flex items-baseline gap-2 text-body text-primary">
                <span aria-hidden="true" className="size-4 shrink-0 translate-y-0.5 rounded-sm" style={{ backgroundColor: partColors[i] }} />
                {part} <span className="text-secondary">{readinessDetails[i]}</span>
              </dt>
              <span aria-hidden="true" className="flex-1 border-b-2 border-dotted border-strong" />
              <dd className="text-body-semibold text-primary">{Math.round(values[i])}<span className="text-body text-secondary">/{PART_MAX}</span></dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  if (variant === "solid") {
    return (
      <div className="flex items-center gap-4">
        <div className="relative size-19 shrink-0">
          <svg role="img" aria-label={label} viewBox="0 0 76 76" className="block w-full -rotate-90 fill-none" strokeWidth="7">
            <circle cx="38" cy="38" r="34" stroke="var(--color-border-divider)" />
            <circle cx="38" cy="38" r="34" pathLength="100" stroke="var(--color-bg-brand)" strokeLinecap="round" strokeDasharray={`${values.reduce((a, b) => a + b, 0)} 100`} />
          </svg>
          <span data-testid="readiness" className="absolute inset-0 flex items-center justify-center text-display-score text-heading">{score}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-h2 text-heading">Readiness</h2>
          {note && <p className="text-body text-secondary">{note}</p>}
          <dl className="mt-1 grid grid-cols-2 gap-x-2">
            {readinessParts.map((part, i) => (
              <div key={part} className="flex gap-1 text-caption text-secondary">
                <dt>{part}</dt>
                <dd>{Math.round(values[i])}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    );
  }

  if (variant === "bar") {
    return (
      <div>
        <p className="mb-2 flex items-baseline gap-2">{number}</p>
        <div role="img" aria-label={label} className="mb-3 flex h-4 gap-0.5 overflow-hidden rounded-full bg-muted">
          {values.map((value, i) => <div key={i} style={{ width: `${value}%`, backgroundColor: partColors[i] }} />)}
        </div>
        {legend}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-52 shrink-0">
        <svg role="img" aria-label={label} viewBox="0 0 144 80" className="block w-full">
          <Arcs values={values} d="M10 72a62 62 0 0 1 124 0" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">{number}</div>
      </div>
      {legend}
    </div>
  );
}
