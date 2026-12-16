import dynamic from "next/dynamic";
import type { GameDefinition } from "./types";

/**
 * Registro central de jogos. Adicionar um jogo novo = implementar o componente
 * em components/games/<id>/ e acrescentar uma entrada aqui. Nada mais.
 */
export const GAMES: GameDefinition[] = [
  {
    id: "stroop",
    name: "Teste de Stroop",
    category: "attention",
    description:
      "Responda a cor da fonte — não a palavra escrita — antes que o tempo acabe.",
    howToPlay:
      "Uma palavra de cor aparece pintada de uma cor que pode não combinar com o texto. Clique no botão da COR DA FONTE (ou use as teclas 1–4). São 20 estímulos e o tempo de resposta diminui a cada rodada.",
    scoreLabel: "pontos",
    higherIsBetter: true,
    component: dynamic(() => import("@/components/games/stroop/StroopGame")),
  },
  {
    id: "memory-sequence",
    name: "Sequência de Memória",
    category: "memory",
    description:
      "Memorize e repita uma sequência de painéis que cresce a cada rodada.",
    howToPlay:
      "Os painéis acendem em uma ordem. Reproduza a sequência clicando nos painéis na mesma ordem. A cada acerto a sequência ganha um passo e fica mais rápida. Um erro encerra a partida.",
    scoreLabel: "passos",
    higherIsBetter: true,
    component: dynamic(
      () => import("@/components/games/memory-sequence/MemorySequenceGame")
    ),
  },
  {
    id: "number-memory",
    name: "Memória de Números",
    category: "memory",
    description:
      "Um número pisca na tela — memorize e digite. Cada acerto adiciona um dígito.",
    howToPlay:
      "Um número aparece por alguns segundos e some. Digite o que você viu. Começa com 3 dígitos e cresce a cada acerto; um erro encerra a partida.",
    scoreLabel: "dígitos",
    higherIsBetter: true,
    component: dynamic(
      () => import("@/components/games/number-memory/NumberMemoryGame")
    ),
  },
  {
    id: "mental-math",
    name: "Cálculo Mental",
    category: "math",
    description:
      "Sprint de 60 segundos: resolva o máximo de contas que conseguir.",
    howToPlay:
      "Você tem 60 segundos para resolver operações de soma, subtração e multiplicação. A dificuldade aumenta conforme você acerta. Digite a resposta e confirme com Enter.",
    scoreLabel: "acertos",
    higherIsBetter: true,
    component: dynamic(
      () => import("@/components/games/mental-math/MentalMathGame")
    ),
  },
  {
    id: "schulte",
    name: "Tabela de Schulte",
    category: "attention",
    description:
      "Encontre os números de 1 a 25 em ordem, no menor tempo possível.",
    howToPlay:
      "Uma grade 5×5 traz os números de 1 a 25 embaralhados. Clique neles em ordem crescente o mais rápido que conseguir. Cliques errados contam como erro.",
    scoreLabel: "segundos",
    higherIsBetter: false,
    component: dynamic(() => import("@/components/games/schulte/SchulteGame")),
  },
  {
    id: "reaction-time",
    name: "Tempo de Reação",
    category: "speed",
    description:
      "Clique no instante em que a tela ficar verde. Sua média em 5 tentativas.",
    howToPlay:
      "A tela fica vermelha; aguarde. Quando ficar verde, clique o mais rápido possível. São 5 tentativas — clicar antes da hora gera penalidade.",
    scoreLabel: "ms",
    higherIsBetter: false,
    component: dynamic(
      () => import("@/components/games/reaction-time/ReactionTimeGame")
    ),
  },
  {
    id: "odd-one-out",
    name: "Ache o Diferente",
    category: "spatial",
    description:
      "Um quadrado tem tom diferente dos demais. Encontre-o antes do tempo acabar.",
    howToPlay:
      "Em cada rodada, um dos quadrados tem uma cor levemente diferente. Clique nele. A grade cresce e a diferença fica mais sutil. Complete o máximo de rodadas em 45 segundos.",
    scoreLabel: "pontos",
    higherIsBetter: true,
    component: dynamic(
      () => import("@/components/games/odd-one-out/OddOneOutGame")
    ),
  },
];

export function getGameById(id: string): GameDefinition | undefined {
  return GAMES.find((game) => game.id === id);
}
