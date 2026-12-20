import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { matchups } from "@/lib/matchups";
import { players } from "@/lib/raju-data";
import { PlayerMatchup } from "./PlayerMatchup";

type Props = { params: Promise<{ player: string }> };

export const generateStaticParams = () => players.map(({ id }) => ({ player: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { player: id } = await params;
  const player = players.find((item) => item.id === id);
  return { title: player ? `You vs ${player.name}` : "Player not found" };
}

/** The player comes from the URL, so he loads inside Suspense and the empty screen shows at once. */
export default function PlayerPage({ params }: Props) {
  return (
    <Suspense fallback={<main aria-busy="true" className="flex-1 bg-section" />}>
      <PlayerDetail params={params} />
    </Suspense>
  );
}

async function PlayerDetail({ params }: Props) {
  const { player: id } = await params;
  if (!Object.hasOwn(matchups, id)) notFound();
  return <PlayerMatchup key={id} id={id} />;
}
