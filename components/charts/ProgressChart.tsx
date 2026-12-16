"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GAMES } from "@/lib/games/registry";
import { CATEGORY_INFO } from "@/lib/games/categories";
import { scoreSeries } from "@/lib/stats";
import type { SessionRecord } from "@/lib/sessions";
import { Card } from "@/components/ui/Card";

interface ProgressChartProps {
  sessions: SessionRecord[];
}

export function ProgressChart({ sessions }: ProgressChartProps) {
  const playedGames = useMemo(
    () => GAMES.filter((g) => sessions.some((s) => s.gameId === g.id)),
    [sessions]
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeGame =
    playedGames.find((g) => g.id === selectedId) ?? playedGames[0] ?? null;
  const data = useMemo(
    () => (activeGame ? scoreSeries(sessions, activeGame.id) : []),
    [sessions, activeGame]
  );

  if (!activeGame) {
    return (
      <Card className="p-8 text-center text-muted">
        Jogue para ver sua evolução aqui.
      </Card>
    );
  }

  const color = CATEGORY_INFO[activeGame.category].chartColor;

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">Evolução do score</h3>
        <label className="flex items-center gap-2 text-sm text-muted">
          Jogo
          <select
            value={activeGame.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-xl border border-border bg-surface-2 px-3 py-1.5 text-sm text-foreground"
          >
            {playedGames.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" />
            <XAxis
              dataKey="dateLabel"
              stroke="rgb(var(--muted))"
              fontSize={12}
              tickLine={false}
            />
            <YAxis stroke="rgb(var(--muted))" fontSize={12} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgb(var(--surface))",
                border: "1px solid rgb(var(--border))",
                borderRadius: "12px",
                color: "rgb(var(--foreground))",
              }}
              labelStyle={{ color: "rgb(var(--muted))" }}
              formatter={(value) => [String(value), "score"]}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke={color}
              strokeWidth={2}
              dot={{ r: 3, fill: color }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
