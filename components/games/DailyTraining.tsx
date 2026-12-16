"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dumbbell, Play } from "lucide-react";
import { GAMES } from "@/lib/games/registry";
import type { GameDefinition } from "@/lib/games/types";
import { CATEGORY_INFO } from "@/lib/games/categories";
import { getSessions } from "@/lib/sessions";
import { weakestCategory } from "@/lib/stats";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

const STARTER_IDS = ["stroop", "memory-sequence", "reaction-time"];

/** Rotina sugerida: prioriza a categoria menos treinada do usuário. */
function pickRoutine(weakest: string | null, playCount: Map<string, number>): GameDefinition[] {
  if (!weakest) {
    return GAMES.filter((g) => STARTER_IDS.includes(g.id)).slice(0, 3);
  }
  const inWeakest = GAMES.filter((g) => g.category === weakest);
  const others = GAMES.filter((g) => g.category !== weakest).sort(
    (a, b) => (playCount.get(a.id) ?? 0) - (playCount.get(b.id) ?? 0)
  );
  return [...inWeakest, ...others].slice(0, 3);
}

export function DailyTraining() {
  const [routine, setRoutine] = useState<GameDefinition[] | null>(null);
  const [isPersonalized, setIsPersonalized] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void getSessions().then((sessions) => {
      if (cancelled) return;
      const counts = new Map<string, number>();
      for (const s of sessions) {
        counts.set(s.gameId, (counts.get(s.gameId) ?? 0) + 1);
      }
      const weakest = weakestCategory(sessions);
      setRoutine(pickRoutine(weakest, counts));
      setIsPersonalized(sessions.length > 0);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!routine || routine.length === 0) return null;

  return (
    <Card className="mb-10 p-5">
      <div className="mb-4 flex items-center gap-2">
        <Dumbbell className="h-5 w-5 text-primary" aria-hidden="true" />
        <h2 className="font-semibold">Treino do dia</h2>
        <span className="text-sm text-muted">
          {isPersonalized
            ? "— focado na sua categoria menos treinada"
            : "— uma rotina para começar"}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {routine.map((game) => {
          const category = CATEGORY_INFO[game.category];
          return (
            <Link
              key={game.id}
              href={`/games/${game.id}`}
              className="group flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-2/50 px-4 py-3 transition-colors hover:border-primary/50"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{game.name}</p>
                <Badge className={`mt-1 ${category.badgeClass}`}>
                  {category.label}
                </Badge>
              </div>
              <Play
                className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:scale-110"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
