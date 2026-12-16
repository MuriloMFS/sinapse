"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Trophy } from "lucide-react";
import { GAMES } from "@/lib/games/registry";
import type { CognitiveCategory } from "@/lib/games/types";
import { ALL_CATEGORIES, CATEGORY_INFO } from "@/lib/games/categories";
import { formatResultValue } from "@/lib/games/format";
import { getBestSession, type SessionRecord } from "@/lib/sessions";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

type Filter = CognitiveCategory | "all";

export function GameCatalog() {
  const [filter, setFilter] = useState<Filter>("all");
  const [bestByGame, setBestByGame] = useState<
    Record<string, SessionRecord | null>
  >({});

  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      GAMES.map(async (game) => [game.id, await getBestSession(game.id)] as const)
    ).then((entries) => {
      if (!cancelled) setBestByGame(Object.fromEntries(entries));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleGames =
    filter === "all" ? GAMES : GAMES.filter((g) => g.category === filter);

  const usedCategories = ALL_CATEGORIES.filter((c) =>
    GAMES.some((g) => g.category === c)
  );

  if (GAMES.length === 0) {
    return (
      <Card className="p-10 text-center text-muted">
        Nenhum jogo disponível ainda. Volte em breve!
      </Card>
    );
  }

  return (
    <div>
      <div
        className="mb-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filtrar jogos por categoria"
      >
        <FilterChip
          active={filter === "all"}
          onClick={() => setFilter("all")}
          label="Todos"
        />
        {usedCategories.map((category) => (
          <FilterChip
            key={category}
            active={filter === category}
            onClick={() => setFilter(category)}
            label={CATEGORY_INFO[category].label}
            dotClass={CATEGORY_INFO[category].dotClass}
          />
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleGames.map((game) => {
          const category = CATEGORY_INFO[game.category];
          const best = bestByGame[game.id];
          return (
            <Link
              key={game.id}
              href={`/games/${game.id}`}
              className="group rounded-2xl"
            >
              <Card className="flex h-full flex-col p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:shadow-lg">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold">{game.name}</h3>
                  <Badge className={category.badgeClass}>
                    {category.label}
                  </Badge>
                </div>
                <p className="mb-4 flex-1 text-sm text-muted">
                  {game.description}
                </p>
                <div className="flex items-center justify-between text-sm">
                  {best ? (
                    <span className="flex items-center gap-1.5 text-muted">
                      <Trophy
                        className="h-4 w-4 text-amber-400"
                        aria-hidden="true"
                      />
                      {formatResultValue(game.scoreLabel, best.score, best.meta)}
                    </span>
                  ) : (
                    <span className="text-muted">Sem partidas ainda</span>
                  )}
                  <span className="flex items-center gap-1 font-medium text-primary">
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Jogar
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  dotClass,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  dotClass?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-150",
        active
          ? "border-primary bg-primary/15 text-foreground"
          : "border-border bg-surface text-muted hover:border-primary/40 hover:text-foreground"
      )}
    >
      {dotClass ? (
        <span
          className={cn("h-2 w-2 rounded-full", dotClass)}
          aria-hidden="true"
        />
      ) : null}
      {label}
    </button>
  );
}
