import Image from "next/image";
import { getPhoto } from "@/lib/raju-data";

/** Decorative: the name is always written next to it. */
export function Avatar({ id, className = "size-10" }: { id: string; className?: string }) {
  return <Image src={getPhoto(id)} alt="" loading="eager" width={128} height={128} className={`shrink-0 rounded-full object-cover ${className}`} />;
}
