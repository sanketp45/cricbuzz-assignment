"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AppHeader } from "@/components/raju/AppHeader";
import { BottomNav } from "@/components/raju/BottomNav";
import { ClipCard } from "@/components/raju/ClipRow";
import { Screen, ScreenHeader } from "@/components/raju/Screen";
import { FilterChips } from "@/components/raju/Small";
import { ZONE_LENGTHS, ZONE_LINES, zoneId } from "@/lib/faceTheOver";
import { matchups } from "@/lib/matchups";
import { getClips, mehta, PHOTO_CREDIT, players } from "@/lib/raju-data";

const zoneNames = new Map(
  ZONE_LENGTHS.flatMap((length, row) => ZONE_LINES.map((line, col) => [zoneId(row, col), `${length}, ${line.toLowerCase()}`] as const)),
);
const playerOptions = players.map((player) => ({ value: player.id, label: player.name }));

/** A main tab with a player picker. Opened from a player's page, it shows only his clips, with a way back. */
export function Clips() {
  const params = useSearchParams();
  const [picked, setPicked] = useState(mehta.id);
  const linked = players.find((item) => item.id === params.get("bowler"));
  const player = linked ?? players.find((item) => item.id === picked) ?? mehta;
  const zone = zoneNames.get(params.get("zone") ?? "");
  // The clip you tapped comes first.
  const first = params.get("clip");
  const ids = [...matchups[player.id].clipIds, ...player.watchFor.map((cue) => cue.clipId)];
  const list = getClips([...new Set(first && ids.includes(first) ? [first, ...ids] : ids)]);
  return (
    <Screen grey>
      {linked ? <ScreenHeader title="Clips" parent={`/matchups/${linked.id}`} /> : (
        <>
          <AppHeader title="Clips" />
          <div className="overflow-x-auto border-b border-default bg-page px-3 py-1">
            <div className="w-max"><FilterChips label="Player" options={playerOptions} value={player.id} onChange={setPicked} /></div>
          </div>
        </>
      )}
      <main className="space-y-3 p-3 pb-6">
        <p role="status" className="text-body text-muted">{player.name}{zone && ` · ${zone}`} · {list.length} clips · {PHOTO_CREDIT}</p>
        <ul className="space-y-3">
          {list.map((clip) => <ClipCard key={clip.id} clip={clip} />)}
        </ul>
      </main>
      {!linked && <BottomNav current="Clips" />}
    </Screen>
  );
}
