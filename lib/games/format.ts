export function formatMs(ms: number): string {
  if (ms >= 10_000) {
    return `${(ms / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} s`;
  }
  return `${Math.round(ms)} ms`;
}

/**
 * Valor exibido ao usuário para uma partida/melhor marca.
 * Jogos de tempo gravam `meta.displayValue` (ex.: "23,4 s"); os demais exibem
 * o score com o rótulo do jogo.
 */
export function formatResultValue(
  scoreLabel: string,
  score: number,
  meta?: Record<string, unknown>
): string {
  const displayValue = meta?.displayValue;
  if (typeof displayValue === "string") return displayValue;
  return `${score.toLocaleString("pt-BR")} ${scoreLabel}`;
}
