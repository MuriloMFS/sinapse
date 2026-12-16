import type { CognitiveCategory } from "./types";

interface CategoryInfo {
  label: string;
  /** Classes estáticas por categoria — Tailwind não resolve classes dinâmicas. */
  badgeClass: string;
  textClass: string;
  dotClass: string;
  chartColor: string;
}

export const CATEGORY_INFO: Record<CognitiveCategory, CategoryInfo> = {
  memory: {
    label: "Memória",
    badgeClass: "bg-violet-500/15 text-violet-400 border-violet-500/30",
    textClass: "text-violet-400",
    dotClass: "bg-violet-500",
    chartColor: "#8b5cf6",
  },
  speed: {
    label: "Velocidade",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    textClass: "text-amber-400",
    dotClass: "bg-amber-500",
    chartColor: "#f59e0b",
  },
  logic: {
    label: "Lógica",
    badgeClass: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    textClass: "text-blue-400",
    dotClass: "bg-blue-500",
    chartColor: "#3b82f6",
  },
  attention: {
    label: "Atenção",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    textClass: "text-emerald-400",
    dotClass: "bg-emerald-500",
    chartColor: "#10b981",
  },
  math: {
    label: "Cálculo",
    badgeClass: "bg-pink-500/15 text-pink-400 border-pink-500/30",
    textClass: "text-pink-400",
    dotClass: "bg-pink-500",
    chartColor: "#ec4899",
  },
  spatial: {
    label: "Espacial",
    badgeClass: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    textClass: "text-cyan-400",
    dotClass: "bg-cyan-500",
    chartColor: "#06b6d4",
  },
};

export const ALL_CATEGORIES = Object.keys(
  CATEGORY_INFO
) as CognitiveCategory[];
