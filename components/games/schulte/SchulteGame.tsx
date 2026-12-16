"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/lib/games/types";
import { formatMs } from "@/lib/games/format";
import { sounds } from "@/lib/audio";
import { cn } from "@/lib/cn";

const GRID_SIZE = 5;
const TOTAL = GRID_SIZE * GRID_SIZE;

function shuffledNumbers(): number[] {
  const numbers = Array.from({ length: TOTAL }, (_, i) => i + 1);
  for (let i = numbers.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  return numbers;
}

export default function SchulteGame({ onComplete }: GameProps) {
  const [numbers] = useState<number[]>(() => shuffledNumbers());
  const [next, setNext] = useState(1);
  const [errors, setErrors] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const startRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    startRef.current = performance.now();
    const interval = setInterval(() => {
      if (!doneRef.current) {
        setElapsedMs(performance.now() - startRef.current);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const handleClick = (value: number) => {
    if (doneRef.current) return;
    if (value !== next) {
      setErrors((e) => e + 1);
      setWrongCell(value);
      setTimeout(() => setWrongCell(null), 300);
      sounds.miss();
      return;
    }
    if (value === TOTAL) {
      doneRef.current = true;
      setNext(TOTAL + 1);
      sounds.finish();
      const timeMs = Math.round(performance.now() - startRef.current);
      setElapsedMs(timeMs);
      onComplete({
        gameId: "schulte",
        // Score sempre "maior = melhor": inverso do tempo.
        score: Math.max(1, Math.round(100_000 / timeMs)),
        durationMs: timeMs,
        level: 1,
        meta: {
          timeMs,
          errors,
          displayValue: formatMs(timeMs),
        },
      });
      return;
    }
    setNext((n) => n + 1);
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span>
          Próximo:{" "}
          <strong className="text-lg text-foreground tabular-nums">
            {Math.min(next, TOTAL)}
          </strong>
        </span>
        <span className="tabular-nums" aria-live="off">
          {formatMs(elapsedMs)} · Erros: {errors}
        </span>
      </div>

      <div
        className="mx-auto grid max-w-md gap-2"
        style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        role="grid"
        aria-label="Tabela de Schulte: clique nos números em ordem crescente"
      >
        {numbers.map((value) => {
          const found = value < next;
          return (
            <button
              key={value}
              type="button"
              onClick={() => handleClick(value)}
              disabled={found}
              aria-label={`Número ${value}`}
              className={cn(
                "aspect-square rounded-xl border text-xl font-semibold tabular-nums transition-all duration-150 sm:text-2xl",
                found
                  ? "border-transparent bg-success/15 text-success/60"
                  : "border-border bg-surface hover:border-primary/60 hover:bg-surface-2 active:scale-95",
                wrongCell === value && "animate-shake border-danger bg-danger/20"
              )}
            >
              {value}
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        Clique de 1 a 25 em ordem crescente, o mais rápido possível.
      </p>
    </div>
  );
}
