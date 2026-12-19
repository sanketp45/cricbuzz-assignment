import type { Metadata } from "next";
import { Suspense } from "react";
import { Clips } from "./Clips";

export const metadata: Metadata = { title: "Clips" };

export default function ClipsPage() {
  return (
    <Suspense>
      <Clips />
    </Suspense>
  );
}
