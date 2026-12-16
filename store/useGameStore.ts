import { create } from "zustand";
import type { GameResult } from "@/lib/games/types";
import type { SessionRecord } from "@/lib/sessions";

export type GamePhase = "instructions" | "countdown" | "playing" | "finished";

interface GameStoreState {
  phase: GamePhase;
  result: GameResult | null;
  previousBest: SessionRecord | null;
  isNewBest: boolean;
  /** Incrementa a cada "jogar de novo" para remontar o componente do jogo. */
  playthrough: number;
  muted: boolean;
  startCountdown: () => void;
  startPlaying: () => void;
  finish: (
    result: GameResult,
    previousBest: SessionRecord | null,
    isNewBest: boolean
  ) => void;
  replay: () => void;
  reset: () => void;
  toggleMuted: () => void;
}

const MUTED_KEY = "bt-muted";

function readMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

export const useGameStore = create<GameStoreState>((set) => ({
  phase: "instructions",
  result: null,
  previousBest: null,
  isNewBest: false,
  playthrough: 0,
  muted: readMuted(),
  startCountdown: () => set({ phase: "countdown" }),
  startPlaying: () => set({ phase: "playing" }),
  finish: (result, previousBest, isNewBest) =>
    set({ phase: "finished", result, previousBest, isNewBest }),
  replay: () =>
    set((state) => ({
      phase: "countdown",
      result: null,
      isNewBest: false,
      playthrough: state.playthrough + 1,
    })),
  reset: () =>
    set({
      phase: "instructions",
      result: null,
      previousBest: null,
      isNewBest: false,
      playthrough: 0,
    }),
  toggleMuted: () =>
    set((state) => {
      const muted = !state.muted;
      try {
        window.localStorage.setItem(MUTED_KEY, muted ? "1" : "0");
      } catch {
        // storage indisponível: preferência só vale para a sessão atual
      }
      return { muted };
    }),
}));
