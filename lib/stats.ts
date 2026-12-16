import type { SessionRecord } from "./sessions";
import type { CognitiveCategory } from "./games/types";
import { GAMES } from "./games/registry";

export interface ChartPoint {
  createdAt: string;
  dateLabel: string;
  score: number;
}

export interface CategorySummary {
  category: CognitiveCategory;
  plays: number;
  averageScore: number;
}

export function totalPlays(sessions: SessionRecord[]): number {
  return sessions.length;
}

export function bestByGame(
  sessions: SessionRecord[]
): Record<string, SessionRecord> {
  const best: Record<string, SessionRecord> = {};
  for (const session of sessions) {
    const current = best[session.gameId];
    if (!current || session.score > current.score) {
      best[session.gameId] = session;
    }
  }
  return best;
}

/** Série data × score de um jogo para o gráfico de evolução. */
export function scoreSeries(
  sessions: SessionRecord[],
  gameId: string
): ChartPoint[] {
  return sessions
    .filter((s) => s.gameId === gameId)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    .map((s) => ({
      createdAt: s.createdAt,
      dateLabel: new Date(s.createdAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
      score: s.score,
    }));
}

export function categorySummaries(
  sessions: SessionRecord[]
): CategorySummary[] {
  const categoryOf = new Map<string, CognitiveCategory>(
    GAMES.map((g) => [g.id, g.category])
  );
  const buckets = new Map<CognitiveCategory, number[]>();
  for (const session of sessions) {
    const category = categoryOf.get(session.gameId);
    if (!category) continue;
    const scores = buckets.get(category) ?? [];
    scores.push(session.score);
    buckets.set(category, scores);
  }
  return Array.from(buckets.entries()).map(([category, scores]) => ({
    category,
    plays: scores.length,
    averageScore: Math.round(
      scores.reduce((a, b) => a + b, 0) / scores.length
    ),
  }));
}

function toLocalDateKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Dias consecutivos (terminando hoje ou ontem) com pelo menos uma partida.
 */
export function currentStreak(
  sessions: SessionRecord[],
  now: Date = new Date()
): number {
  if (sessions.length === 0) return 0;
  const playedDays = new Set(sessions.map((s) => toLocalDateKey(s.createdAt)));

  const cursor = new Date(now);
  // Streak continua válido se a última partida foi ontem.
  if (!playedDays.has(toLocalDateKey(cursor.toISOString()))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (playedDays.has(toLocalDateKey(cursor.toISOString()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface Achievement {
  id: string;
  label: string;
  description: string;
  unlocked: boolean;
}

export function achievements(sessions: SessionRecord[]): Achievement[] {
  const plays = sessions.length;
  const distinctGames = new Set(sessions.map((s) => s.gameId)).size;
  const streak = currentStreak(sessions);
  return [
    {
      id: "first-play",
      label: "Primeiro passo",
      description: "Complete sua primeira partida",
      unlocked: plays >= 1,
    },
    {
      id: "ten-plays",
      label: "Aquecendo",
      description: "Complete 10 partidas",
      unlocked: plays >= 10,
    },
    {
      id: "fifty-plays",
      label: "Mente em forma",
      description: "Complete 50 partidas",
      unlocked: plays >= 50,
    },
    {
      id: "explorer",
      label: "Explorador",
      description: `Jogue todos os ${GAMES.length} jogos`,
      unlocked: distinctGames >= GAMES.length,
    },
    {
      id: "streak-3",
      label: "Constância",
      description: "Jogue 3 dias seguidos",
      unlocked: streak >= 3,
    },
    {
      id: "streak-7",
      label: "Semana perfeita",
      description: "Jogue 7 dias seguidos",
      unlocked: streak >= 7,
    },
  ];
}

/** Categoria com pior desempenho relativo — base do "Treino do dia". */
export function weakestCategory(
  sessions: SessionRecord[]
): CognitiveCategory | null {
  const summaries = categorySummaries(sessions);
  if (summaries.length === 0) return null;
  // Menos partidas primeiro; empate decidido pela média mais baixa.
  const sorted = [...summaries].sort(
    (a, b) => a.plays - b.plays || a.averageScore - b.averageScore
  );
  return sorted[0].category;
}
