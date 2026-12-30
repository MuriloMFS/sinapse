import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES, getGameById } from "@/lib/games/registry";
import { GameRunner } from "@/components/games/GameRunner";

interface GamePageProps {
  params: Promise<{ gameId: string }>;
}

export function generateStaticParams(): Array<{ gameId: string }> {
  return GAMES.map((game) => ({ gameId: game.id }));
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { gameId } = await params;
  const game = getGameById(gameId);
  return { title: game ? game.name : "Jogo não encontrado" };
}

export default async function GamePage({ params }: GamePageProps) {
  const { gameId } = await params;
  const game = getGameById(gameId);
  if (!game) notFound();
  return <GameRunner gameId={gameId} />;
}
