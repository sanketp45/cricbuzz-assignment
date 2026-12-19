import Image from "next/image";
import { getClips, type clips } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { focusRing } from "./styles";

export function ClipCard({ clip, className = "" }: { clip: (typeof clips)[number]; className?: string }) {
  return (
    <li className={`${className} overflow-hidden rounded-lg border border-default bg-page shadow-xs`}>
      <div className="relative">
        <Image src={clip.image} alt="" width={750} height={422} loading="eager" className="block aspect-video w-full object-cover" />
        <span className="absolute inset-0 m-auto flex size-10 items-center justify-center rounded-full bg-page text-brand-strong shadow-sm">
          <Icon name="play" className="size-5" />
        </span>
        <span className="absolute right-2 bottom-2 rounded-sm bg-inverse px-1.5 py-0.5 text-caption-semibold text-inverse">{clip.length}</span>
      </div>
      <div className="border-t border-default p-3">
        <h3 className="text-body-semibold text-heading">{clip.title}</h3>
        <p className="mt-1 text-caption text-secondary">{clip.detail}</p>
      </div>
    </li>
  );
}

/** Swipe row. Card width leaves half of the next clip in view. */
export function ClipRow({ ids }: { ids: string[] }) {
  return (
    <div role="group" aria-label="Clips" tabIndex={0} className={`relative -mx-4 snap-x scroll-px-4 overflow-x-auto px-4 pb-1 ${focusRing}`}>
      <ul className="flex w-max gap-3">
        {getClips(ids).map((clip) => (
          <ClipCard key={clip.id} clip={clip} className="w-54 snap-start" />
        ))}
      </ul>
    </div>
  );
}
