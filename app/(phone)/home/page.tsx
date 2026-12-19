import type { Metadata } from "next";
import { Suspense } from "react";
import { Home } from "./Home";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  // The state is in the query string, so it is only known in the browser.
  return (
    <Suspense fallback={<div className="h-44 bg-brand-strong" />}>
      <Home />
    </Suspense>
  );
}
