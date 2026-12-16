export type CognitiveCategory =
  | "memory"
  | "speed"
  | "logic"
  | "attention"
  | "math"
  | "spatial";

export interface GameResult {
  gameId: string;
  /** Pontuação principal. Maior = melhor, sempre — mesmo em jogos de tempo. */
  score: number;
  durationMs: number;
  level: number;
  /**
   * Dados específicos do jogo (ex.: tempo médio de reação).
   * Convenção: se `meta.displayValue` (string) existir, o GameShell exibe esse
   * valor no lugar do score bruto — usado por jogos onde a métrica visível é
   * tempo (Schulte, Tempo de Reação).
   */
  meta?: Record<string, unknown>;
}

export interface GameProps {
  /** 1 = fácil; escala conforme o jogo. */
  difficulty?: number;
  onComplete: (result: GameResult) => void;
  onExit?: () => void;
}

export interface GameDefinition {
  /** Slug estável, ex.: "stroop". */
  id: string;
  name: string;
  category: CognitiveCategory;
  /** 1 frase para o card do catálogo. */
  description: string;
  /** Instruções curtas mostradas antes de começar. */
  howToPlay: string;
  /** Ex.: "pontos", "maior sequência", "segundos". */
  scoreLabel: string;
  /** false quando a métrica exibida ao usuário é tempo (menor = melhor). */
  higherIsBetter: boolean;
  component: React.ComponentType<GameProps>;
}
