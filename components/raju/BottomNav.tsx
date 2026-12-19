"use client";

import Link from "next/link";
import { useProto } from "@/lib/proto-store";
import { Icon } from "./Icons";
import { focusRing } from "./styles";

export function BottomNav({ current }: { current: "Home" | "Matchups" | "Practice" }) {
  const { homeHref } = useProto();
  const items = [
    { href: homeHref, label: "Home", icon: "home" },
    { href: "/matchups", label: "Matchups", icon: "people" },
    { href: "/face-the-over", label: "Face the over", icon: "over" },
    { href: "/practice", label: "Practice", icon: "calendar" },
  ] as const;
  return (
    <nav aria-label="Main" className="sticky bottom-0 z-10 mt-auto grid shrink-0 grid-cols-4 border-t border-default bg-page pb-[env(safe-area-inset-bottom)]">
      {items.map((item) => {
        const active = item.label === current;
        return (
          <Link key={item.label} href={item.href} aria-current={active ? "page" : undefined} className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-lg ${focusRing} ${active ? "text-caption-semibold text-brand-strong" : "text-caption text-secondary"}`}>
            <Icon name={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
