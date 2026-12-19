import { ConfidenceBadge } from "@/components/raju/Small";
import { ZONE_LENGTHS, ZONE_LINES, zoneRecords, zoneShares } from "@/lib/faceTheOver";
import { LEFT_ARM_SAMPLE } from "@/lib/raju-data";
import type { Cell } from "./ZoneGrid";

/** Your record in the cell you tapped. */
export function ZoneDetail({ cell }: { cell: Cell | null }) {
  const record = cell && zoneRecords[cell.row][cell.col];
  return (
    <div aria-live="polite" className="flex min-h-29 flex-col justify-center rounded-xl border border-default bg-subtle px-4 py-3">
      {cell && record ? (
        <>
          <h3 className="text-body-bold text-heading">{ZONE_LENGTHS[cell.row]}, {ZONE_LINES[cell.col].toLowerCase()}</h3>
          <dl className="mt-1 mb-2 grid grid-cols-3 gap-2">
            {[["Of his balls", `${zoneShares[cell.row][cell.col]}%`], ["Your SR", record.sr], ["Your outs", record.outs]].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-caption text-secondary">{label}</dt>
                <dd className="text-h2 text-heading">{value}</dd>
              </div>
            ))}
          </dl>
          <ConfidenceBadge>{LEFT_ARM_SAMPLE}</ConfidenceBadge>
        </>
      ) : (
        <p className="text-center text-body text-secondary">Tap a cell to see your record in that zone</p>
      )}
    </div>
  );
}
