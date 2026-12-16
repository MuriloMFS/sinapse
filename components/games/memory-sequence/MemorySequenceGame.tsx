"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "@/lib/games/types";
import { sounds } from "@/lib/audio";
import { cn } from "@/lib/cn";

const START_ON_MS = 700;
const MIN_ON_MS = 300;
const START_GAP_MS = 250;
const MIN_GAP_MS = 120;

const PADS = [
  {
    idle: "bg-emerald-700/60",
    lit: "bg-emerald-400 shadow-[0_0_32px_rgba(52,211,153,0.8)]",
    label: "Painel verde",
  },
  {
    idle: "bg-red-700/60",
    lit: "bg-red-400 shadow-[0_0_32px_rgba(248,113,113,0.8)]",
    label: "Painel vermelho",
  },
  {
    idle: "bg-yellow-700/60",
    lit: "bg-yellow-300 shadow-[0_0_32px_rgba(253,224,71,0.8)]",
    label: "Painel amarelo",
  },
  {
    idle: "bg-blue-700/60",
    lit: "bg-blue-400 shadow-[0_0_32px_rgba(96,165,250,0.8)]",
    label: "Painel azul",
  },
];

type Mode = "showing" | "input" | "advancing" | "gameover";

function speedForLength(length: number): { onMs: number; gapMs: number } {
  return {
    onMs: Math.max(MIN_ON_MS, START_ON_MS - (length - 1) * 40),
    gapMs: Math.max(MIN_GAP_MS, START_GAP_MS - (length - 1) * 12),
  };
}

function randomPad(): number {
  return Math.floor(Math.random() * PADS.length);
}

export default function MemorySequenceGame({ onComplete }: GameProps) {
  const [sequence, setSequence] = useState<number[]>(() => [randomPad()]);
  const [mode, setMode] = useState<Mode>("showing");
  const [litPad, setLitPad] = useState<number | null>(null);
  const [errorPad, setErrorPad] = useState<number | null>(null);
  const inputPosRef = useRef(0);
  const gameStartRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    gameStartRef.current = performance.now();
  }, []);

  // Reproduz a sequência acendendo cada painel na ordem; ao final libera o input.
  useEffect(() => {
    if (mode !== "showing") return;
    const { onMs, gapMs } = speedForLength(sequence.length);
    inputPosRef.current = 0;
    const timeouts: Array<ReturnType<typeof setTimeout>> = [];
    sequence.forEach((pad, i) => {
      const start = 400 + i * (onMs + gapMs);
      timeouts.push(
        setTimeout(() => {
          setLitPad(pad);
          sounds.pad(pad);
        }, start)
      );
      timeouts.push(setTimeout(() => setLitPad(null), start + onMs));
    });
    timeouts.push(
      setTimeout(
        () => setMode("input"),
        400 + sequence.length * (onMs + gapMs)
      )
    );
    return () => timeouts.forEach(clearTimeout);
  }, [mode, sequence]);

  // Pausa curta entre rodadas antes de mostrar a sequência maior.
  useEffect(() => {
    if (mode !== "advancing") return;
    const timeout = setTimeout(() => {
      setSequence((seq) => [...seq, randomPad()]);
      setMode("showing");
    }, 600);
    return () => clearTimeout(timeout);
  }, [mode]);

  // Erro: flash vermelho e encerra reportando a maior sequência completa.
  useEffect(() => {
    if (mode !== "gameover") return;
    const timeout = setTimeout(() => {
      if (doneRef.current) return;
      doneRef.current = true;
      const completed = sequence.length - 1;
      const { onMs } = speedForLength(sequence.length);
      onComplete({
        gameId: "memory-sequence",
        score: completed,
        durationMs: Math.round(performance.now() - gameStartRef.current),
        level: Math.max(1, completed),
        meta: { maxSpeedMs: onMs },
      });
    }, 550);
    return () => clearTimeout(timeout);
  }, [mode, sequence, onComplete]);

  const handlePadClick = useCallback(
    (pad: number) => {
      if (mode !== "input") return;
      if (pad !== sequence[inputPosRef.current]) {
        setErrorPad(pad);
        setMode("gameover");
        sounds.miss();
        return;
      }
      // Eco visual e sonoro do clique correto.
      setLitPad(pad);
      sounds.pad(pad);
      setTimeout(() => setLitPad(null), 180);
      inputPosRef.current += 1;
      if (inputPosRef.current === sequence.length) {
        setMode("advancing");
      }
    },
    [mode, sequence]
  );

  const statusText: Record<Mode, string> = {
    showing: "Observe a sequência…",
    input: "Sua vez: repita!",
    advancing: "Muito bem! Próxima rodada…",
    gameover: "Sequência errada!",
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">Rodada {sequence.length}</span>
        <span aria-live="polite">{statusText[mode]}</span>
      </div>

      <div
        className={cn(
          "mx-auto grid max-w-md grid-cols-2 gap-4",
          mode === "gameover" && "animate-shake"
        )}
      >
        {PADS.map((padInfo, i) => (
          <button
            key={padInfo.label}
            type="button"
            disabled={mode !== "input"}
            onClick={() => handlePadClick(i)}
            aria-label={padInfo.label}
            className={cn(
              "aspect-square rounded-2xl transition-all duration-150",
              litPad === i ? padInfo.lit : padInfo.idle,
              errorPad === i && "!bg-danger",
              mode === "input"
                ? "cursor-pointer active:scale-95"
                : "cursor-default opacity-90"
            )}
          />
        ))}
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        A sequência cresce a cada acerto — e fica mais rápida.
      </p>
    </div>
  );
}
