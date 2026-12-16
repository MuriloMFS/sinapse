import { Container } from "./Container";

export function Footer() {
  return (
    <footer className="border-t border-border py-6">
      <Container className="flex flex-col items-center justify-between gap-2 text-sm text-muted sm:flex-row">
        <p>Sinapse — treino cognitivo em sessões curtas.</p>
        <p>Feito para exercitar memória, atenção e raciocínio.</p>
      </Container>
    </footer>
  );
}
