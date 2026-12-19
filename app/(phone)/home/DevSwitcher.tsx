"use client";

import Link from "next/link";
import { focusRing } from "@/components/raju/styles";
import { useProto } from "@/lib/proto-store";
import { homeStates, type HomeState } from "@/lib/raju-data";

/** Demo controls. Add demo=0 to the address to hide them. */
export function DevSwitcher({ state }: { state: HomeState }) {
  const { actions } = useProto();
  const chip = `flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-caption ${focusRing}`;
  return (
    <nav aria-label="Demo controls" className="border-t border-divider px-2 pt-1 pb-3">
      <div className="flex justify-between">
        {(Object.keys(homeStates) as HomeState[]).map((key) => (
          <Link key={key} href={`/home?state=${key}`} replace aria-current={key === state ? "page" : undefined} className={`${chip} ${key === state ? "font-semibold text-primary underline underline-offset-4" : "text-secondary"}`}>
            {homeStates[key].name}
          </Link>
        ))}
        <button type="button" onClick={actions.resetDemo} className={`${chip} text-link`}>Reset demo</button>
      </div>
    </nav>
  );
}
