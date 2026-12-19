import type { Metadata } from "next";
import { Ground } from "./Ground";

export const metadata: Metadata = { title: "Ground" };

export default function GroundPage() {
  return <Ground />;
}
