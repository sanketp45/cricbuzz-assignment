"use client";

import { useProto } from "@/lib/proto-store";
import { GroundMap } from "./GroundMap";
import { Sheet } from "./Sheet";

export function GroundSheet({ onClose }: { onClose: () => void }) {
  const { end, actions } = useProto();
  return (
    <Sheet title="Ground plan" onClose={onClose}>
      <GroundMap end={end} onEndChange={(next) => actions.update({ end: next })} />
    </Sheet>
  );
}
