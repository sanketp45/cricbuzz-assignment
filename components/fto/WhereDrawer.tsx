"use client";

import Link from "next/link";
import { useState } from "react";
import { ScoringZones } from "@/components/raju/ScoringZones";
import { Sheet } from "@/components/raju/Sheet";
import { primaryButton } from "@/components/raju/styles";
import { MEHTA_SUBTITLE, raoZones, zoneId, zoneRow, type Mode, type ZoneId } from "@/lib/faceTheOver";
import { clips } from "@/lib/raju-data";
import { ZoneDetail } from "./ZoneDetail";
import { ZoneGrid, type Cell } from "./ZoneGrid";

/** Bat: where Mehta lands it, opened on the zone's row. Bowl: where Rao scores. */
export function WhereDrawer({ mode, zone, onClose }: { mode: Mode; zone: ZoneId | null; onClose: () => void }) {
  const [cell, setCell] = useState<Cell | null>(null);
  if (mode === "bowl") {
    return (
      <Sheet title="Where Rao scores" height="tall" onClose={onClose}>
        <p className="mb-2 text-caption text-secondary">Last 96 death balls · illustrative</p>
        <ScoringZones title="Where A Rao scores" data={raoZones} />
      </Sheet>
    );
  }
  return (
    <Sheet title="Where Mehta bowls" height="tall" onClose={onClose}>
      <p className="mb-3 text-caption text-secondary">{MEHTA_SUBTITLE}</p>
      <ZoneGrid row={zone ? zoneRow[zone] : undefined} selected={cell} onSelect={setCell} />
      <div className="mt-3 mb-4"><ZoneDetail cell={cell} /></div>
      <Link href={`/clips?bowler=mehta${cell ? `&zone=${zoneId(cell.row, cell.col)}` : ""}`} className={primaryButton}>
        Watch {clips.length} clips
      </Link>
    </Sheet>
  );
}
