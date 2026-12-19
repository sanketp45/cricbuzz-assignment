/** Class strings shared by buttons and links. All are at least 44px tall. */
const base =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-center text-body-semibold transition-colors";

export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-(--color-text-link) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg-page)";
export const focusOnGreen =
  "outline-none focus-visible:ring-2 focus-visible:ring-(--color-text-inverse)";

/* The strong green keeps small white labels at AA contrast. */
export const primaryButton = `${base} ${focusRing} bg-brand-strong text-inverse active:opacity-90`;
export const secondaryButton = `${base} ${focusRing} border border-strong bg-page text-primary active:bg-muted`;
/** White card for grey pages. */
export const whiteCard = "rounded-xl bg-page p-4 shadow-xs";
export const card = "rounded-2xl border border-default bg-subtle p-4";
