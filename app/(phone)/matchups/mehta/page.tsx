import type { Metadata } from "next";
import { MehtaMatchup } from "./MehtaMatchup";

export const metadata: Metadata = { title: "Raju vs R Mehta" };

export default function MehtaPage() {
  return <MehtaMatchup />;
}
