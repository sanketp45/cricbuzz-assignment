import Image from "next/image";

/** A short note from someone in the team, like a chat. */
export function Message({ from }: { from: { name: string; role: string; image: string; note: string } }) {
  return (
    <div className="flex gap-3">
      <Image src={from.image} alt="" unoptimized width={40} height={40} loading="eager" className="size-10 shrink-0 rounded-full object-cover" />
      <div className="min-w-0 flex-1">
        <p className="text-body-semibold text-primary">{from.name} <span className="text-caption text-secondary">({from.role})</span></p>
        <p className="mt-1.5 rounded-xl rounded-tl-none bg-section px-3 py-2.5 text-body text-primary">{from.note}</p>
      </div>
    </div>
  );
}
