import { NextResponse } from "next/server";
import { dbQuery } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import type { SessionRow } from "@/types/database";

export const dynamic = "force-dynamic";

interface IncomingSession {
  gameId: string;
  score: number;
  durationMs: number;
  level: number;
  meta: Record<string, unknown>;
  createdAt?: string;
}

function parseSession(raw: unknown): IncomingSession | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const gameId = typeof obj.gameId === "string" ? obj.gameId.trim() : "";
  const score = typeof obj.score === "number" && Number.isFinite(obj.score) ? Math.round(obj.score) : NaN;
  const durationMs =
    typeof obj.durationMs === "number" && Number.isFinite(obj.durationMs)
      ? Math.max(0, Math.round(obj.durationMs))
      : NaN;
  const level =
    typeof obj.level === "number" && Number.isFinite(obj.level)
      ? Math.max(1, Math.round(obj.level))
      : 1;
  const meta =
    obj.meta && typeof obj.meta === "object" && !Array.isArray(obj.meta)
      ? (obj.meta as Record<string, unknown>)
      : {};
  const createdAt =
    typeof obj.createdAt === "string" && !Number.isNaN(Date.parse(obj.createdAt))
      ? new Date(obj.createdAt).toISOString()
      : undefined;

  if (!gameId || gameId.length > 64 || Number.isNaN(score) || Number.isNaN(durationMs)) {
    return null;
  }

  return { gameId, score, durationMs, level, meta, createdAt };
}

function rowToClient(row: SessionRow) {
  return {
    id: row.id,
    gameId: row.game_id,
    score: row.score,
    durationMs: row.duration_ms,
    level: row.level,
    meta:
      row.meta && typeof row.meta === "object" && !Array.isArray(row.meta)
        ? (row.meta as Record<string, unknown>)
        : {},
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const gameId = searchParams.get("gameId")?.trim();

    const result = gameId
      ? await dbQuery<SessionRow>(
          `SELECT id, user_id, game_id, score, duration_ms, level, meta, created_at
           FROM game_sessions
           WHERE user_id = $1 AND game_id = $2
           ORDER BY created_at ASC`,
          [user.id, gameId]
        )
      : await dbQuery<SessionRow>(
          `SELECT id, user_id, game_id, score, duration_ms, level, meta, created_at
           FROM game_sessions
           WHERE user_id = $1
           ORDER BY created_at ASC`,
          [user.id]
        );

    return NextResponse.json({ sessions: result.rows.map(rowToClient) });
  } catch (err) {
    console.error("[sessions/GET]", err);
    return NextResponse.json(
      { error: "Erro ao carregar partidas." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const rawList = Array.isArray(body.sessions) ? body.sessions : [body];

    if (rawList.length === 0 || rawList.length > 500) {
      return NextResponse.json(
        { error: "Quantidade de partidas inválida." },
        { status: 400 }
      );
    }

    const parsed: IncomingSession[] = [];
    for (const item of rawList) {
      const valid = parseSession(item);
      if (!valid) {
        return NextResponse.json(
          { error: "Dados de partida inválidos." },
          { status: 400 }
        );
      }
      parsed.push(valid);
    }

    const insertedRows: SessionRow[] = [];
    for (const item of parsed) {
      const res = await dbQuery<SessionRow>(
        `INSERT INTO game_sessions (user_id, game_id, score, duration_ms, level, meta, created_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, COALESCE($7::timestamptz, now()))
         RETURNING id, user_id, game_id, score, duration_ms, level, meta, created_at`,
        [
          user.id,
          item.gameId,
          item.score,
          item.durationMs,
          item.level,
          JSON.stringify(item.meta),
          item.createdAt ?? null,
        ]
      );
      if (res.rows[0]) insertedRows.push(res.rows[0]);
    }

    return NextResponse.json(
      {
        inserted: insertedRows.length,
        sessions: insertedRows.map(rowToClient),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[sessions/POST]", err);
    return NextResponse.json(
      { error: "Erro ao salvar partida." },
      { status: 500 }
    );
  }
}
