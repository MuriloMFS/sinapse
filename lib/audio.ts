import { useGameStore } from "@/store/useGameStore";

let audioContext: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

export function playTone(
  frequency: number,
  durationMs = 150,
  type: OscillatorType = "sine",
  volume = 0.12
): void {
  if (useGameStore.getState().muted) return;
  const ctx = getContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    ctx.currentTime + durationMs / 1000
  );
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + durationMs / 1000);
}

// Frequências dos painéis do Simon (mi, dó, lá, mi grave).
const PAD_FREQUENCIES = [329.63, 261.63, 220.0, 164.81];

export const sounds = {
  hit: (): void => playTone(880, 110, "sine"),
  miss: (): void => playTone(170, 220, "square", 0.08),
  pad: (index: number): void =>
    playTone(PAD_FREQUENCIES[index] ?? 440, 240, "triangle"),
  finish: (): void => {
    playTone(523.25, 120);
    setTimeout(() => playTone(659.25, 120), 130);
    setTimeout(() => playTone(783.99, 220), 260);
  },
};
