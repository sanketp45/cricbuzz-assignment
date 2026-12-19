/**
 * Full-width screen on mobile. From the md breakpoint up, a 375x812 phone
 * centered on a light grey page. On desktop, contain-layout keeps `fixed`
 * children (bottom bars, sheets) inside the frame.
 */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="print:hidden md:flex md:min-h-dvh md:items-center md:justify-center md:bg-muted md:py-8">
      <div className="md:bg-inverse md:h-[812px] md:w-[375px] md:shrink-0 md:overflow-hidden md:rounded-3xl md:shadow-xl md:ring-8 md:ring-(--color-bg-inverse) md:contain-layout">
        <div
          data-phone-scroll
          className="flex min-h-dvh flex-col overflow-x-clip md:h-full md:min-h-0 md:overflow-x-hidden md:overflow-y-auto"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
