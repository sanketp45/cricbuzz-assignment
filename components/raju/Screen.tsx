"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProto } from "@/lib/proto-store";
import { Icon } from "./Icons";
import { focusRing } from "./styles";

/** The frame scrolls on desktop, the window scrolls on a phone. */
export function scrollToTop() {
  document.querySelector("[data-phone-scroll]")?.scrollTo(0, 0);
  if (matchMedia("(max-width: 767px)").matches) window.scrollTo(0, 0);
}

/** The pages opened inside the app, so Back never leaves it or goes round in a loop. */
let trail: string[] = [];

function track() {
  const here = location.pathname + location.search;
  if (trail.at(-2) === here) trail.pop();
  else if (trail.at(-1) !== here) trail.push(here);
}

/** Goes to the page before, or to the parent page when this one was opened directly. */
export function useGoBack(parent: string) {
  const router = useRouter();
  return (event: React.MouseEvent) => {
    event.preventDefault();
    if (trail.length > 1) return router.back();
    trail = [];
    router.replace(parent);
  };
}

/** Page wrapper: starts at the top each visit and slides in. */
export function Screen({ from = "right", grey = false, children }: {
  from?: "left" | "right";
  /** Grey page, for screens built from white cards. */
  grey?: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    scrollToTop();
    track();
  }, []);
  return (
    <div className={`flex flex-1 flex-col text-primary ${grey ? "bg-section" : "bg-page"}`}>
      <div className={`flex flex-1 flex-col ${from === "left" ? "motion-safe:animate-enter-left" : "motion-safe:animate-enter-right"}`}>
        {children}
      </div>
    </div>
  );
}

export function ScreenHeader({ title, caption, backTo, parent }: {
  title: string;
  caption?: string;
  backTo?: { href: string; label: string };
  /** Go back to wherever the visitor came from. This page is used when there is none. */
  parent?: string;
}) {
  const { homeHref } = useProto();
  const back = parent ? { href: parent, label: "Back" } : backTo ?? { href: homeHref, label: "Back to Home" };
  const goBack = useGoBack(back.href);
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-1 border-b border-default bg-page pr-4 pl-1">
      <Link
        href={back.href}
        aria-label={back.label}
        onClick={parent ? goBack : undefined}
        className={`flex size-11 shrink-0 items-center justify-center rounded-full ${focusRing}`}>
        <Icon name="back" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className={`truncate text-heading ${caption ? "text-body-bold" : "text-h2"}`}>{title}</h1>
        {caption && <p className="text-caption text-secondary">{caption}</p>}
      </div>
    </header>
  );
}
