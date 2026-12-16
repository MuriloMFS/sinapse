"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { GameProps } from "@/lib/games/types";
import { sounds } from "@/lib/audio";
import { cn } from "@/lib/cn";

const START_DIGITS = 3;

function randomNumber(digits: number): string {
  let value = String(Math.floor(Math.random() * 9) + 1);
  for (let i = 1; i < digits; i += 1) {
    value += String(Math.floor(Math.random() * 10));
  }
  return value;
}

function showTimeFor(digits: number): number {
  return 700 + digits * 300;
}

type Mode = "showing" | "input" | "success" | "fail";

export default function NumberMemoryGame({ onComplete }: GameProps) {
  const [digits, setDigits] = useState(START_DIGITS);
  const [target, setTarget] = useState(() => randomNumber(START_DIGITS));
  const [mode, setMode] = useState<Mode>("showing");
  const [answer, setAnswer] = useState("");
  const [showRatio, setShowRatio] = useState(1);
  const gameStartRef = useRef(0);
  const doneRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    gameStartRef.current = performance.now();
  }, []);

  // Exibe o número por tempo limitado, com barra de tempo.
  useEffect(() => {
    if (mode !== "showing") return;
    const showMs = showTimeFor(digits);
    const shownAt = performance.now();
    const timeout = setTimeout(() => setMode("input"), showMs);
    const interval = setInterval(() => {
      setShowRatio(Math.max(0, 1 - (performance.now() - shownAt) / showMs));
    }, 50);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [mode, digits]);

  useEffect(() => {
    if (mode === "input") inputRef.current?.focus();
  }, [mode]);

  // Acertou: breve confirmação e sobe um dígito.
  useEffect(() => {
    if (mode !== "success") return;
    const timeout = setTimeout(() => {
      const next = digits + 1;
      setDigits(next);
      setTarget(randomNumber(next));
      setAnswer("");
      setShowRatio(1);
      setMode("showing");
    }, 700);
    return () => clearTimeout(timeout);
  }, [mode, digits]);

  // Errou: revela a resposta e encerra.
  useEffect(() => {
    if (mode !== "fail") return;
    const timeout = setTimeout(() => {
      if (doneRef.current) return;
      doneRef.current = true;
      const memorized = digits - 1 >= START_DIGITS ? digits - 1 : 0;
      onComplete({
        gameId: "number-memory",
        score: memorized,
        durationMs: Math.round(performance.now() - gameStartRef.current),
        level: Math.max(1, memorized),
        meta: { lastNumberLength: digits },
      });
    }, 1600);
    return () => clearTimeout(timeout);
  }, [mode, digits, onComplete]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mode !== "input" || answer.length === 0) return;
    const isCorrect = answer === target;
    if (isCorrect) sounds.hit();
    else sounds.miss();
    setMode(isCorrect ? "success" : "fail");
  };

  return (
    <div className="text-center">
      <div className="mb-6 flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">Dígitos: {digits}</span>
        <span aria-live="polite">
          {mode === "showing" && "Memorize o número…"}
          {mode === "input" && "Digite o que você viu"}
          {mode === "success" && "Correto!"}
          {mode === "fail" && "Não foi dessa vez"}
        </span>
      </div>

      <div className="mb-6 flex min-h-40 items-center justify-center rounded-2xl border border-border bg-surface p-8">
        {mode === "showing" && (
          <div className="w-full">
            <p className="mb-4 select-none text-5xl font-bold tracking-[0.3em] tabular-nums sm:text-6xl">
              {target}
            </p>
            <div
              className="mx-auto h-1.5 max-w-xs overflow-hidden rounded-full bg-surface-2"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-75"
                style={{ width: `${showRatio * 100}%` }}
              />
            </div>
          </div>
        )}

        {mode === "input" && (
          <form onSubmit={submit} className="w-full max-w-xs">
            <label htmlFor="number-answer" className="sr-only">
              Número memorizado
            </label>
            <input
              ref={inputRef}
              id="number-answer"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ""))}
              className="mb-4 w-full rounded-xl border border-border bg-surface-2 px-4 py-3 text-center text-3xl font-bold tracking-[0.3em] tabular-nums"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-primary py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Confirmar
            </button>
          </form>
        )}

        {mode === "success" && (
          <p className="animate-pop text-3xl font-bold text-success">
            +1 dígito!
          </p>
        )}

        {mode === "fail" && (
          <div className="animate-fade-in">
            <p className="mb-2 text-sm text-muted">O número era</p>
            <p className="mb-3 text-4xl font-bold tracking-[0.3em] tabular-nums text-success">
              {target}
            </p>
            <p className="text-sm text-muted">Você digitou</p>
            <p
              className={cn(
                "text-2xl font-semibold tracking-[0.3em] tabular-nums text-danger"
              )}
            >
              {answer || "—"}
            </p>
          </div>
        )}
      </div>

      <p className="text-sm text-muted">
        Cada acerto adiciona um dígito. Um erro encerra a partida.
      </p>
    </div>
  );
}
