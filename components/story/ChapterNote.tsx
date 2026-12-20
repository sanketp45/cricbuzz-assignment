import type { Chapter } from "@/lib/story";

/** The black note from the Figma file: why this step looks the way it does. */
export function ChapterNote({ chapter, index, total }: { chapter: Chapter; index: number; total: number }) {
  const facts = [["Raju’s job", chapter.job], ["What the app does", chapter.app], ["He moves on when", chapter.movesOn]];
  return (
    <>
      <p className="text-body-semibold">Step {index + 1} of {total} · {chapter.moment}</p>
      <h2 className="mt-1 text-display-score">{chapter.title}</h2>
      <p className="mt-3 text-body-md">{chapter.why}</p>
      <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-story pt-4">
        {facts.map(([term, detail]) => (
          <div key={term}>
            <dt className="text-body-bold">{term}</dt>
            <dd className="text-body">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 rounded-xl bg-story px-4 py-3 text-body"><strong className="font-bold">Try it:</strong> {chapter.tryThis}</p>
    </>
  );
}
