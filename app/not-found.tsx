import Link from "next/link";
import { SearchX } from "lucide-react";
import { Container } from "@/components/layout/Container";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <SearchX className="mb-4 h-12 w-12 text-muted" aria-hidden="true" />
      <h1 className="mb-2 text-2xl font-bold">Página não encontrada</h1>
      <p className="mb-6 text-muted">
        O conteúdo que você procura não existe ou foi movido.
      </p>
      <Link
        href="/"
        className="rounded-xl bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Voltar aos jogos
      </Link>
    </Container>
  );
}
