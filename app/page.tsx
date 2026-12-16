import { Sparkles } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { GameCatalog } from "@/components/games/GameCatalog";
import { DailyTraining } from "@/components/games/DailyTraining";

export default function HomePage() {
  return (
    <Container className="py-10">
      <section className="mb-10 text-center sm:mb-14">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm text-muted">
          <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
          Sessões de 2 a 5 minutos
        </p>
        <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Treine sua mente, <span className="text-primary">um jogo</span> por
          vez
        </h1>
        <p className="mx-auto max-w-2xl text-balance text-lg text-muted">
          Mini-jogos rápidos que exercitam memória, atenção, velocidade e
          raciocínio — com acompanhamento da sua evolução a cada partida.
        </p>
      </section>

      <section aria-label="Treino do dia">
        <DailyTraining />
      </section>

      <section aria-label="Catálogo de jogos">
        <GameCatalog />
      </section>
    </Container>
  );
}
