"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, RotateCcw, Trophy, Volume2, VolumeX } from "lucide-react";
import type { GameDefinition, GameResult } from "@/lib/games/types";
import { CATEGORY_INFO } from "@/lib/games/categories";
import { formatMs, formatResultValue } from "@/lib/games/format";
import { sounds } from "@/lib/audio";
import { saveSession, type SessionRecord } from "@/lib/sessions";
import { useGameStore } from "@/store/useGameStore";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface GameShellProps {
  definition: GameDefinition;
}

function Countdown({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (count === 0) {
      onDone();
      return;
    }
    const timer = setTimeout(() => setCount((c) => c - 1), 800);
    return () => clearTimeout(timer);
  }, [count, onDone]);

  return (
    <div
      className="flex min-h-[50vh] items-center justify-center"
      role="status"
      aria-live="assertive"
    >
      <span
        key={count}
        className="animate-pop text-8xl font-bold tabular-nums text-primary"
      >
        {count > 0 ? count : ""}
      </span>
    </div>
  );
}

export function GameShell({ definition }: GameShellProps) {
  const router = useRouter();
  const category = CATEGORY_INFO[definition.category];
  const {
    phase,
    result,
    previousBest,
    isNewBest,
    playthrough,
    muted,
    startCountdown,
    startPlaying,
    finish,
    replay,
    reset,
    toggleMuted,
  } = useGameStore();
  const savingRef = useRef(false);

  useEffect(() => {
    reset();
    return () => reset();
  }, [reset]);

  const handleComplete = useCallback(
    (gameResult: GameResult) => {
      if (savingRef.current) return;
      savingRef.current = true;
      void saveSession(gameResult)
        .then(({ previousBest: prev, isNewBest: best }) => {
          finish(gameResult, prev, best);
          if (best) sounds.finish();
        })
        .catch(() => {
          finish(gameResult, null, false);
        })
        .finally(() => {
          savingRef.current = false;
        });
    },
    [finish]
  );

  const handleExit = useCallback(() => {
    router.push("/");
  }, [router]);

  const GameComponent = definition.component;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={handleExit}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </Button>
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold">{definition.name}</h1>
          <Badge className={category.badgeClass}>{category.label}</Badge>
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? "Ativar sons" : "Silenciar sons"}
            aria-pressed={muted}
            className="rounded-xl p-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            {muted ? (
              <VolumeX className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {phase === "instructions" && (
        <Card className="animate-fade-in p-8 text-center">
          <h2 className="mb-3 text-2xl font-bold">{definition.name}</h2>
          <p className="mx-auto mb-8 max-w-md text-muted">
            {definition.howToPlay}
          </p>
          <Button size="lg" onClick={startCountdown} autoFocus>
            Começar
          </Button>
        </Card>
      )}

      {phase === "countdown" && <Countdown onDone={startPlaying} />}

      {phase === "playing" && (
        <div className="animate-fade-in">
          <GameComponent
            key={playthrough}
            onComplete={handleComplete}
            onExit={handleExit}
          />
        </div>
      )}

      {phase === "finished" && result && (
        <ResultScreen
          definition={definition}
          result={result}
          previousBest={previousBest}
          isNewBest={isNewBest}
          onReplay={replay}
          onExit={handleExit}
        />
      )}
    </div>
  );
}

interface ResultScreenProps {
  definition: GameDefinition;
  result: GameResult;
  previousBest: SessionRecord | null;
  isNewBest: boolean;
  onReplay: () => void;
  onExit: () => void;
}

function ResultScreen({
  definition,
  result,
  previousBest,
  isNewBest,
  onReplay,
  onExit,
}: ResultScreenProps) {
  return (
    <Card className="animate-pop p-8 text-center">
      <p className="mb-1 text-sm uppercase tracking-wide text-muted">
        Resultado
      </p>
      <p className="mb-2 text-5xl font-bold tabular-nums">
        {formatResultValue(definition.scoreLabel, result.score, result.meta)}
      </p>

      {isNewBest ? (
        <p className="mb-1 flex items-center justify-center gap-2 font-medium text-success">
          <Trophy className="h-5 w-5" aria-hidden="true" />
          Novo recorde pessoal!
        </p>
      ) : previousBest ? (
        <p className="mb-1 text-muted">
          Melhor marca:{" "}
          <span className="font-medium text-foreground">
            {formatResultValue(
              definition.scoreLabel,
              previousBest.score,
              previousBest.meta
            )}
          </span>
        </p>
      ) : null}

      <p className="mb-8 text-sm text-muted">
        Duração da partida: {formatMs(result.durationMs)} · Nível{" "}
        {result.level}
      </p>

      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Button size="lg" onClick={onReplay} autoFocus>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Jogar de novo
        </Button>
        <Button size="lg" variant="secondary" onClick={onExit}>
          Voltar ao catálogo
        </Button>
      </div>
    </Card>
  );
}
