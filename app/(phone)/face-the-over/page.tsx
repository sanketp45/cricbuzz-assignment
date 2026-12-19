import type { Metadata } from "next";
import { ScenarioPicker } from "@/components/fto/ScenarioPicker";

export const metadata: Metadata = { title: "Face the over" };

export default function FaceTheOverPage() {
  return <ScenarioPicker />;
}
