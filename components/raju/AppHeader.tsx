"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "./Avatar";
import { Icon } from "./Icons";
import { SeasonSheet } from "./SeasonSheet";
import { Sheet } from "./Sheet";
import { focusOnGreen, focusRing } from "./styles";

const menu = [
  { href: "/match-day-card", label: "Match day card" },
  { href: "/matchups", label: "Matchups" },
  { href: "/clips", label: "Clips" },
  { href: "/ground", label: "Ground" },
  { href: "/practice", label: "Practice" },
];

/** Green header for the main tabs. */
export function AppHeader({ title }: { title: string }) {
  const [open, setOpen] = useState<"menu" | "form" | null>(null);
  const close = () => setOpen(null);
  const row = `flex min-h-12 w-full items-center rounded-lg text-body-medium text-primary ${focusRing}`;
  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between bg-brand px-2 text-inverse">
        <button type="button" aria-label="Open menu" onClick={() => setOpen("menu")} className={`flex size-11 items-center justify-center rounded-full ${focusOnGreen}`}>
          <Icon name="menu" />
        </button>
        <h1 className="text-h1">{title}</h1>
        <button type="button" aria-label="Open my form" onClick={() => setOpen("form")} className={`flex size-11 items-center justify-center rounded-full ${focusOnGreen}`}>
          <Avatar id="raju" className="size-8" />
        </button>
      </header>
      {open === "form" && <SeasonSheet onClose={close} />}
      {open === "menu" && (
        <Sheet title="Menu" onClose={close}>
          <ul className="divide-y divide-(--color-border-divider)">
            {menu.map((item) => <li key={item.href}><Link href={item.href} onClick={close} className={row}>{item.label}</Link></li>)}
          </ul>
        </Sheet>
      )}
    </>
  );
}
