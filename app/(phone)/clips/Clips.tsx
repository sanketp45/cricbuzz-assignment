"use client";

import { useSearchParams } from "next/navigation";
import { ClipCard } from "@/components/raju/ClipRow";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { ZONE_LENGTHS, ZONE_LINES, zoneId } from "@/lib/faceTheOver";
import { clips, mehta } from "@/lib/raju-data";

const zoneNames = new Map(
  ZONE_LENGTHS.flatMap((length, row) => ZONE_LINES.map((line, col) => [zoneId(row, col), `${length}, ${line.toLowerCase()}`] as const)),
);

/** Placeholder list. The zone only changes the heading for now. */
export function Clips() {
  const zone = zoneNames.get(useSearchParams().get("zone") ?? "");
  return (
    <Screen grey>
      <ScreenHeader title="Clips" previous />
      <main className="space-y-3 p-3 pb-6">
        <p className="text-body text-muted">{mehta.name}{zone && ` · ${zone}`} · {clips.length} placeholder clips</p>
        <ul className="space-y-3">
          {clips.map((clip) => <ClipCard key={clip.title} clip={clip} />)}
        </ul>
      </main>
    </Screen>
  );
}
