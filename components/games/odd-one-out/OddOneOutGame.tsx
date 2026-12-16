"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "@/lib/games/types";
import { sounds } from "@/lib/audio";
import { cn } from "@/lib/cn";

const TOTAL_MS = 45_000;
const MAX_GRID = 7;

interface Round {
  gridSize: number;
  oddIndex: number;
  baseColor: string;
  oddColor: string;
}

/** Grade cresce e a diferença de tom encolhe conforme as rodadas avançam. */
function makeRound(roundNumber: number): Round {
  const gridSize = Math.min(MAX_GRID, 2 + Math.ceil(roundNumber / 2));
  const cells = gridSize * gridSize;
  const hue = Math.floor(Math.random() * 360);
  const lightness = 45 + Math.floor(Math.random() * 15);
  const delta = Math.max(4, 16 - roundNumber * 1.2);
  const sign = Math.random() < 0.5 ? 1 : -1;
  return {
    gridSize,
    oddIndex: Math.floor(Math.random() * cells),
    baseColor: `hsl(${hue} 70% ${lightness}%)`,
    oddColor: `hsl(${hue} 70% ${lightness + sign * delta}%)`,
  };
}

export default function OddOneOutGame({ onComplete }: GameProps) {
  const [roundNumber, setRoundNumber] = useState(1);
  const [round, setRound] = useState<Round>(() => makeRound(1));
  const [timeRatio, setTimeRatio] = useState(1);
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);
  const statsRef = useRef({
    completed: 0,
    clicks: 0,
    hits: 0,
    bonus: 0,
    maxGrid: 2,
  });
  const roundStartRef = useRef(0);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    const { completed, clicks, hits, bonus, maxGrid } = statsRef.current;
    onComplete({
      gameId: "odd-one-out",
      score: completed * 100 + Math.round(bonus),
      durationMs: TOTAL_MS,
      level: maxGrid,
      meta: {
        accuracy: clicks > 0 ? Number((hits / clicks).toFixed(2)) : 0,
        maxGrid,
        roundsCompleted: completed,
      },
    });
  }, [onComplete]);

  // Cronômetro global da partida.
  useEffect(() => {
    const startedAt = performance.now();
    roundStartRef.current = startedAt;
    const timeout = setTimeout(finish, TOTAL_MS);
    const interval = setInterval(() => {
      setTimeRatio(Math.max(0, 1 - (performance.now() - startedAt) / TOTAL_MS));
    }, 100);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [finish]);

  const handleCellClick = (index: number) => {
    if (doneRef.current) return;
    statsRef.current.clicks += 1;
    if (index !== round.oddIndex) {
      setWrongIndex(index);
      setTimeout(() => setWrongIndex(null), 300);
      sounds.miss();
      return;
    }
    sounds.hit();
    statsRef.current.hits += 1;
    statsRef.current.completed += 1;
    statsRef.current.maxGrid = Math.max(
      statsRef.current.maxGrid,
      round.gridSize
    );
    // Bônus de velocidade: até 50 pontos por rodada resolvida rapidamente.
    const solveMs = performance.now() - roundStartRef.current;
    statsRef.current.bonus += Math.max(0, 50 - solveMs / 100);
    roundStartRef.current = performance.now();
    const next = roundNumber + 1;
    setRoundNumber(next);
    setRound(makeRound(next));
  };

  const secondsLeft = Math.ceil((timeRatio * TOTAL_MS) / 1000);
  const cells = round.gridSize * round.gridSize;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">Rodada {roundNumber}</span>
        <span className="tabular-nums" aria-live="polite">
          {secondsLeft}s
        </span>
      </div>

      <div
        className="mb-6 h-1.5 overflow-hidden rounded-full bg-surface-2"
        aria-hidden="true"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-100",
            timeRatio > 0.25 ? "bg-primary" : "bg-danger"
          )}
          style={{ width: `${timeRatio * 100}%` }}
        />
      </div>

      <div
        className="mx-auto grid max-w-md gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${round.gridSize}, minmax(0, 1fr))`,
        }}
        role="grid"
        aria-label="Encontre e clique no quadrado de tom diferente"
      >
        {Array.from({ length: cells }, (_, index) => (
          <button
            key={`${roundNumber}-${index}`}
            type="button"
            onClick={() => handleCellClick(index)}
            aria-label={`Quadrado ${index + 1}`}
            className={cn(
              "aspect-square rounded-lg transition-transform duration-100 active:scale-90",
              wrongIndex === index && "animate-shake"
            )}
            style={{
              backgroundColor:
                index === round.oddIndex ? round.oddColor : round.baseColor,
            }}
          />
        ))}
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        Um dos quadrados tem um tom diferente. Ache-o! A grade cresce e a
        diferença diminui.
      </p>
    </div>
  );
}
