import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { whiteCard } from "@/components/raju/styles";

export const metadata: Metadata = { title: "Design tokens" };

// globals.css is the single source of truth, so names, values and comments
// are read from it at build time instead of being repeated here.
const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

const primitives = new Map(
  [...css.matchAll(/(--[\w-]+):\s*(#[0-9A-Fa-f]{6});/g)].map((m) => [m[1], m[2]]),
);

const colors = [
  ...css.matchAll(
    /(--color-(text|bg|border|status|threat|heat|field|runs)-[\w-]+):\s*(.+?);\s*\/\*\s*(.+?)\s*\*\//g,
  ),
].map(([, name, group, raw, usage]) => {
  const primitive = raw.match(/^var\((.+)\)$/)?.[1];
  return {
    name,
    group,
    usage,
    primitive,
    value: primitive ? primitives.get(primitive) : raw,
  };
});

const groups = [
  { id: "text", title: "Text" },
  { id: "bg", title: "Background" },
  { id: "border", title: "Border" },
  { id: "status", title: "Status" },
  { id: "threat", title: "Threat" },
  { id: "heat", title: "Heat map ramp" },
  { id: "field", title: "Ground map" },
  { id: "runs", title: "Runs (spike graph)" },
];

// Written out in full so Tailwind can detect the class names.
const typeClasses = [
  "text-display-score",
  "text-display-story",
  "text-h1",
  "text-h2",
  "text-body-lg",
  "text-body",
  "text-body-relaxed",
  "text-body-medium",
  "text-body-semibold",
  "text-body-bold",
  "text-body-bold-relaxed",
  "text-body-md",
  "text-body-md-medium",
  "text-note",
  "text-caption",
  "text-caption-medium",
  "text-caption-semibold",
  "text-caption-bold",
];

function typeSpec(className: string) {
  const match = css.match(
    new RegExp(
      `@utility ${className} \\{\\s*font-size: (\\d+)px;\\s*line-height: (\\d+)px;\\s*font-weight: (\\d+);`,
    ),
  );
  if (!match) throw new Error(`Type style ${className} not found in globals.css`);
  return `${match[1]}/${match[2]} ${match[3]}`;
}

export default function TokensPage() {
  return (
    <main className="min-h-dvh bg-section">
      <div className="mx-auto max-w-4xl space-y-3 p-3 md:py-8">
      <header className={whiteCard}>
      <h1 className="text-h1 text-heading">Design tokens</h1>
      <p className="mt-1 text-body text-secondary">
        {colors.length} semantic colors and {typeClasses.length} type styles, read
        from app/globals.css.
      </p>
      </header>

      {groups.map((group) => (
        <section key={group.id} className={whiteCard}>
          <h2 className="text-h2 text-heading">{group.title}</h2>
          <ul className="mt-3 grid gap-x-8 md:grid-cols-2">
            {colors
              .filter((color) => color.group === group.id)
              .map((color) => (
                <li
                  key={color.name}
                  className="flex items-start gap-3 border-b border-divider py-3"
                >
                  {/* Translucent colors sit on green, where they are meant to be used. */}
                  <div
                    className={`size-12 shrink-0 overflow-hidden rounded-lg border border-default ${
                      color.primitive ? "" : "bg-brand p-2"
                    }`}
                  >
                    <div
                      className="size-full"
                      style={{ backgroundColor: `var(${color.name})` }}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-body-semibold text-primary wrap-break-word">
                      {color.name}
                    </p>
                    <p className="text-caption text-tertiary">
                      {color.value}
                      {color.primitive && ` · ${color.primitive}`}
                    </p>
                    <p className="text-caption text-secondary">{color.usage}</p>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <section className={whiteCard}>
        <h2 className="text-h2 text-heading">Type styles</h2>
        <ul className="mt-3">
          {typeClasses.map((className) => (
            <li key={className} className="border-b border-divider py-3">
              <p className="text-caption text-tertiary">
                {className} · {typeSpec(className)}
              </p>
              <p className={`mt-1 text-primary ${className}`}>
                India need 24 runs from 18 balls
              </p>
            </li>
          ))}
        </ul>
      </section>
      </div>
    </main>
  );
}
