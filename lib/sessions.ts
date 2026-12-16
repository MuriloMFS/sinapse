import type { GameResult } from "./games/types";

export interface SessionRecord {
  id: string;
  gameId: string;
  score: number;
  durationMs: number;
  level: number;
  meta: Record<string, unknown>;
  createdAt: string; // ISO
}

export interface SaveOutcome {
  /** Melhor sessão anterior à partida salva (para comparação na tela de resultado). */
  previousBest: SessionRecord | null;
  isNewBest: boolean;
}

const LOCAL_STORAGE_KEY = "bt-sessions-v1";
const LOCAL_LIMIT = 500;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

// ---------------------------------------------------------------------------
// localStorage (modo anônimo)
// ---------------------------------------------------------------------------

export function getLocalSessions(gameId?: string): SessionRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const sessions = parsed as SessionRecord[];
    return gameId ? sessions.filter((s) => s.gameId === gameId) : sessions;
  } catch {
    return [];
  }
}

function writeLocalSessions(sessions: SessionRecord[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify(sessions.slice(-LOCAL_LIMIT))
    );
  } catch {
    // Quota cheia ou storage bloqueado: partida simplesmente não persiste.
  }
}

function clearLocalSessions(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // sem storage, nada a limpar
  }
}

function generateId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
      ""
    );
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

function toRecord(result: GameResult): SessionRecord {
  return {
    id: generateId(),
    gameId: result.gameId,
    score: result.score,
    durationMs: result.durationMs,
    level: result.level,
    meta: result.meta ?? {},
    createdAt: new Date().toISOString(),
  };
}

function pickBest(sessions: SessionRecord[]): SessionRecord | null {
  if (sessions.length === 0) return null;
  return sessions.reduce((best, s) => (s.score > best.score ? s : best));
}

// ---------------------------------------------------------------------------
// API pública — decide entre Postgres local (logado) e localStorage (anônimo)
// ---------------------------------------------------------------------------

export async function saveSession(result: GameResult): Promise<SaveOutcome> {
  const previousBest = await getBestSession(result.gameId);

  let persisted = false;
  if (isBrowser()) {
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          gameId: result.gameId,
          score: result.score,
          durationMs: result.durationMs,
          level: result.level,
          meta: result.meta ?? {},
        }),
      });
      persisted = res.ok;
    } catch {
      persisted = false;
    }
  }

  if (!persisted) {
    // Anônimo (ou falha de rede): garante que a partida não se perde.
    const sessions = getLocalSessions();
    sessions.push(toRecord(result));
    writeLocalSessions(sessions);
  }

  return {
    previousBest,
    isNewBest: previousBest === null || result.score > previousBest.score,
  };
}

export async function getSessions(gameId?: string): Promise<SessionRecord[]> {
  if (isBrowser()) {
    try {
      const url = gameId
        ? `/api/sessions?gameId=${encodeURIComponent(gameId)}`
        : "/api/sessions";
      const res = await fetch(url, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });
      if (res.ok) {
        const data = (await res.json()) as { sessions?: SessionRecord[] };
        if (Array.isArray(data.sessions)) {
          return data.sessions;
        }
      }
    } catch {
      // Fallback para localStorage
    }
  }
  return getLocalSessions(gameId);
}

export async function getBestSession(
  gameId: string
): Promise<SessionRecord | null> {
  return pickBest(await getSessions(gameId));
}

export async function getBestScore(gameId: string): Promise<number | null> {
  const best = await getBestSession(gameId);
  return best ? best.score : null;
}

/**
 * Migra as partidas salvas em localStorage para a conta logada no Postgres local.
 * Retorna quantas partidas foram migradas (0 se anônimo ou nada a migrar).
 */
export async function migrateLocalSessions(): Promise<number> {
  const localSessions = getLocalSessions();
  if (!isBrowser() || localSessions.length === 0) return 0;

  try {
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ sessions: localSessions }),
    });
    if (!res.ok) return 0;

    clearLocalSessions();
    return localSessions.length;
  } catch {
    return 0;
  }
}

export function hasLocalSessions(): boolean {
  return getLocalSessions().length > 0;
}
