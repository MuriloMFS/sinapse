import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES, getGameById } from "@/lib/games/registry";
import { GameRunner } from "@/components/games/GameRunner";

interface GamePageProps {
  params: { gameId: string };
}

export function generateStaticParams(): Array<{ gameId: string }> {
  return GAMES.map((game) => ({ gameId: game.id }));
}

export function generateMetadata({ params }: GamePageProps): Metadata {
  const game = getGameById(params.gameId);
  return { title: game ? game.name : "Jogo não encontrado" };
}

export default function GamePage({ params }: GamePageProps) {
  const game = getGameById(params.gameId);
  if (!game) notFound();
  return <GameRunner gameId={params.gameId} />;
}
