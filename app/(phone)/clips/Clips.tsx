"use client";

import { useSearchParams } from "next/navigation";
import { ClipCard } from "@/components/raju/ClipRow";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { ZONE_LENGTHS, ZONE_LINES, zoneId } from "@/lib/faceTheOver";
import { matchups } from "@/lib/matchups";
import { getClips, mehta, PHOTO_CREDIT, players } from "@/lib/raju-data";

const zoneNames = new Map(
  ZONE_LENGTHS.flatMap((length, row) => ZONE_LINES.map((line, col) => [zoneId(row, col), `${length}, ${line.toLowerCase()}`] as const)),
);

/** Placeholder list. The zone only changes the heading for now. */
export function Clips() {
  const params = useSearchParams();
  const zone = zoneNames.get(params.get("zone") ?? "");
  const id = params.get("bowler") ?? "";
  const player = players.find((item) => item.id === id) ?? mehta;
  // The clip you tapped comes first.
  const first = params.get("clip");
  const ids = [...matchups[player.id].clipIds, ...player.watchFor.map((cue) => cue.clipId)];
  const list = getClips([...new Set(first && ids.includes(first) ? [first, ...ids] : ids)]);
  return (
    <Screen grey>
      <ScreenHeader title="Clips" previous />
      <main className="space-y-3 p-3 pb-6">
        <p className="text-body text-muted">{player.name}{zone && ` · ${zone}`} · {list.length} clips · {PHOTO_CREDIT}</p>
        <ul className="space-y-3">
          {list.map((clip) => <ClipCard key={clip.id} clip={clip} />)}
        </ul>
      </main>
    </Screen>
  );
}
