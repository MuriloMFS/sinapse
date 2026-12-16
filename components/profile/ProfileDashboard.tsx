"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CalendarCheck,
  CloudUpload,
  Flame,
  Gamepad2,
  Loader2,
  Lock,
  Trophy,
  UserCircle2,
} from "lucide-react";
import type { AuthUser } from "@/types/database";
import { fetchCurrentUser, onAuthChange } from "@/lib/auth-client";
import {
  getSessions,
  hasLocalSessions,
  migrateLocalSessions,
  type SessionRecord,
} from "@/lib/sessions";
import {
  achievements,
  bestByGame,
  categorySummaries,
  currentStreak,
  totalPlays,
} from "@/lib/stats";
import { GAMES, getGameById } from "@/lib/games/registry";
import { CATEGORY_INFO } from "@/lib/games/categories";
import { formatResultValue } from "@/lib/games/format";
import { ProgressChart } from "@/components/charts/ProgressChart";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function ProfileDashboard() {
  const [sessions, setSessions] = useState<SessionRecord[] | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showMigration, setShowMigration] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      setSessions(await getSessions());
      setShowMigration(Boolean(currentUser) && hasLocalSessions());
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void load();
    return onAuthChange(() => {
      void load();
    });
  }, [load]);

  const migrate = async () => {
    setMigrating(true);
    await migrateLocalSessions();
    setMigrating(false);
    setShowMigration(false);
    await load();
  };

  if (error) {
    return (
      <Card className="p-8 text-center text-muted">
        Não foi possível carregar seu histórico. Recarregue a página para
        tentar de novo.
      </Card>
    );
  }

  if (sessions === null) {
    return (
      <div className="flex justify-center py-20" role="status">
        <Loader2
          className="h-8 w-8 animate-spin text-primary"
          aria-label="Carregando histórico"
        />
      </div>
    );
  }

  const best = bestByGame(sessions);
  const streak = currentStreak(sessions);
  const categories = categorySummaries(sessions);
  const gamesPlayed = Object.keys(best).length;
  const history = [...sessions]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 20);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <UserCircle2 className="h-10 w-10 text-primary" aria-hidden="true" />
        <div>
          <h1 className="text-2xl font-bold">
            {user ? user.username || user.email || "Seu perfil" : "Seu perfil"}
          </h1>
          <p className="text-sm text-muted">
            {user
              ? `Progresso sincronizado no banco local (${user.email}).`
              : "Jogando sem conta — dados salvos neste navegador."}
          </p>
        </div>
        {!user ? (
          <Link href="/login" className="ml-auto">
            <Button variant="secondary" size="sm">
              Entrar
            </Button>
          </Link>
        ) : null}
      </div>

      {showMigration ? (
        <Card className="flex flex-col items-start gap-4 border-primary/40 bg-primary/5 p-5 sm:flex-row sm:items-center">
          <CloudUpload
            className="h-8 w-8 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="flex-1">
            <p className="font-medium">
              Você tem partidas salvas neste navegador
            </p>
            <p className="text-sm text-muted">
              Migre-as para sua conta no servidor e não perca seu histórico.
            </p>
          </div>
          <Button onClick={migrate} disabled={migrating}>
            {migrating ? "Migrando…" : "Migrar partidas"}
          </Button>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          icon={<CalendarCheck className="h-5 w-5" aria-hidden="true" />}
          label="Partidas jogadas"
          value={String(totalPlays(sessions))}
        />
        <StatTile
          icon={<Flame className="h-5 w-5" aria-hidden="true" />}
          label="Streak (dias seguidos)"
          value={String(streak)}
        />
        <StatTile
          icon={<Gamepad2 className="h-5 w-5" aria-hidden="true" />}
          label="Jogos diferentes"
          value={`${gamesPlayed}/${GAMES.length}`}
        />
      </div>

      {sessions.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="mb-2 text-lg font-medium">Nenhuma partida ainda</p>
          <p className="mb-6 text-muted">
            Jogue sua primeira partida para começar a acompanhar sua evolução.
          </p>
          <Link href="/">
            <Button>Ver jogos</Button>
          </Link>
        </Card>
      ) : (
        <>
          <section aria-label="Melhores marcas">
            <h2 className="mb-3 text-lg font-semibold">Melhores marcas</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {GAMES.filter((g) => best[g.id]).map((game) => {
                const record = best[game.id];
                const category = CATEGORY_INFO[game.category];
                return (
                  <Card key={game.id} className="p-4">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <p className="font-medium">{game.name}</p>
                      <Badge className={category.badgeClass}>
                        {category.label}
                      </Badge>
                    </div>
                    <p className="flex items-center gap-2 text-xl font-bold tabular-nums">
                      <Trophy
                        className="h-5 w-5 text-amber-400"
                        aria-hidden="true"
                      />
                      {formatResultValue(
                        game.scoreLabel,
                        record.score,
                        record.meta
                      )}
                    </p>
                  </Card>
                );
              })}
            </div>
          </section>

          <section aria-label="Evolução">
            <h2 className="mb-3 text-lg font-semibold">Evolução</h2>
            <ProgressChart sessions={sessions} />
          </section>

          <section aria-label="Desempenho por categoria">
            <h2 className="mb-3 text-lg font-semibold">Por categoria</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((summary) => {
                const info = CATEGORY_INFO[summary.category];
                return (
                  <Card key={summary.category} className="p-4">
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${info.dotClass}`}
                        aria-hidden="true"
                      />
                      <p className="font-medium">{info.label}</p>
                    </div>
                    <p className="text-sm text-muted">
                      {summary.plays}{" "}
                      {summary.plays === 1 ? "partida" : "partidas"} · média{" "}
                      <span className="font-medium text-foreground tabular-nums">
                        {summary.averageScore.toLocaleString("pt-BR")}
                      </span>
                    </p>
                  </Card>
                );
              })}
            </div>
          </section>

          <section aria-label="Conquistas">
            <h2 className="mb-3 text-lg font-semibold">Conquistas</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {achievements(sessions).map((achievement) => (
                <Card
                  key={achievement.id}
                  className={
                    achievement.unlocked
                      ? "border-amber-500/40 p-4"
                      : "p-4 opacity-60"
                  }
                >
                  <div className="flex items-center gap-3">
                    {achievement.unlocked ? (
                      <Award
                        className="h-8 w-8 shrink-0 text-amber-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="h-8 w-8 shrink-0 text-muted"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="font-medium">{achievement.label}</p>
                      <p className="text-sm text-muted">
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          <section aria-label="Histórico recente">
            <h2 className="mb-3 text-lg font-semibold">Histórico recente</h2>
            <Card className="divide-y divide-border">
              {history.map((session) => {
                const game = getGameById(session.gameId);
                if (!game) return null;
                return (
                  <div
                    key={session.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{game.name}</p>
                      <p className="text-muted">
                        {new Date(session.createdAt).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold tabular-nums">
                      {formatResultValue(
                        game.scoreLabel,
                        session.score,
                        session.meta
                      )}
                    </p>
                  </div>
                );
              })}
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <div className="rounded-xl bg-primary/15 p-3 text-primary">{icon}</div>
      <div>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
        <p className="text-sm text-muted">{label}</p>
      </div>
    </Card>
  );
}
