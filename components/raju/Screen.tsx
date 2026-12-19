"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProto } from "@/lib/proto-store";
import { Icon } from "./Icons";
import { IllustrativeLabel } from "./Small";
import { focusRing } from "./styles";

/** The frame scrolls on desktop, the window scrolls on a phone. */
export function scrollToTop() {
  document.querySelector("[data-phone-scroll]")?.scrollTo(0, 0);
  if (matchMedia("(max-width: 767px)").matches) window.scrollTo(0, 0);
}

/** Page wrapper: starts at the top each visit and slides in. */
export function Screen({ from = "right", grey = false, children }: {
  from?: "left" | "right";
  /** Grey page, for screens built from white cards. */
  grey?: boolean;
  children: React.ReactNode;
}) {
  useEffect(scrollToTop, []);
  return (
    <div className={`flex flex-1 flex-col text-primary ${grey ? "bg-section" : "bg-page"}`}>
      <div className={`flex flex-1 flex-col ${from === "left" ? "motion-safe:animate-enter-left" : "motion-safe:animate-enter-right"}`}>
        {children}
      </div>
    </div>
  );
}

export function ScreenHeader({ title, caption, backTo, previous = false }: {
  title: string;
  caption?: string;
  backTo?: { href: string; label: string };
  /** Go back to wherever the visitor came from, with Home as the fallback. */
  previous?: boolean;
}) {
  const { homeHref } = useProto();
  const router = useRouter();
  const back = backTo ?? { href: homeHref, label: "Back to Home" };
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-1 border-b border-default bg-page pr-4 pl-1">
      <Link
        href={back.href}
        aria-label={previous ? "Back" : back.label}
        onClick={(event) => {
          if (!previous || window.history.length < 2) return;
          event.preventDefault();
          router.back();
        }}
        className={`flex size-11 shrink-0 items-center justify-center rounded-full ${focusRing}`}>
        <Icon name="back" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className={`truncate text-heading ${caption ? "text-body-bold" : "text-h2"}`}>{title}</h1>
        {caption && <p className="text-caption text-secondary">{caption}</p>}
      </div>
      <IllustrativeLabel />
    </header>
  );
}
