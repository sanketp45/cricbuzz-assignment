import Link from "next/link";
import { focusOnDark } from "@/components/raju/styles";

export function ConceptNote() {
  return <p className="text-caption">A concept with made up players and stats. <Link href="/screens#photos" className={`rounded-sm underline underline-offset-4 ${focusOnDark}`}>Photo credits</Link></p>;
}
