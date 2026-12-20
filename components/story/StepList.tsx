import Link from "next/link";
import { Icon } from "@/components/raju/Icons";
import { focusOnDark } from "@/components/raju/styles";
import { chapters } from "@/lib/story";

/** The journey as five rows. Any of them can be opened. */
export function StepList({ href, onOpen }: { href: (index: number) => string; onOpen?: (index: number) => void }) {
  return (
    <ol className="divide-y divide-(--color-border-story) border-y border-story">
      {chapters.map((chapter, i) => (
        <li key={chapter.state}>
          <Link href={href(i)} onClick={() => onOpen?.(i)} className={`flex min-h-16 items-center gap-3 rounded-lg ${focusOnDark}`}>
            <span aria-hidden="true" className="w-5 text-h2">{i + 1}</span>
            <span className="flex-1">
              <span className="block text-body-md-medium">{chapter.title}</span>
              <span className="block text-body">{chapter.moment}</span>
            </span>
            <Icon name="chevron" className="size-4" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
