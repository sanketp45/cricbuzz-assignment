/** Class strings shared by buttons and links. All are at least 44px tall. */
const base =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-center text-body-semibold transition-colors";

export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-(--color-text-link) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg-page)";
export const focusOnGreen =
  "outline-none focus-visible:ring-2 focus-visible:ring-(--color-text-inverse)";

/** For the black story notes, outside Raju's app. */
export const focusOnDark =
  "outline-none focus-visible:ring-2 focus-visible:ring-(--color-text-inverse) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg-story-card)";
const storyBase = `flex min-h-12 items-center justify-center rounded-xl px-5 text-center text-body-semibold ${focusOnDark}`;
export const storyButton = `${storyBase} bg-page text-primary active:bg-muted`;
export const storyButtonQuiet = `${storyBase} border border-(--color-text-inverse) text-inverse active:bg-story`;

/* The strong green keeps small white labels at AA contrast. */
export const primaryButton = `${base} ${focusRing} bg-brand-strong text-inverse active:opacity-90`;
/* Same green as the primary button, 4.9:1 on white and 4.7:1 while pressed. */
export const secondaryButton = `${base} ${focusRing} border border-(--color-bg-brand-strong) bg-page text-brand-strong active:bg-subtle`;
/** White card for grey pages. */
export const whiteCard = "rounded-xl bg-page p-4 shadow-xs";
