"use client";

import { getGameById } from "@/lib/games/registry";
import { GameShell } from "./GameShell";

export function GameRunner({ gameId }: { gameId: string }) {
  const definition = getGameById(gameId);
  // A página do servidor já validou o id; isto é só uma salvaguarda.
  if (!definition) return null;
  return <GameShell definition={definition} />;
}
