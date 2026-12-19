"use client";

import Link from "next/link";
import { useState } from "react";
import { PitchMap, type Zone } from "@/components/raju/PitchMap";
import { Sheet } from "@/components/raju/Sheet";
import { ConfidenceBadge, IllustrativeLabel } from "@/components/raju/Small";
import { focusRing, primaryButton, secondaryButton } from "@/components/raju/styles";
import {
  getMehtaZones, likelyDeliveries, SMALL_SAMPLE, ZONE_LENGTHS, ZONE_LINES, zoneId, zoneRecords, type DeliveryFilter, type OverFilter,
} from "@/lib/faceTheOver";
import { clips } from "@/lib/raju-data";

const deliveries = [{ id: "all", label: "All" }, ...likelyDeliveries] as { id: DeliveryFilter; label: string }[];

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className={`min-h-11 min-w-11 shrink-0 rounded-full border px-3 text-caption-semibold whitespace-nowrap ${focusRing} ${pressed ? "border-(--color-bg-brand-strong) bg-brand-strong text-inverse" : "border-strong bg-subtle text-primary"}`}>
      {children}
    </button>
  );
}

export function MehtaDrawer({ delivery, onDelivery, onClose }: {
  delivery: DeliveryFilter;
  onDelivery: (delivery: DeliveryFilter) => void;
  onClose: () => void;
}) {
  const [over, setOver] = useState<OverFilter>(null);
  const [dew, setDew] = useState(false);
  const [zone, setZone] = useState<Zone | null>(null);
  const { cells, subtitle } = getMehtaZones({ delivery, over, dew });
  const toggleOver = (value: "18" | "20") => setOver(over === value ? null : value);
  const name = zone && `${ZONE_LENGTHS[zone.row]}, ${ZONE_LINES[zone.col].toLowerCase()}`;
  const record = zone && zoneRecords[zone.row][zone.col];
  const what = delivery === "all" ? "balls" : `${deliveries.find((d) => d.id === delivery)!.label.toLowerCase()} balls`;

  return (
    <Sheet title="Where Mehta bowls" badge={<IllustrativeLabel />} onClose={onClose}>{(close) => <>
      <p className="text-caption text-secondary">{subtitle}</p>
      <div role="group" aria-label="Delivery type" className="relative -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-0.5">
        {deliveries.map((item) => <Chip key={item.id} pressed={item.id === delivery} onClick={() => onDelivery(item.id)}>{item.label}</Chip>)}
      </div>
      <div role="group" aria-label="Conditions" className="mt-2 flex gap-2">
        <Chip pressed={over === "18"} onClick={() => toggleOver("18")}>Over 18</Chip>
        <Chip pressed={over === "20"} onClick={() => toggleOver("20")}>Over 20</Chip>
        <Chip pressed={dew} onClick={() => setDew(!dew)}>Dew</Chip>
      </div>

      <div className="mt-3"><PitchMap size="large" cells={cells} selected={zone} onSelect={setZone} /></div>

      <div aria-live="polite" className="mt-4 rounded-xl border border-default bg-subtle p-4">
        {zone && record ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-body-bold text-heading">{name}</h3>
              <p className="text-caption text-secondary">{cells[zone.row][zone.col]}% of his {what}</p>
            </div>
            <dl className="mt-3 mb-3 grid grid-cols-3 gap-2">
              {[["Your SR", Math.round((record.runs / record.balls) * 100)], ["Outs", record.outs], ["Dot balls", `${Math.round((record.dots / record.balls) * 100)}%`]].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-caption text-secondary">{label}</dt>
                  <dd className="text-h1 text-heading">{value}</dd>
                </div>
              ))}
            </dl>
            <ConfidenceBadge>Based on {record.balls} {record.balls === 1 ? "ball" : "balls"} vs similar types{record.balls < SMALL_SAMPLE && ". Small sample"}</ConfidenceBadge>
            <p className="mt-3 text-body-medium text-primary">{record.tip}</p>
          </>
        ) : (
          <p className="text-body text-secondary">Tap a zone to see your record there.</p>
        )}
      </div>

      <Link href={`/clips?bowler=mehta${zone ? `&zone=${zoneId(zone.row, zone.col)}` : ""}`} className={`mt-4 ${primaryButton}`}>
        Watch {clips.length} clips
      </Link>
      <button type="button" onClick={close} className={`mt-2 ${secondaryButton}`}>Close</button>
    </>}</Sheet>
  );
}
