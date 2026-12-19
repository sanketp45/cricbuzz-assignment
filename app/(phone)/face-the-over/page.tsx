import type { Metadata } from "next";
import { FaceTheOver } from "./FaceTheOver";

export const metadata: Metadata = { title: "Face the over" };

export default function FaceTheOverPage() {
  return <FaceTheOver />;
}
