"use client";

import Link from "next/link";
import { useState } from "react";
import { Sheet } from "@/components/raju/Sheet";
import { ShotMap } from "@/components/raju/ShotMap";
import { primaryButton } from "@/components/raju/styles";
import { MEHTA_SUBTITLE, zoneId, zoneRow, type Mode, type ZoneId } from "@/lib/faceTheOver";
import { matchups, raoShots } from "@/lib/matchups";
import { ZoneDetail } from "./ZoneDetail";
import { ZoneGrid, type Cell } from "./ZoneGrid";

/** Bat: where Mehta lands it, opened on the zone's row. Bowl: where Rao scores. */
export function WhereDrawer({ mode, zone, onClose }: { mode: Mode; zone: ZoneId | null; onClose: () => void }) {
  const [cell, setCell] = useState<Cell | null>(null);
  if (mode === "bowl") {
    return (
      <Sheet title="Where Rao scores" height="tall" onClose={onClose}>
        <p className="text-caption text-secondary">Last {raoShots.balls} death balls · illustrative</p>
        <ShotMap name="A Rao" data={raoShots} />
      </Sheet>
    );
  }
  return (
    <Sheet title="Where Mehta bowls" height="tall" onClose={onClose}>
      <p className="mb-3 text-caption text-secondary">{MEHTA_SUBTITLE}</p>
      <ZoneGrid row={zone ? zoneRow[zone] : undefined} selected={cell} onSelect={setCell} />
      <div className="mt-3 mb-4"><ZoneDetail cell={cell} /></div>
      <Link href={`/clips?bowler=mehta${cell ? `&zone=${zoneId(cell.row, cell.col)}` : ""}`} className={primaryButton}>
        Watch {matchups.mehta.clipIds.length} clips
      </Link>
    </Sheet>
  );
}
