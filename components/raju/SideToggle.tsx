"use client";

import { useProto } from "@/lib/proto-store";
import { sideLabels } from "@/lib/raju-data";
import { SegmentedToggle } from "./Small";

const options = [
  { value: "first", label: sideLabels.first },
  { value: "chase", label: sideLabels.chase },
] as const;

export function SideToggle() {
  const { side, actions } = useProto();
  return <SegmentedToggle label="Match situation" options={options} value={side} onChange={(value) => actions.update({ side: value })} />;
}
