"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, UserPlus } from "lucide-react";
import { loginWithPassword, registerAccount } from "@/lib/auth-client";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/profile";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const outcome =
        mode === "login"
          ? await loginWithPassword(email, password)
          : await registerAccount(username, email, password);

      if (outcome.error || !outcome.user) {
        setErrorMessage(outcome.error ?? "Não foi possível autenticar.");
        return;
      }

      router.push(nextPath.startsWith("/") ? nextPath : "/profile");
      router.refresh();
    } catch {
      setErrorMessage("Falha de conexão com o servidor. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="flex justify-center py-16">
      <Card className="w-full max-w-md p-8">
        <h1 className="mb-2 text-center text-2xl font-bold">
          {mode === "login" ? "Entrar" : "Criar conta"}
        </h1>
        <p className="mb-6 text-center text-sm text-muted">
          Salve seu progresso no servidor local e acompanhe sua evolução em
          qualquer dispositivo da rede.
        </p>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-2 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMessage(null);
            }}
            className={`rounded-lg py-2 text-sm font-medium transition-colors ${
              mode === "login"
                ? "bg-primary text-primary-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setErrorMessage(null);
            }}
            className={`rounded-lg py-2 text-sm font-medium transition-colors ${
              mode === "register"
                ? "bg-primary text-primary-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            Criar conta
          </button>
        </div>

        {errorMessage ? (
          <p className="mb-4 rounded-xl border border-danger/30 bg-danger/10 p-3 text-center text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" ? (
            <div>
              <label
                className="mb-1 block text-sm text-muted"
                htmlFor="username"
              >
                Nome
              </label>
              <input
                id="username"
                type="text"
                autoComplete="name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Como quer ser chamado"
                className="w-full rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-foreground placeholder:text-muted/60"
              />
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-sm text-muted" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              className="w-full rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-foreground placeholder:text-muted/60"
            />
          </div>

          <div>
            <label
              className="mb-1 block text-sm text-muted"
              htmlFor="password"
            >
              Senha
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={4}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 4 caracteres"
              className="w-full rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-foreground placeholder:text-muted/60"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {mode === "login" ? (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            ) : (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting
              ? mode === "login"
                ? "Entrando…"
                : "Criando conta…"
              : mode === "login"
                ? "Entrar"
                : "Criar conta"}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted">
          Prefere não criar conta?{" "}
          <Link href="/" className="font-medium text-primary hover:underline">
            Jogue sem login
          </Link>{" "}
          — o progresso fica neste navegador.
        </p>
      </Card>
    </Container>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
