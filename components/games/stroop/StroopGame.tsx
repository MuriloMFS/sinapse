"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "@/lib/games/types";
import { sounds } from "@/lib/audio";
import { cn } from "@/lib/cn";

const TOTAL_STIMULI = 20;
const START_LIMIT_MS = 2000;
const MIN_LIMIT_MS = 800;
const STEP_MS = 60;
const FEEDBACK_MS = 220;

type ColorId = "red" | "blue" | "green" | "yellow";

const COLORS: Array<{
  id: ColorId;
  word: string;
  textClass: string;
  buttonClass: string;
  key: string;
}> = [
  {
    id: "red",
    word: "VERMELHO",
    textClass: "text-red-500",
    buttonClass: "bg-red-500 hover:bg-red-600 focus-visible:ring-red-400",
    key: "1",
  },
  {
    id: "blue",
    word: "AZUL",
    textClass: "text-blue-500",
    buttonClass: "bg-blue-500 hover:bg-blue-600 focus-visible:ring-blue-400",
    key: "2",
  },
  {
    id: "green",
    word: "VERDE",
    textClass: "text-green-500",
    buttonClass: "bg-green-500 hover:bg-green-600 focus-visible:ring-green-400",
    key: "3",
  },
  {
    id: "yellow",
    word: "AMARELO",
    textClass: "text-yellow-400",
    buttonClass:
      "bg-yellow-400 hover:bg-yellow-500 text-yellow-950 focus-visible:ring-yellow-300",
    key: "4",
  },
];

interface Stimulus {
  word: ColorId;
  ink: ColorId;
}

function pickColor(exclude?: ColorId): ColorId {
  const pool = COLORS.map((c) => c.id).filter((id) => id !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

function randomStimulus(): Stimulus {
  const word = pickColor();
  // ~40% congruente para manter o efeito Stroop sem virar padrão previsível.
  const congruent = Math.random() < 0.4;
  return { word, ink: congruent ? word : pickColor(word) };
}

function limitForIndex(index: number): number {
  return Math.max(MIN_LIMIT_MS, START_LIMIT_MS - index * STEP_MS);
}

export default function StroopGame({ onComplete }: GameProps) {
  const [index, setIndex] = useState(0);
  const [stimulus, setStimulus] = useState<Stimulus>(() => randomStimulus());
  const [timeRatio, setTimeRatio] = useState(1);
  const [feedback, setFeedback] = useState<"hit" | "miss" | null>(null);
  const [hits, setHits] = useState(0);

  const statsRef = useRef({ hits: 0, misses: 0, reactionTimes: [] as number[] });
  const gameStartRef = useRef(0);
  const stimulusStartRef = useRef(0);
  const answeredRef = useRef(false);
  const doneRef = useRef(false);

  useEffect(() => {
    gameStartRef.current = performance.now();
  }, []);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    const { hits: h, misses, reactionTimes } = statsRef.current;
    const averageReactionMs =
      reactionTimes.length > 0
        ? reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length
        : 0;
    const speedBonus =
      reactionTimes.length > 0
        ? Math.round(Math.max(0, 1000 - averageReactionMs) * 0.5)
        : 0;
    const finalLimit = limitForIndex(TOTAL_STIMULI - 1);
    onComplete({
      gameId: "stroop",
      score: Math.max(0, h * 100 - misses * 50 + speedBonus),
      durationMs: Math.round(performance.now() - gameStartRef.current),
      level: Math.max(1, Math.round((START_LIMIT_MS - finalLimit) / 100)),
      meta: {
        averageReactionMs: Math.round(averageReactionMs),
        accuracy: Number((h / TOTAL_STIMULI).toFixed(2)),
      },
    });
  }, [onComplete]);

  const advance = useCallback(() => {
    if (index + 1 >= TOTAL_STIMULI) {
      // Pequena pausa para o flash de feedback ser perceptível.
      setTimeout(finish, FEEDBACK_MS);
      return;
    }
    setIndex((i) => i + 1);
    setStimulus(randomStimulus());
  }, [index, finish]);

  const answer = useCallback(
    (choice: ColorId | null) => {
      if (doneRef.current || answeredRef.current) return;
      answeredRef.current = true;
      const correct = choice === stimulus.ink;
      if (correct) {
        statsRef.current.hits += 1;
        statsRef.current.reactionTimes.push(
          performance.now() - stimulusStartRef.current
        );
        setHits((h) => h + 1);
        setFeedback("hit");
        sounds.hit();
      } else {
        statsRef.current.misses += 1;
        setFeedback("miss");
        sounds.miss();
      }
      setTimeout(() => setFeedback(null), FEEDBACK_MS);
      advance();
    },
    [stimulus, advance]
  );

  // Timer do estímulo atual: estoura o limite → conta como erro e avança.
  useEffect(() => {
    answeredRef.current = false;
    stimulusStartRef.current = performance.now();
    setTimeRatio(1);
    const limit = limitForIndex(index);
    const timeout = setTimeout(() => answer(null), limit);
    const interval = setInterval(() => {
      const elapsed = performance.now() - stimulusStartRef.current;
      setTimeRatio(Math.max(0, 1 - elapsed / limit));
    }, 50);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
    // `answer` muda a cada estímulo; reexecutar por `index` já cobre o ciclo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const color = COLORS.find((c) => c.key === event.key);
      if (color) answer(color.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answer]);

  const wordInfo = COLORS.find((c) => c.id === stimulus.word);
  const inkInfo = COLORS.find((c) => c.id === stimulus.ink);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">
          Estímulo {index + 1}/{TOTAL_STIMULI}
        </span>
        <span className="tabular-nums">Acertos: {hits}</span>
      </div>

      <div
        className="mb-2 h-1.5 overflow-hidden rounded-full bg-surface-2"
        aria-hidden="true"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-75",
            timeRatio > 0.4 ? "bg-primary" : "bg-danger"
          )}
          style={{ width: `${timeRatio * 100}%` }}
        />
      </div>

      <div
        className={cn(
          "mb-6 flex h-56 items-center justify-center rounded-2xl border border-border bg-surface",
          feedback === "hit" && "animate-flash-success",
          feedback === "miss" && "animate-flash-danger animate-shake"
        )}
      >
        <span
          className={cn(
            "select-none text-5xl font-extrabold tracking-wide sm:text-6xl",
            inkInfo?.textClass
          )}
          aria-label={`Palavra ${wordInfo?.word ?? ""} pintada de outra cor. Responda a cor da fonte.`}
        >
          {wordInfo?.word}
        </span>
      </div>

      <p className="mb-3 text-center text-sm text-muted">
        Clique na <strong className="text-foreground">cor da fonte</strong>{" "}
        (teclas 1–4)
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {COLORS.map((color) => (
          <button
            key={color.id}
            type="button"
            onClick={() => answer(color.id)}
            aria-label={`Cor ${color.word.toLowerCase()}`}
            className={cn(
              "h-16 rounded-2xl font-semibold text-white transition-transform duration-150 active:scale-95",
              color.buttonClass
            )}
          >
            {color.word}
            <span className="ml-1 text-xs opacity-70">({color.key})</span>
          </button>
        ))}
      </div>
    </div>
  );
}
