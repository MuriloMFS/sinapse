"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { GameProps } from "@/lib/games/types";
import { sounds } from "@/lib/audio";
import { cn } from "@/lib/cn";

const SPRINT_MS = 60_000;

interface Problem {
  text: string;
  answer: number;
  tier: number;
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Dificuldade sobe com o número de acertos: faixas maiores e multiplicação. */
function tierForCorrect(correct: number): number {
  if (correct < 5) return 1;
  if (correct < 10) return 2;
  if (correct < 15) return 3;
  return 4;
}

function generateProblem(tier: number): Problem {
  const pick = Math.random();
  let a: number;
  let b: number;

  if (tier === 1) {
    a = randInt(1, 10);
    b = randInt(1, 10);
    if (pick < 0.5) return { text: `${a} + ${b}`, answer: a + b, tier };
    const [hi, lo] = a >= b ? [a, b] : [b, a];
    return { text: `${hi} − ${lo}`, answer: hi - lo, tier };
  }
  if (tier === 2) {
    if (pick < 0.4) {
      a = randInt(10, 50);
      b = randInt(10, 50);
      return { text: `${a} + ${b}`, answer: a + b, tier };
    }
    if (pick < 0.7) {
      a = randInt(10, 50);
      b = randInt(1, a);
      return { text: `${a} − ${b}`, answer: a - b, tier };
    }
    a = randInt(2, 9);
    b = randInt(2, 9);
    return { text: `${a} × ${b}`, answer: a * b, tier };
  }
  if (tier === 3) {
    if (pick < 0.35) {
      a = randInt(20, 100);
      b = randInt(20, 100);
      return { text: `${a} + ${b}`, answer: a + b, tier };
    }
    if (pick < 0.6) {
      a = randInt(30, 120);
      b = randInt(1, a);
      return { text: `${a} − ${b}`, answer: a - b, tier };
    }
    a = randInt(3, 12);
    b = randInt(3, 12);
    return { text: `${a} × ${b}`, answer: a * b, tier };
  }
  if (pick < 0.3) {
    a = randInt(50, 300);
    b = randInt(50, 300);
    return { text: `${a} + ${b}`, answer: a + b, tier };
  }
  if (pick < 0.55) {
    a = randInt(100, 400);
    b = randInt(1, a);
    return { text: `${a} − ${b}`, answer: a - b, tier };
  }
  a = randInt(6, 19);
  b = randInt(6, 19);
  return { text: `${a} × ${b}`, answer: a * b, tier };
}

export default function MentalMathGame({ onComplete }: GameProps) {
  const [problem, setProblem] = useState<Problem>(() => generateProblem(1));
  const [answer, setAnswer] = useState("");
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [timeRatio, setTimeRatio] = useState(1);
  const [feedback, setFeedback] = useState<"hit" | "miss" | null>(null);
  const hardestTierRef = useRef(1);
  const doneRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const statsRef = useRef({ correct: 0, wrong: 0 });

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    const { correct: c, wrong: w } = statsRef.current;
    const attempts = c + w;
    onComplete({
      gameId: "mental-math",
      score: c,
      durationMs: SPRINT_MS,
      level: hardestTierRef.current,
      meta: {
        accuracy: attempts > 0 ? Number((c / attempts).toFixed(2)) : 0,
        hardestTier: hardestTierRef.current,
      },
    });
  }, [onComplete]);

  // Cronômetro do sprint de 60s.
  useEffect(() => {
    const startedAt = performance.now();
    const timeout = setTimeout(finish, SPRINT_MS);
    const interval = setInterval(() => {
      setTimeRatio(
        Math.max(0, 1 - (performance.now() - startedAt) / SPRINT_MS)
      );
    }, 100);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [finish]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [problem]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (doneRef.current || answer.length === 0) return;
    const value = Number(answer);
    const isCorrect = value === problem.answer;
    if (isCorrect) {
      statsRef.current.correct += 1;
      setCorrect((c) => c + 1);
      setFeedback("hit");
      sounds.hit();
    } else {
      statsRef.current.wrong += 1;
      setWrong((w) => w + 1);
      setFeedback("miss");
      sounds.miss();
    }
    setTimeout(() => setFeedback(null), 220);
    const nextTier = tierForCorrect(statsRef.current.correct);
    hardestTierRef.current = Math.max(hardestTierRef.current, nextTier);
    setProblem(generateProblem(nextTier));
    setAnswer("");
  };

  const secondsLeft = Math.ceil((timeRatio * SPRINT_MS) / 1000);

  return (
    <div className="text-center">
      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">
          Acertos: {correct} · Erros: {wrong}
        </span>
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
        className={cn(
          "mb-6 flex min-h-36 items-center justify-center rounded-2xl border border-border bg-surface p-8",
          feedback === "hit" && "animate-flash-success",
          feedback === "miss" && "animate-flash-danger animate-shake"
        )}
      >
        <p className="select-none text-5xl font-bold tabular-nums sm:text-6xl">
          {problem.text}
        </p>
      </div>

      <form onSubmit={submit} className="mx-auto flex max-w-xs gap-2">
        <label htmlFor="math-answer" className="sr-only">
          Resposta
        </label>
        <input
          ref={inputRef}
          id="math-answer"
          inputMode="numeric"
          pattern="-?[0-9]*"
          autoComplete="off"
          value={answer}
          onChange={(e) => setAnswer(e.target.value.replace(/[^\d-]/g, ""))}
          className="w-full rounded-xl border border-border bg-surface-2 px-4 py-3 text-center text-2xl font-bold tabular-nums"
        />
        <button
          type="submit"
          className="rounded-xl bg-primary px-5 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          OK
        </button>
      </form>

      <p className="mt-4 text-sm text-muted">
        Responda o máximo que conseguir em 60 segundos. Enter confirma.
      </p>
    </div>
  );
}
