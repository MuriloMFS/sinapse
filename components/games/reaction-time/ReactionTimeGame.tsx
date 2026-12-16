"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/lib/games/types";
import { cn } from "@/lib/cn";

const ATTEMPTS = 5;
const EARLY_PENALTY_MS = 100;

type Mode = "waiting" | "go" | "early" | "result";

export default function ReactionTimeGame({ onComplete }: GameProps) {
  const [attempt, setAttempt] = useState(1);
  const [mode, setMode] = useState<Mode>("waiting");
  const [lastMs, setLastMs] = useState<number | null>(null);
  const attemptsRef = useRef<number[]>([]);
  const earlyClicksRef = useRef(0);
  const goAtRef = useRef(0);
  const gameStartRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    gameStartRef.current = performance.now();
  }, []);

  // Agenda o "verde" após intervalo aleatório sempre que entra em "waiting".
  useEffect(() => {
    if (mode !== "waiting") return;
    const delay = 1500 + Math.random() * 2500;
    const timeout = setTimeout(() => {
      goAtRef.current = performance.now();
      setMode("go");
    }, delay);
    return () => clearTimeout(timeout);
  }, [mode, attempt]);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const attempts = attemptsRef.current;
    const rawAverage =
      attempts.reduce((a, b) => a + b, 0) / Math.max(1, attempts.length);
    const averageMs = Math.round(
      rawAverage + earlyClicksRef.current * EARLY_PENALTY_MS
    );
    onComplete({
      gameId: "reaction-time",
      score: Math.max(1, Math.round(100_000 / averageMs)),
      durationMs: Math.round(performance.now() - gameStartRef.current),
      level: 1,
      meta: {
        attemptsMs: attempts,
        averageMs,
        earlyClicks: earlyClicksRef.current,
        displayValue: `${averageMs} ms`,
      },
    });
  };

  const handleClick = () => {
    if (doneRef.current) return;
    if (mode === "waiting") {
      // Clique antecipado: penalidade e repete a tentativa.
      earlyClicksRef.current += 1;
      setMode("early");
      return;
    }
    if (mode === "go") {
      const ms = Math.round(performance.now() - goAtRef.current);
      attemptsRef.current.push(ms);
      setLastMs(ms);
      setMode("result");
      return;
    }
    // "early" ou "result": clique avança para a próxima tentativa.
    if (attemptsRef.current.length >= ATTEMPTS) {
      finish();
      return;
    }
    setAttempt(attemptsRef.current.length + 1);
    setMode("waiting");
  };

  const surface: Record<Mode, { className: string; title: string; hint: string }> = {
    waiting: {
      className: "bg-red-600/90",
      title: "Aguarde…",
      hint: "Clique assim que a tela ficar verde",
    },
    go: {
      className: "bg-green-500",
      title: "Clique agora!",
      hint: "",
    },
    early: {
      className: "bg-amber-500",
      title: "Cedo demais!",
      hint: `+${EARLY_PENALTY_MS} ms de penalidade · clique para tentar de novo`,
    },
    result: {
      className: "bg-surface-2",
      title: lastMs !== null ? `${lastMs} ms` : "",
      hint:
        attemptsRef.current.length >= ATTEMPTS
          ? "Clique para ver o resultado final"
          : "Clique para a próxima tentativa",
    },
  };

  const current = surface[mode];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">
          Tentativa {Math.min(attempt, ATTEMPTS)}/{ATTEMPTS}
        </span>
        <span className="tabular-nums">
          {attemptsRef.current.length > 0
            ? `Última: ${attemptsRef.current[attemptsRef.current.length - 1]} ms`
            : ""}
        </span>
      </div>

      <button
        type="button"
        onClick={handleClick}
        aria-live="polite"
        className={cn(
          "flex h-72 w-full select-none flex-col items-center justify-center gap-2 rounded-2xl text-white transition-colors duration-100 sm:h-80",
          current.className,
          mode === "result" && "text-foreground"
        )}
      >
        <span className="text-4xl font-bold tabular-nums sm:text-5xl">
          {current.title}
        </span>
        {current.hint ? (
          <span
            className={cn(
              "text-sm",
              mode === "result" ? "text-muted" : "text-white/80"
            )}
          >
            {current.hint}
          </span>
        ) : null}
      </button>

      <p className="mt-4 text-center text-sm text-muted">
        5 tentativas; sua média define o resultado. Clique antecipado adiciona
        penalidade.
      </p>
    </div>
  );
}
